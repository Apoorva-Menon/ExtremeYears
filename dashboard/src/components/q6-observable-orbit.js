import * as d3 from "npm:d3";
import {orbitPoints} from "./q6.js";

const notes = {
  "HD 20782 b": "published e = 0.950 ± 0.001",
  "HD 28254 b": "ties on R, but could be 450–9,801×",
  "HIP 66074 b": "the only single-star system of the five",
  "TIC 241249530 b": "a TESS find: 1,090× in under half a year",
  "HD 80606 b": "shortest year, briefest pulse"
};

// One card from Chart 6.2 in the Milestone 3 Observable notebook.
export function drawObservableOrbit(row, orbitMode, color) {
  const normalized = orbitMode === "Normalized shapes";
  const xDomain = normalized ? [-2.1, 2.1] : [-5.6, 1.6];
  const yDomain = normalized ? [-1.6, 1.6] : [-2.9, 2.6];
  const plotHeight = 300 * (yDomain[1] - yDomain[0]) / (xDomain[1] - xDomain[0]);
  const x = d3.scaleLinear().domain(xDomain).range([25, 325]);
  const y = d3.scaleLinear().domain(yDomain).range([280, 280 - plotHeight]);
  const line = d3.line().x(point => x(point[0])).y(point => y(point[1]));
  const a = normalized ? 1 : row.pl_orbsmax;
  const ecc = row.pl_orbeccen;

  const svg = d3.create("svg").attr("viewBox", [0, 0, 350, 310])
    .attr("font-family", "sans-serif").attr("font-size", 12).attr("fill", "currentColor")
    .attr("role", "img").attr("aria-label", `${row.pl_name} orbit from Observable Chart 6.2 (${orbitMode})`);

  if (!normalized) {
    svg.append("path").attr("d", line(orbitPoints(1, 0)))
      .attr("fill", "none").attr("stroke", "#8ba4c2").attr("stroke-dasharray", "4 4");
  }
  svg.append("path").attr("d", line(orbitPoints(a, ecc)))
    .attr("fill", "none").attr("stroke", color).attr("stroke-width", 2);
  svg.append("path").attr("d", d3.symbol().type(d3.symbolStar).size(100)())
    .attr("transform", `translate(${x(0)},${y(0)})`).attr("fill", "#ffd594");
  svg.append("circle").attr("cx", x(a * (1 - ecc))).attr("cy", y(0)).attr("r", 3).attr("fill", color);

  const heading = [
    row.pl_name,
    `${Math.round(row.irradiation_ratio)}× — ${Math.round(row.pl_orbper)} d`,
    notes[row.pl_name]
  ];
  const headingColors = [color, "currentColor", "#b8cbe2"];
  heading.forEach((label, i) => svg.append("text").attr("x", 25)
    .attr("y", 14 + i * 18).attr("fill", headingColors[i]).text(label));

  const facts = [
    `a = ${row.pl_orbsmax.toPrecision(3)} AU`,
    `${(row.pl_orbsmax * (1 - ecc)).toFixed(2)} → ${(row.pl_orbsmax * (1 + ecc)).toFixed(2)} AU`,
    `e = ${ecc}; ${row.sy_snum} star(s)`,
    `bright ${row.days_bright.toFixed(1)} d`
  ];
  facts.forEach((label, i) => svg.append("text").attr("x", 25).attr("y", 235 + i * 16).text(label));
  return svg.node();
}
