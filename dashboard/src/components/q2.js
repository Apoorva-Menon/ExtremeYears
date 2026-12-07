import * as d3 from "npm:d3";
import {drawFindings} from "./chart-findings.js";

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
    .attr("width", "100%")
    .attr("viewBox", [0, 0, width, height])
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

export function drawRankingFindingsQ2(ranking, topN, availableWidth) {
  const formatRatio = d3.format(",.2~f");
  const selectedPlanet = ranking[topN - 1];
  const cards = [
    {
      figure: `≈${formatRatio(+ranking[0].irradiation_ratio)}×`,
      label: "Highest irradiation ratio",
      detail: "HD 20782 b and HD 28254 b share the top rank."
    },
    {
      figure: `≈${formatRatio(+selectedPlanet.irradiation_ratio)}×`,
      label: `${topN}th-ranked planet`,
      detail: selectedPlanet.pl_name
    }
  ];

  const notes = [
    "R divides irradiation at closest approach by irradiation at the farthest point. A ratio of 10× means the planet receives ten times as much irradiation at closest approach.",
    `R = [(1 + e) / (1 − e)]², where e is orbital eccentricity. The ranking covers ${d3.format(",")(ranking.length)} eligible planets.`
  ];
  return drawFindings(cards, notes, availableWidth);
}

export function rankingSelector() {
  const svg = d3.create("svg")
    .attr("width", "100%")
    .attr("height", 42)
    .attr("viewBox", "0 0 280 42")
    .attr("preserveAspectRatio", "xMinYMid meet")
    .attr("role", "group")
    .attr("aria-label", "Planets to show")
    .attr("font-family", "Arial, sans-serif");
  const node = svg.node();
  node.value = 20;

  const buttons = svg.selectAll("g")
    .data([10, 20, 50])
    .join("g")
    .attr("transform", (_, i) => `translate(${i * 94},2)`)
    .attr("role", "button")
    .attr("tabindex", 0)
    .attr("aria-label", n => `Show top ${n} planets`)
    .attr("cursor", "pointer");

  const backgrounds = buttons.append("rect")
    .attr("width", 86)
    .attr("height", 37)
    .attr("rx", 5)
    .attr("stroke", "currentColor");
  buttons.append("text")
    .attr("x", 43)
    .attr("y", 24)
    .attr("text-anchor", "middle")
    .attr("font-size", 14)
    .attr("fill", "currentColor")
    .text(n => `Top ${n}`);

  function update() {
    buttons.attr("aria-pressed", n => n === node.value);
    backgrounds.attr("fill", "currentColor")
      .attr("fill-opacity", n => n === node.value ? 0.19 : 0.04)
      .attr("stroke-opacity", n => n === node.value ? 0.85 : 0.3);
  }

  function select(n) {
    node.value = n;
    update();
    node.dispatchEvent(new Event("input", {bubbles: true}));
  }

  buttons.on("click", (_, n) => select(n))
    .on("keydown", (event, n) => {
      if (event.key === " " || event.key === "Enter") {
        event.preventDefault();
        select(n);
      }
    });
  update();
  return node;
}
