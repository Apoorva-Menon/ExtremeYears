import * as d3 from "npm:d3";

const width = 850;
const height = 430;
const margin = {top: 30, right: 30, bottom: 65, left: 75};
const right = width - margin.right;
const bottom = height - margin.bottom;
const format = d3.format(".4~g");

function createChart(title) {
  const svg = d3.create("svg")
    .attr("viewBox", [0, 0, width, height])
    .style("max-width", "100%")
    .style("height", "auto")
    .attr("font-family", "sans-serif")
    .attr("font-size", 12);

  svg.append("text")
    .attr("x", width / 2)
    .attr("y", 20)
    .attr("text-anchor", "middle")
    .attr("font-size", 16)
    .attr("font-weight", "bold")
    .attr("fill", "currentColor")
    .text(title);

  return svg;
}

function drawAxes(svg, x, yAxis, yLabel) {
  svg.append("g")
    .attr("transform", `translate(0, ${bottom})`)
    .call(d3.axisBottom(x).ticks(8, "~g"));

  svg.append("g")
    .attr("transform", `translate(${margin.left}, 0)`)
    .call(yAxis);

  svg.append("text")
    .attr("x", (margin.left + right) / 2)
    .attr("y", height - 12)
    .attr("text-anchor", "middle")
    .attr("fill", "currentColor")
    .text("Orbital period (days, log scale)");

  svg.append("text")
    .attr("transform", `translate(20, ${(margin.top + bottom) / 2}) rotate(-90)`)
    .attr("text-anchor", "middle")
    .attr("fill", "currentColor")
    .text(yLabel);
}

export function drawHistogramQ1(periods) {
  const [minPeriod, maxPeriod] = d3.extent(periods);
  const logMin = Math.log10(minPeriod);
  const logMax = Math.log10(maxPeriod);
  const binCount = 30;
  const thresholds = d3.range(1, binCount).map(i =>
    10 ** (logMin + (logMax - logMin) * i / binCount)
  );
  const bins = d3.bin().domain([minPeriod, maxPeriod]).thresholds(thresholds)(periods);
  const x = d3.scaleLog([minPeriod, maxPeriod], [margin.left, right]);
  const y = d3.scaleLinear([0, d3.max(bins, bin => bin.length)], [bottom, margin.top]).nice();
  const svg = createChart("Distribution of Planetary Year Lengths");
  const node = svg.node();
  node.value = null;

  const barGap = 1;
  svg.append("g")
    .attr("fill", "steelblue")
    .selectAll("rect")
    .data(bins)
    .join("rect")
    .attr("x", bin => x(bin.x0) + barGap)
    .attr("width", bin => Math.max(0, x(bin.x1) - x(bin.x0) - 2 * barGap))
    .attr("y", bin => y(bin.length))
    .attr("height", bin => y(0) - y(bin.length));

  drawAxes(svg, x, d3.axisLeft(y).ticks(8).tickFormat(d3.format("d")), "Number of planets");

  const brush = d3.brushX()
    .extent([[margin.left, margin.top], [right, bottom]])
    .on("brush end", event => {
      node.value = event.selection ? event.selection.map(x.invert) : null;
      node.dispatchEvent(new Event("input", {bubbles: true}));
    });

  const brushGroup = svg.append("g").attr("class", "brush").call(brush);
  const tooltipWidth = 230;
  const tooltipHeight = 44;
  const tooltip = svg.append("g")
    .attr("pointer-events", "none")
    .attr("visibility", "hidden");
  tooltip.append("rect")
    .attr("width", tooltipWidth)
    .attr("height", tooltipHeight)
    .attr("rx", 4)
    .attr("fill", "var(--theme-background)")
    .attr("stroke", "currentColor");
  const rangeLabel = tooltip.append("text").attr("x", 8).attr("y", 17).attr("fill", "currentColor");
  const countLabel = tooltip.append("text").attr("x", 8).attr("y", 34).attr("fill", "currentColor");
  const hideTooltip = () => tooltip.attr("visibility", "hidden");

  brushGroup.on("pointermove.tooltip", event => {
    const [mouseX, mouseY] = d3.pointer(event, node);
    const period = x.invert(mouseX);
    const bin = bins[d3.bisectRight(thresholds, period)];
    if (event.buttons || event.pointerType === "touch") {
      hideTooltip();
      return;
    }

    rangeLabel.text(`Period: ${format(bin.x0)}–${format(bin.x1)} days`);
    countLabel.text(`Planets: ${bin.length} (${(100 * bin.length / periods.length).toFixed(1)}%)`);
    const left = Math.min(mouseX + 12, width - tooltipWidth - 4);
    const top = mouseY + tooltipHeight + 12 < height ? mouseY + 12 : mouseY - tooltipHeight - 12;
    tooltip.attr("transform", `translate(${left},${top})`).attr("visibility", "visible");
  }).on("pointerdown.tooltip pointerleave.tooltip", hideTooltip);

  return node;
}

export function drawScatterPlotQ1(data) {
  const x = d3.scaleLog(d3.extent(data, d => +d.pl_orbper), [margin.left, right]);
  const y = d3.scaleLog([1, d3.max(data, d => +d.irradiation_ratio)], [bottom, margin.top]);
  const color = d3.scaleSequential([0, 1], d3.interpolateYlGnBu);
  const svg = createChart("Relationship Between Year Length and Irradiation Variation");

  const points = svg.append("g")
    .selectAll("circle")
    .data(data)
    .join("circle")
    .attr("cx", d => x(+d.pl_orbper))
    .attr("cy", d => y(+d.irradiation_ratio))
    .attr("fill", d => color(+d.pl_orbeccen))
    .attr("r", 3)
    .attr("opacity", 0.8);

  points.append("title").text(d =>
    `Planet: ${d.pl_name}\n` +
    `Orbital period: ${format(+d.pl_orbper)} days\n` +
    `Eccentricity: ${d.pl_orbeccen ?? "N/A"}\n` +
    `Irradiation ratio: ${format(+d.irradiation_ratio)}`
  );

  drawAxes(svg, x, d3.axisLeft(y).ticks(8, "~g"), "Irradiation ratio (log scale)");

  return {
    node: svg.node(),
    highlight(selectedPeriod) {
      points.attr("opacity", d =>
        !selectedPeriod || (+d.pl_orbper >= selectedPeriod[0] && +d.pl_orbper <= selectedPeriod[1])
          ? 0.8
          : 0.08
      );
    }
  };
}
