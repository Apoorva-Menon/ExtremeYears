import * as d3 from "npm:d3";

export const rankingConfig = {
  chartWidth: 950,
  chartHeight: 350,
  topN: 5
};

export const orbitConfig = {
  chartWidth: 1050,
  chartHeight: 650,
  orbitSteps: 400,
  defaultMode: "Shared AU scale"
};

// Ranking
export function drawRankingQ6(ranked) {
  const {chartWidth, chartHeight} = rankingConfig;

  const svg = d3.create("svg")
    .attr("viewBox", [0, 0, chartWidth, chartHeight])
    .style("width", "100%")
    .style("height", "auto")
    .attr("font-family", "sans-serif")
    .attr("font-size", 12)
    .attr("fill", "currentColor")
    .attr("role", "img")
    .attr("aria-label", "Five planets ranked by central irradiation contrast, with published error bounds");
  const x = d3.scaleLog()
    .domain([300, 20000])
    .range([210, 920]);
  const y = d3.scaleBand()
    .domain(ranked.map(row => row.pl_name))
    .range([55, 270])
    .padding(.5);

  svg.append("text")
    .attr("x", 475)
    .attr("y", 20)
    .attr("text-anchor", "middle")
    .text("Chart 6.1 — The five most extreme planetary years, ranked by R");
  svg.append("g")
    .attr("transform", "translate(0,280)")
    .call(d3.axisBottom(x).tickValues([500, 1000, 2000, 5000, 10000]).tickFormat(v => `${v}×`));
  svg.append("g")
    .attr("transform", "translate(210,0)")
    .call(d3.axisLeft(y));

  for (const row of ranked) {
    const center = y(row.pl_name) + y.bandwidth() / 2;

    // Check the error bounds
    const e = row.pl_orbeccen;
    const eLow = e + (row.pl_orbeccenerr2 ?? NaN);
    const eHigh = e + (row.pl_orbeccenerr1 ?? NaN);
    let low = null;
    let high = null;

    if (eLow >= 0 && eLow <= e && Number.isFinite(row.R_lower)) {
      low = row.R_lower;
    }
    if (eHigh >= e && eHigh < 1 && Number.isFinite(row.R_upper)) {
      high = row.R_upper;
    }

    if (low !== null || high !== null) {
      svg.append("line")
        .attr("x1", x(low ?? row.irradiation_ratio))
        .attr("x2", x(high ?? row.irradiation_ratio))
        .attr("y1", center)
        .attr("y2", center)
        .attr("stroke", "currentColor");
    }
    for (const value of [low, high].filter(value => value !== null)) {
      svg.append("line")
        .attr("x1", x(value))
        .attr("x2", x(value))
        .attr("y1", center - 6)
        .attr("y2", center + 6)
        .attr("stroke", "currentColor");
    }

    if (low === null || high === null) {
      svg.append("text")
        .attr("x", 920)
        .attr("y", center + 15)
        .attr("text-anchor", "end")
        .text("Uncertainty bound unavailable");
    }

    svg.append("circle")
      .attr("cx", x(row.irradiation_ratio))
      .attr("cy", center)
      .attr("r", 6)
      .attr("fill", "currentColor");
    svg.append("text")
      .attr("x", x(row.irradiation_ratio))
      .attr("y", center - 14)
      .attr("text-anchor", "middle")
      .text(`${Math.round(row.irradiation_ratio).toLocaleString()}×`);
  }

  svg.append("text")
    .attr("x", 500)
    .attr("y", 330)
    .text("Irradiation ratio R (log scale)");
  svg.append("text")
    .attr("transform", "translate(15,210) rotate(-90)")
    .text("Planets ordered by central R");

  return svg.node();
}

