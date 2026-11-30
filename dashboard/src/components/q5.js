import * as d3 from "npm:d3";

export const boxConfig = {
  chartWidth: 540,
  chartHeight: 350
};

export const heatConfig = {
  chartWidth: 540,
  chartHeight: 434,
  minCount: 20,
  defaultThreshold: 10
};

function chartGrid(width, maxWidth) {
  const columns = width >= 680 ? 2 : 1;
  const chartWidth = Math.min(maxWidth, (width - (columns - 1) * 16) / columns);
  const container = d3.create("div")
    .style("display", "grid")
    .style("grid-template-columns", `repeat(${columns}, ${chartWidth}px)`)
    .style("gap", "16px");
  return {container, chartWidth};
}

function createChart(container, width, height, title) {
  const svg = container.append("svg")
    .attr("viewBox", [0, 0, width, height])
    .style("display", "block")
    .style("width", "100%")
    .style("height", "auto")
    .attr("font-family", "sans-serif")
    .attr("font-size", 13)
    .attr("fill", "currentColor")
    .attr("role", "img")
    .attr("aria-label", title);

  svg.append("text")
    .attr("x", width / 2)
    .attr("y", 26)
    .attr("text-anchor", "middle")
    .attr("font-size", 16)
    .attr("font-weight", "bold")
    .text(title);

  return svg;
}

function labelColor(fill) {
  const rgb = d3.rgb(fill);
  const [red, green, blue] = [rgb.r, rgb.g, rgb.b].map(channel => {
    const value = channel / 255;
    return value <= .04045 ? value / 12.92 : ((value + .055) / 1.055) ** 2.4;
  });
  const brightness = .2126 * red + .7152 * green + .0722 * blue;
  return brightness < .18 ? "white" : "black";
}

