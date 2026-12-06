import * as d3 from "npm:d3";

export const rankingConfig = {
  chartWidth: 720,
  chartHeight: 416,
  topN: 5
};

export const orbitConfig = {
  chartWidth: 540,
  orbitSteps: 400,
  defaultMode: "Shared AU scale"
};

export function orbitPoint(a, e, angle) {
  return [a * (Math.cos(angle) - e), a * Math.sqrt(1 - e ** 2) * Math.sin(angle)];
}

export function orbitPoints(a, e) {
  return d3.range(orbitConfig.orbitSteps).map(i => {
    const angle = 2 * Math.PI * i / (orbitConfig.orbitSteps - 1);
    return orbitPoint(a, e, angle);
  });
}

// Ranking
export function drawRankingQ6(ranked, width = rankingConfig.chartWidth) {
  const chartWidth = Math.min(width, rankingConfig.chartWidth);
  const {chartHeight} = rankingConfig;
  const left = 135;
  const right = chartWidth - 16;
  const top = 65;
  const bottom = 354;
  const svg = d3.create("svg")
    .attr("viewBox", [0, 0, chartWidth, chartHeight])
    .style("display", "block")
    .style("width", "100%")
    .style("max-width", `${chartWidth}px`)
    .style("height", "auto")
    .attr("font-family", "sans-serif")
    .attr("font-size", 13)
    .attr("fill", "currentColor")
    .attr("role", "img")
    .attr("aria-label", "Five planets ranked by central starlight contrast, with bounds from eccentricity errors");
  const x = d3.scaleLog().domain([300, 20000]).range([left, right]);
  const y = d3.scaleBand()
    .domain(ranked.map(d => d.pl_name))
    .range([top, bottom])
    .padding(.5);
  let ticks = [500, 10000];
  if (chartWidth >= 440) {
    ticks = [500, 1000, 2000, 5000, 10000];
  } else if (chartWidth >= 290) {
    ticks = [500, 2000, 10000];
  }
  const formatR = d3.format(",.0f");
  const formatBound = d3.format(",.1f");

  svg.append("text").attr("x", chartWidth / 2).attr("y", 26)
    .attr("text-anchor", "middle").attr("font-size", 16).attr("font-weight", "bold")
    .text("Five highest starlight contrasts");
  svg.append("text").attr("x", chartWidth / 2).attr("y", 46)
    .attr("text-anchor", "middle").attr("font-size", 12)
    .text("Dot = estimate · Bar = uncertainty range");
  svg.append("g").attr("transform", `translate(0,${bottom})`)
    .call(d3.axisBottom(x).tickValues(ticks).tickFormat(d => `${formatR(d)}×`))
    .attr("font-size", 12);
  svg.append("g").attr("transform", `translate(${left},0)`)
    .call(d3.axisLeft(y)).attr("font-size", 12);

  for (const row of ranked) {
    const center = y(row.pl_name) + y.bandwidth() / 2;
    const point = x(row.irradiation_ratio);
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
        .attr("x1", x(low ?? row.irradiation_ratio)).attr("x2", x(high ?? row.irradiation_ratio))
        .attr("y1", center).attr("y2", center).attr("stroke", "currentColor");
    }
    for (const value of [low, high].filter(value => value !== null)) {
      svg.append("line").attr("x1", x(value)).attr("x2", x(value))
        .attr("y1", center - 7).attr("y2", center + 7).attr("stroke", "currentColor");
    }

    const range = low !== null && high !== null ? `${formatBound(low)}–${formatBound(high)}×` :
      low !== null ? `Low ${formatBound(low)}× · upper unavailable` :
      high !== null ? `High ${formatBound(high)}× · lower unavailable` : "Bounds unavailable";
    svg.append("text").attr("x", chartWidth < 440 ? right : point).attr("y", center + 23)
      .attr("text-anchor", chartWidth < 440 ? "end" : "middle").attr("font-size", 12)
      .text(range);

    svg.append("circle").attr("cx", point).attr("cy", center)
      .attr("r", 4).attr("fill", "#d97732")
      .append("title")
      .text(`${row.pl_name}\n` +
        `Eccentricity: ${e}\n` +
        `Orbital period: ${d3.format(",.1f")(row.pl_orbper)} days\n` +
        `Irradiation ratio: ${row.irradiation_ratio.toFixed(2)}×\n` +
        `Lower bound: ${low?.toFixed(2) ?? "Unavailable"}\n` +
        `Upper bound: ${high?.toFixed(2) ?? "Unavailable"}`);
    svg.append("text").attr("x", point).attr("y", center - 14)
      .attr("text-anchor", "middle").text(`${formatR(row.irradiation_ratio)}×`);
  }

  svg.append("text").attr("x", (left + right) / 2).attr("y", 397)
    .attr("text-anchor", "middle").text(chartWidth < 320 ? "Irradiation ratio R (log)" : "Irradiation ratio R (log scale)");
  svg.append("text").attr("transform", `translate(14,${(top + bottom) / 2}) rotate(-90)`)
    .attr("text-anchor", "middle").text("Planet");

  return svg.node();
}

