import * as d3 from "npm:d3";

export function drawRankingQ2(data, topN) {
  const rankedData = data.slice(0, topN);
  const width = 850;
  const height = Math.max(400, 100 + rankedData.length * 26);
  const margin = {top: 35, right: 45, bottom: 65, left: 180};
  const bottom = height - margin.bottom;
  const right = width - margin.right;
  const x = d3.scaleLog([1, d3.max(rankedData, d => +d.irradiation_ratio)], [margin.left, right]);
  const y = d3.scaleBand(rankedData.map(d => d.pl_name), [margin.top, bottom]).padding(0.35);
  const rowCenter = d => y(d.pl_name) + y.bandwidth() / 2;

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
    .text("Comparison of Planetary Irradiation Ratios (Highest to Lowest)");

  svg.append("g")
    .selectAll("line")
    .data(rankedData)
    .join("line")
    .attr("x1", x(1))
    .attr("x2", d => x(+d.irradiation_ratio))
    .attr("y1", rowCenter)
    .attr("y2", rowCenter)
    .attr("stroke", "#a9c7df")
    .attr("stroke-width", 2);

  svg.append("g")
    .selectAll("circle")
    .data(rankedData)
    .join("circle")
    .attr("cx", d => x(+d.irradiation_ratio))
    .attr("cy", rowCenter)
    .attr("r", 5)
    .attr("fill", "#d97732")
    .append("title")
    .text(d =>
      `${d.pl_name}\n` +
      `Eccentricity: ${d.pl_orbeccen ?? "Unavailable"}\n` +
      `Orbital period: ${d.pl_orbper == null ? "Unavailable" : `${d.pl_orbper} days`}\n` +
      `Irradiation ratio: ${(+d.irradiation_ratio).toFixed(2)}`
    );

  svg.append("g")
    .attr("transform", `translate(0,${bottom})`)
    .call(d3.axisBottom(x).ticks(8, "~g"));

  svg.append("g")
    .attr("transform", `translate(${margin.left},0)`)
    .call(d3.axisLeft(y));

  svg.append("text")
    .attr("x", (margin.left + right) / 2)
    .attr("y", height - 12)
    .attr("text-anchor", "middle")
    .attr("fill", "currentColor")
    .text("Irradiation ratio R (log scale)");

  return svg.node();
}