// Box plots
export function drawBoxPlotsQ5(data, width = boxConfig.chartWidth) {
  const {chartHeight} = boxConfig;
  const {container, chartWidth} = chartGrid(width, boxConfig.chartWidth);
  const panels = [
    ["pl_bmasse", [0, 10, 100, 1000, 1e6], ["0–10", "10–100", "100–1k", "1k–1M"], "Planet mass (Earth masses)"],
    ["pl_rade", [0, 1.6, 4, 10, 30], ["0–1.6", "1.6–4", "4–10", "10–30"], "Planet radius (Earth radii)"],
    ["st_mass", [0, .6, .9, 1.2, 100], ["0–0.6", "0.6–0.9", "0.9–1.2", "1.2–100"], "Host-star mass (solar masses)"],
    ["lum_solar", [0, .1, 1, 10, 1e6], ["0–0.1", "0.1–1", "1–10", "10–1M"], "Host-star luminosity (Sun = 1)"]
  ];

  const left = 66;
  const right = chartWidth - 10;
  const top = 50;
  const bottom = 218;
  const narrow = chartWidth < 300;
  const y = d3.scaleLog()
    .domain([.85, 2500])
    .range([bottom, top]);
  const count = d3.format(",");
  const percent = d3.format(".0%");

  panels.forEach(([col, edges, labels, title]) => {
    const svg = createChart(container, chartWidth, chartHeight, title.split(" (")[0]);
    const x = d3.scaleBand()
      .domain(labels)
      .range([left, right])
      .padding(.25);
    const halfBox = Math.min(20, x.bandwidth() / 2);
    const rows = data.filter(d => d[col] > 0 && (col !== "pl_bmasse" || d.pl_bmassprov === "Mass"));

    svg.append("g")
      .attr("transform", `translate(${left},0)`)
      .call(d3.axisLeft(y).tickValues([1, 10, 100, 1000])
        .tickSizeInner(left - right).tickFormat(d => `${count(d)}×`))
      .attr("font-size", 12)
      .selectAll(".tick line").attr("stroke-opacity", .2);

    const xAxis = svg.append("g")
      .attr("transform", `translate(0,${bottom})`)
      .call(d3.axisBottom(x))
      .attr("font-size", 12);
    if (narrow) {
      xAxis.selectAll(".tick text").each(function (range) {
        const [lower, upper] = range.split("–");
        const label = d3.select(this).text(null);
        label.append("tspan").attr("x", 0).text(`${lower}–`);
        label.append("tspan").attr("x", 0).attr("dy", 13).text(upper);
      });
    }

    svg.append("text")
      .attr("transform", `translate(14,${(top + bottom) / 2}) rotate(-90)`)
      .attr("text-anchor", "middle")
      .text("Irradiation ratio R (log scale)");

    svg.append("text")
      .attr("x", (left + right) / 2)
      .attr("y", narrow ? 265 : 257)
      .attr("text-anchor", "middle")
      .text(title);

    svg.append("text").attr("x", left - 7).attr("y", 286)
      .attr("text-anchor", "end").attr("font-size", 12).text("Planets (n)");
    svg.append("text").attr("x", left - 7).attr("y", 307)
      .attr("text-anchor", "end").attr("font-size", 12).text("% at e = 0");

    const groups = labels.map((label, i) => rows.filter(d => d[col] > edges[i] && d[col] <= edges[i + 1]));

    groups.forEach((group, i) => {
      const center = x(labels[i]) + x.bandwidth() / 2;
      svg.append("text")
        .attr("x", center)
        .attr("y", 286)
        .attr("text-anchor", "middle")
        .text(count(group.length));

      if (!group.length) return;

      const values = group.map(d => d.irradiation_ratio).sort(d3.ascending);
      const [q1, median, q3] = [.25, .5, .75].map(q => d3.quantileSorted(values, q));
      const inside = values.filter(v => v >= q1 - 1.5 * (q3 - q1) && v <= q3 + 1.5 * (q3 - q1));
      const low = inside[0];
      const high = inside[inside.length - 1];

      svg.append("line")
        .attr("x1", center)
        .attr("x2", center)
        .attr("y1", y(low))
        .attr("y2", y(high))
        .attr("stroke", "currentColor");

      for (const value of [low, high]) {
        svg.append("line")
          .attr("x1", center - 10)
          .attr("x2", center + 10)
          .attr("y1", y(value))
          .attr("y2", y(value))
          .attr("stroke", "currentColor");
      }

      svg.append("rect")
        .attr("x", center - halfBox)
        .attr("width", 2 * halfBox)
        .attr("y", y(q3))
        .attr("height", y(q1) - y(q3))
        .attr("fill", "#a9c7df")
        .attr("stroke", "currentColor");

      svg.append("line")
        .attr("x1", center - halfBox)
        .attr("x2", center + halfBox)
        .attr("y1", y(median))
        .attr("y2", y(median))
        .attr("stroke", q1 === q3 ? "currentColor" : "#333");

      svg.append("g")
        .selectAll("circle")
        .data(group.filter(d => d.irradiation_ratio < low || d.irradiation_ratio > high))
        .join("circle")
        .attr("cx", center)
        .attr("cy", d => y(d.irradiation_ratio))
        .attr("r", 2.5)
        .attr("fill", "currentColor")
        .attr("opacity", .55);

      const zeroShare = group.filter(d => d.pl_orbeccen === 0).length / group.length;
      svg.append("text")
        .attr("x", center)
        .attr("y", 307)
        .attr("text-anchor", "middle")
        .text(percent(zeroShare));
    });

    svg.append("text").attr("x", chartWidth / 2).attr("y", 333)
      .attr("text-anchor", "middle").attr("font-size", 12)
      .text("e = 0 means eccentricity was recorded as zero");
  });

  return container.node();
}

// Heatmaps
const rEdges = [0, 1.6, 4, 10, 30];
const pEdges = [0, 10, 100, 1000, 1e7];
const radiusBins = ["0–1.6", "1.6–4", "4–10", "10–30"];
const periodBins = ["0–10", "10–100", "100–1k", "1k–10M"];

export function countHeatmapCellsQ5(data, threshold) {
  const grid = data.filter(d => d.pl_rade > 0 && d.pl_orbper > 0);
  const cells = radiusBins.flatMap((radius, r) =>
    periodBins.map((period, p) => {
      const rows = grid.filter(d =>
        d.pl_rade > rEdges[r] && d.pl_rade <= rEdges[r + 1] &&
        d.pl_orbper > pEdges[p] && d.pl_orbper <= pEdges[p + 1]
      );
      const n = rows.length;
      const high = rows.filter(d => d.irradiation_ratio >= threshold).length;
      const zero = rows.filter(d => d.pl_orbeccen === 0).length;
      const cell = {radius, period, n, high, zero};
      return cell;
    })
  );
  return cells;
}