// Orbits
export function drawOrbitsQ6(ranked, orbitMode, width = orbitConfig.chartWidth) {
  const normalized = orbitMode === "Normalized shapes";
  const notes = {
    "HD 20782 b": "Tied for highest central R",
    "HD 28254 b": "Widest uncertainty range for R",
    "HIP 66074 b": "The only one with a single star",
    "TIC 241249530 b": "An orbit under half an Earth year",
    "HD 80606 b": "Shortest year and fewest bright days"
  };
  const columns = width >= 680 ? 2 : 1;
  const chartWidth = Math.min(orbitConfig.chartWidth, (width - (columns - 1) * 16) / columns);
  const container = d3.create("div")
    .style("display", "grid")
    .style("grid-template-columns", `repeat(${columns}, ${chartWidth}px)`)
    .style("gap", "16px");

  const left = 52;
  const right = chartWidth - 12;
  const top = 94;
  const xDomain = normalized ? [-2.1, 1.1] : [-5.2, 1.2];
  const yDomain = normalized ? [-.8, .8] : [-1.6, 1.6];
  // Equal distance scales on both axes
  const plotHeight = (right - left) * (yDomain[1] - yDomain[0]) / (xDomain[1] - xDomain[0]);
  const bottom = top + plotHeight;
  const chartHeight = bottom + 194;
  const x = d3.scaleLinear().domain(xDomain).range([left, right]);
  const y = d3.scaleLinear().domain(yDomain).range([bottom, top]);
  const line = d3.line().x(d => x(d[0])).y(d => y(d[1]));
  const earth = orbitPoints(1, 0);
  const distance = d3.format(".3~g");
  const formatR = d3.format(",.0f");
  const period = d3.format(",.1f");

  ranked.forEach(row => {
    const svg = container.append("svg")
      .attr("viewBox", [0, 0, chartWidth, chartHeight])
      .style("display", "block").style("width", "100%").style("height", "auto")
      .attr("font-family", "sans-serif").attr("font-size", 13).attr("fill", "currentColor")
      .attr("role", "img").attr("aria-label", `${row.pl_name} orbit (${normalized ? "normalized shape" : "shared AU scale"})`);
    const a = normalized ? 1 : row.pl_orbsmax;
    const e = row.pl_orbeccen;
    const orbit = orbitPoints(a, e);

    svg.append("text").attr("x", chartWidth / 2).attr("y", 26)
      .attr("text-anchor", "middle").attr("font-size", 16).attr("font-weight", "bold")
      .text(row.pl_name);
    svg.append("text").attr("x", chartWidth / 2).attr("y", 49)
      .attr("text-anchor", "middle")
      .text(`R = ${formatR(row.irradiation_ratio)}× · Period = ${period(row.pl_orbper)} days`);
    svg.append("text").attr("x", chartWidth / 2).attr("y", 69)
      .attr("text-anchor", "middle").text(notes[row.pl_name]);

    svg.append("g").attr("transform", `translate(0,${bottom})`)
      .call(d3.axisBottom(x).tickValues(normalized ? [-2, -1, 0, 1] : [-4, -2, 0]))
      .attr("font-size", 12);
    svg.append("g").attr("transform", `translate(${left},0)`)
      .call(d3.axisLeft(y).tickValues(normalized ? [-.5, 0, .5] : [-1, 0, 1]))
      .attr("font-size", 12);
    svg.append("text").attr("x", (left + right) / 2).attr("y", bottom + 39)
      .attr("text-anchor", "middle").text(normalized ? "Position x / a" : "Position x (AU)");
    svg.append("text").attr("transform", `translate(14,${(top + bottom) / 2}) rotate(-90)`)
      .attr("text-anchor", "middle").text(normalized ? "Position y / a" : "Position y (AU)");

    if (!normalized) {
      svg.append("path").attr("d", line(earth)).attr("fill", "none")
        .attr("stroke", "currentColor").attr("opacity", .6).attr("stroke-dasharray", "4 4");
    }
    svg.append("path").attr("d", line(orbit)).attr("fill", "none")
      .attr("stroke", "currentColor").attr("stroke-width", 2);
    svg.append("path").attr("d", d3.symbol().type(d3.symbolStar).size(100)())
      .attr("transform", `translate(${x(0)},${y(0)})`).attr("fill", "#d97732");

    const facts = [
      `Semi-major axis a = ${distance(row.pl_orbsmax)} AU`,
      `Closest to star (right) = ${distance(row.pl_orbsmax * (1 - e))} AU`,
      `Farthest from star (left) = ${distance(row.pl_orbsmax * (1 + e))} AU`,
      `Eccentricity e = ${e} · ${row.sy_snum} ${row.sy_snum === 1 ? "star" : "stars"}`,
      `Bright days per orbit = ${row.days_bright.toFixed(2)}`
    ];
    facts.forEach((label, i) => svg.append("text").attr("x", 18).attr("y", bottom + 67 + i * 20).text(label));
    svg.append("text").attr("x", chartWidth / 2).attr("y", bottom + 174)
      .attr("text-anchor", "middle").attr("font-size", 12)
      .text(normalized ? "★ Host star · Shape scaled to a = 1" : "★ Host star · Dashed circle = 1 AU");
  });

  return container.node();
}