// Orbits
export function drawOrbitsQ6(ranked, orbitMode) {
  const {chartWidth, chartHeight} = orbitConfig;
  const notes = {
    "HD 20782 b": "published e = 0.950 ± 0.001",
    "HD 28254 b": "ties on R, but could be 450–9,801×",
    "HIP 66074 b": "the only single-star system of the five",
    "TIC 241249530 b": "a TESS find: 1,090× in under half a year",
    "HD 80606 b": "shortest year, briefest pulse"
  };

  const svg = d3.create("svg")
    .attr("viewBox", [0, 0, chartWidth, chartHeight])
    .style("width", "100%")
    .style("height", "auto")
    .attr("font-family", "sans-serif")
    .attr("font-size", 12)
    .attr("fill", "currentColor")
    .attr("role", "img")
    .attr("aria-label", "Five planetary orbits with a shared AU or normalized shape scale");
  const normalized = orbitMode === "Normalized shapes";

  const xDomain = normalized ? [-2.1, 2.1] : [-5.6, 1.6];
  const yDomain = normalized ? [-1.6, 1.6] : [-2.9, 2.6];
  // Keep equal distance scales on both axes
  const plotHeight = 300 * (yDomain[1] - yDomain[0]) / (xDomain[1] - xDomain[0]);
  const x = d3.scaleLinear()
    .domain(xDomain)
    .range([25, 325]);
  const y = d3.scaleLinear()
    .domain(yDomain)
    .range([280, 280 - plotHeight]);
  const theta = d3.range(orbitConfig.orbitSteps)
    .map(i => 2 * Math.PI * i / (orbitConfig.orbitSteps - 1));
  svg.append("text")
    .attr("x", 525)
    .attr("y", 20)
    .attr("text-anchor", "middle")
    .text(normalized ? "Chart 6.2 — Orbit shapes (a = 1)" : "Chart 6.2 — Five extreme years, drawn to one scale");

  ranked.forEach((row, i) => {
    const card = svg.append("g")
      .attr("transform", `translate(${i % 3 * 350},${30 + Math.floor(i / 3) * 310})`);
    const a = normalized ? 1 : row.pl_orbsmax;
    const e = row.pl_orbeccen;

    const line = d3.line().x(point => x(point[0])).y(point => y(point[1]));
    const orbit = theta.map(t => [a * (Math.cos(t) - e), a * Math.sqrt(1 - e ** 2) * Math.sin(t)]);
    const earth = theta.map(t => [Math.cos(t), Math.sin(t)]);

    if (!normalized) {
      card.append("path")
        .attr("d", line(earth))
        .attr("fill", "none")
        .attr("stroke", "#999")
        .attr("stroke-dasharray", "4 4");
    }
    card.append("path")
      .attr("d", line(orbit))
      .attr("fill", "none")
      .attr("stroke", "currentColor")
      .attr("stroke-width", 2);
    card.append("path")
      .attr("d", d3.symbol().type(d3.symbolStar).size(100)())
      .attr("transform", `translate(${x(0)},${y(0)})`);
    card.append("circle")
      .attr("cx", x(a * (1 - e)))
      .attr("cy", y(0))
      .attr("r", 3);

    const heading = [row.pl_name, `${Math.round(row.irradiation_ratio)}× — ${Math.round(row.pl_orbper)} d`, notes[row.pl_name]];
    heading.forEach((label, row) => card.append("text").attr("x", 25).attr("y", 14 + row * 18).text(label));

    const facts = [`a = ${row.pl_orbsmax.toPrecision(3)} AU`,
      `${(row.pl_orbsmax * (1 - e)).toFixed(2)} → ${(row.pl_orbsmax * (1 + e)).toFixed(2)} AU`,
      `e = ${e}; ${row.sy_snum} star(s)`, `bright ${row.days_bright.toFixed(1)} d`];

    facts.forEach((label, row) => card.append("text").attr("x", 25).attr("y", 235 + row * 16).text(label));
  });

  const legend = [normalized ? "a = 1: shapes only; sizes differ" : "Dashed ring = Earth's orbit", normalized ? "Facts below retain physical AU" : "All five: shared physical AU scale", "Bright = days per year above", "half of peak starlight"];
  legend.forEach((label, i) => svg.append("text").attr("x", 720).attr("y", 420 + i * 23).text(label));

  return svg.node();
}