export function drawHeatmapsQ5(cells, threshold, width = heatConfig.chartWidth) {
  const {chartHeight, minCount} = heatConfig;
  const {container, chartWidth} = chartGrid(width, heatConfig.chartWidth);
  const left = 78;
  const right = chartWidth - 10;
  const top = 50;
  const bottom = 273;
  const legendWidth = Math.min(300, chartWidth - 56);
  const legendLeft = (chartWidth - legendWidth) / 2;
  const percent = d3.format(".1%");
  const panels = [
    ["high", d3.interpolateYlOrRd, `High contrast (R ≥ ${threshold})`],
    ["zero", d3.interpolateBlues, "Eccentricity recorded as zero"]
  ];

  panels.forEach(([field, interpolate, title], index) => {
    const svg = createChart(container, chartWidth, chartHeight, title);
    const x = d3.scaleBand().domain(radiusBins).range([left, right]).padding(.02);
    const y = d3.scaleBand().domain(periodBins).range([top, bottom]).padding(.02);
    const maxValue = d3.max(cells.filter(c => c.n >= minCount), c => c[field] / c.n) || 1;
    const color = d3.scaleSequential(interpolate).domain([0, maxValue]);

    const pattern = svg.append("defs").append("pattern")
      .attr("id", `q5-hatch-${index}`)
      .attr("width", 6)
      .attr("height", 6)
      .attr("patternUnits", "userSpaceOnUse");
    pattern.append("rect").attr("width", 6).attr("height", 6).attr("fill", "#eee");
    pattern.append("path").attr("d", "M0,6L6,0").attr("stroke", "#bbb");

    svg.append("g")
      .attr("transform", `translate(0,${bottom})`)
      .call(d3.axisBottom(x))
      .attr("font-size", 12);
    svg.append("g")
      .attr("transform", `translate(${left},0)`)
      .call(d3.axisLeft(y))
      .attr("font-size", 12);

    svg.append("text")
      .attr("x", (left + right) / 2)
      .attr("y", 314)
      .attr("text-anchor", "middle")
      .text("Planet radius (Earth radii)");
    svg.append("text")
      .attr("transform", `translate(14,${(top + bottom) / 2}) rotate(-90)`)
      .attr("text-anchor", "middle")
      .text("Orbital period (days)");

    for (const c of cells) {
      const small = c.n < minCount;
      const share = small ? 0 : c[field] / c.n;
      const label = small ? "—" : percent(share);
      const background = small ? "#eee" : color(share);
      const textColor = labelColor(background);
      const centerX = x(c.radius) + x.bandwidth() / 2;
      const centerY = y(c.period) + y.bandwidth() / 2;

      svg.append("rect")
        .attr("x", x(c.radius))
        .attr("y", y(c.period))
        .attr("width", x.bandwidth())
        .attr("height", y.bandwidth())
        .attr("fill", small ? `url(#q5-hatch-${index})` : background)
        .append("title")
        .text(`Radius: ${c.radius} Earth radii\nOrbital period: ${c.period} days\n` +
          (small ? `${c.n} planets (fewer than ${minCount})` : `${title}: ${label} (${c[field]} of ${c.n} planets)`));
      svg.append("text")
        .attr("x", centerX)
        .attr("y", centerY - 5)
        .attr("text-anchor", "middle")
        .attr("fill", textColor)
        .attr("pointer-events", "none")
        .text(label);
      svg.append("text")
        .attr("x", centerX)
        .attr("y", centerY + 17)
        .attr("text-anchor", "middle")
        .attr("fill", textColor)
        .attr("font-size", 12)
        .attr("pointer-events", "none")
        .text(`n=${c.n}`);
    }

    for (let i = 0; i < 100; i++) {
      svg.append("rect")
        .attr("x", legendLeft + i * legendWidth / 100)
        .attr("y", 342)
        .attr("width", legendWidth / 100)
        .attr("height", 12)
        .attr("fill", color(maxValue * i / 99));
    }
    svg.append("text").attr("x", legendLeft).attr("y", 372).text("0%");
    svg.append("text").attr("x", legendLeft + legendWidth).attr("y", 372)
      .attr("text-anchor", "end").text(percent(maxValue));
    svg.append("text").attr("x", chartWidth / 2).attr("y", 395)
      .attr("text-anchor", "middle").text("Share of planets in each cell");
    svg.append("text").attr("x", chartWidth / 2).attr("y", 418)
      .attr("text-anchor", "middle").attr("font-size", 12)
      .text(`n = planets in the cell · — = fewer than ${minCount}`);
  });

  return container.node();
}
