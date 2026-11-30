// Q5 chart settings and drawing functions, copied from the Milestone #3 Observable notebook.
// The page (src/q5.md) prepares the data and calls these functions.
import * as d3 from "npm:d3";

// ---------------------------------------------------------------------------
// Settings
// ---------------------------------------------------------------------------

export const boxConfig = {
  chartWidth: 1000,
  chartHeight: 720
};

export const heatConfig = {
  chartWidth: 1000,
  chartHeight: 430,
  minimumCount: 20,      // do not show percentages for groups below this count
  defaultThreshold: 10  // R cutoff when the slider first loads
};

// ---------------------------------------------------------------------------
// Q5 — Box plots
// ---------------------------------------------------------------------------

export function drawBoxPlotsQ5(data) {
  const {chartWidth, chartHeight} = boxConfig;
  // groups for planet mass, radius, star mass and luminosity
  const panels = [
    ["pl_bmasse", [0, 10, 100, 1000, 1e6], ["(0,10]", "(10,100]", "(100,1k]", "(1k,1M]"], "Planet mass (Earth masses)"],
    ["pl_rade", [0, 1.6, 4, 10, 30], ["(0,1.6]", "(1.6,4]", "(4,10]", "(10,30]"], "Planet radius (Earth radii)"],
    ["st_mass", [0, .6, .9, 1.2, 100], ["(0,.6]", "(.6,.9]", "(.9,1.2]", "(1.2,100]"], "Host-star mass (solar masses)"],
    ["lum_solar", [0, .1, 1, 10, 1e6], ["(0,.1]", "(.1,1]", "(1,10]", "(10,1M]"], "Host-star luminosity (solar units)"]
  ];

  //creating empty svg to draw in
  const svg = d3.create("svg")
    .attr("viewBox", [0, 0, chartWidth, chartHeight])
    .style("width", "100%")
    .style("height", "auto")
    .attr("font-family", "sans-serif")
    .attr("font-size", 12)
    .attr("fill", "currentColor")
    .attr("role", "img")
    .attr("aria-label", "Irradiation contrast by planet mass, radius, stellar mass and luminosity");
  svg.append("text")
    .attr("x", 500)
    .attr("y", 20)
    .attr("text-anchor", "middle")
    .text("Chart 5.1 — Irradiation ratio R by planetary and stellar characteristic");

  const y = d3.scaleLog()
    .domain([.85, 2500])
    .range([240, 20]);

  panels.forEach(([col, edges, labels, title], index) => {
    const panel = svg.append("g")
      .attr("transform", `translate(${index % 2 * 500},${35 + Math.floor(index / 2) * 340})`);
    const x = d3.scaleBand()
      .domain(labels)
      .range([65, 475])
      .padding(.5);
    const rows = data.filter(p => p[col] > 0 && (col !== "pl_bmasse" || p.pl_bmassprov === "Mass"));

    panel.append("text")
      .attr("x", 65)
      .attr("y", 10)
      .text(title);
    panel.append("g")
      .attr("transform", "translate(65,0)")
      .call(d3.axisLeft(y).tickValues([1, 10, 100, 1000]));
    panel.append("g")
      .attr("transform", "translate(0,240)")
      .call(d3.axisBottom(x));

    const groups = labels.map((lab, i) => rows.filter(row => row[col] > edges[i] && row[col] <= edges[i + 1]));

    groups.forEach((group, i) => {
      const lab = labels[i];
      const center = x(lab) + x.bandwidth() / 2;
      panel.append("text")
        .attr("x", center)
        .attr("y", 280)
        .attr("text-anchor", "middle")
        .text(`n=${group.length}`);

      if (!group.length) {
        return;
      }

      const values = group.map(p => p.irradiation_ratio).sort(d3.ascending);
      const [q1, median, q3] = [.25, .5, .75].map(q => d3.quantileSorted(values, q));
      const inside = values.filter(v => v >= q1 - 1.5 * (q3 - q1) && v <= q3 + 1.5 * (q3 - q1));
      const low = inside[0];
      const high = inside[inside.length - 1];

      panel.append("line")
        .attr("x1", center)
        .attr("x2", center)
        .attr("y1", y(low))
        .attr("y2", y(high))
        .attr("stroke", "currentColor");
      for (const value of [low, high]) {
        panel.append("line")
          .attr("x1", center - 10)
          .attr("x2", center + 10)
          .attr("y1", y(value))
          .attr("y2", y(value))
          .attr("stroke", "currentColor");
      }

      panel.append("rect")
        .attr("x", center - 20)
        .attr("width", 40)
        .attr("y", y(q3))
        .attr("height", y(q1) - y(q3))
        .attr("fill", "#cfd6dd")
        .attr("stroke", "currentColor");
      panel.append("line")
        .attr("x1", center - 20)
        .attr("x2", center + 20)
        .attr("y1", y(median))
        .attr("y2", y(median))
        .attr("stroke", "currentColor");

      panel.selectAll(`.outlier-${i}`)
        .data(group.filter(p => p.irradiation_ratio < low || p.irradiation_ratio > high))
        .join("circle")
        .attr("cx", center)
        .attr("cy", p => y(p.irradiation_ratio))
        .attr("r", 2.5)
        .attr("fill", "#1f4e79")
        .attr("opacity", .35);

      const zeroShare = group.filter(p => p.pl_orbeccen === 0).length / group.length;
      panel.append("text")
        .attr("x", center)
        .attr("y", 298)
        .attr("text-anchor", "middle")
        .text(`${d3.format(".0%")(zeroShare)} e=0`);
    });
    panel.append("text")
      .attr("x", 65)
      .attr("y", 325)
      .text("Irradiation ratio R (log)");
  });

  return svg.node();
}

// ---------------------------------------------------------------------------
// Q5 — Radius and period heatmaps
// ---------------------------------------------------------------------------

export function drawHeatmapsQ5(data, rThreshold) {
  const {chartWidth, chartHeight} = heatConfig;
  const THRESHOLD = rThreshold;
  const MIN_N = heatConfig.minimumCount;

  const grid = data.filter(p => p.pl_rade > 0 && p.pl_orbper > 0);
  const rEdges = [0, 1.6, 4, 10, 30];
  const pEdges = [0, 10, 100, 1000, 1e7];
  // (lower, upper] includes the upper endpoint; M means million
  const r_bins = ["(0,1.6]", "(1.6,4]", "(4,10]", "(10,30]"];
  const p_bins = ["(0,10] d", "(10,100] d", "(100,1k] d", "(1k,10M] d"];

  const counts = r_bins.flatMap((radius, r) =>
    p_bins.map((period, p) => {
      const rows = grid.filter(planet =>
        planet.pl_rade > rEdges[r] &&
        planet.pl_rade <= rEdges[r + 1] &&
        planet.pl_orbper > pEdges[p] &&
        planet.pl_orbper <= pEdges[p + 1]
      );

      const n = rows.length;
      const high = d3.mean(rows, planet =>
        Number(planet.irradiation_ratio >= THRESHOLD)
      );
      const zero = d3.mean(rows, planet =>
        Number(planet.pl_orbeccen === 0)
      );

      const binSummary = {radius, period, n, high, zero};

      return binSummary;
    })
  );

  //creating empty svg to draw in
  const svg = d3.create("svg")
    .attr("viewBox", [0, 0, chartWidth, chartHeight])
    .style("width", "100%")
    .style("height", "auto")
    .attr("font-family", "sans-serif")
    .attr("font-size", 12)
    .attr("fill", "currentColor")
    .attr("role", "img")
    .attr("aria-label", "High-contrast and recorded-zero shares by radius and orbital period");
  svg.append("text")
    .attr("x", 500)
    .attr("y", 20)
    .attr("text-anchor", "middle")
    .text("Chart 5.2 — High R and eccentricity recorded zero");

  const panel_a = counts.map(c => ({...c, value: c.high}));
  // percentage of planets with eccentricity recorded as zero
  const panel_b = counts.map(c => ({...c, value: c.zero}));
  const panels = [
    [panel_a, d3.interpolateYlOrRd, "A. Where wild years occur", `% of planets with R ≥ ${THRESHOLD}`],
    [panel_b, d3.interpolateBlues, "B. Eccentricity recorded zero", "% of planets recorded at e = 0"]
  ];

  panels.forEach(([values, interpolate, title, legend], index) => {
    const panel = svg.append("g")
      .attr("transform", `translate(${index * 500},25)`);
    const x = d3.scaleBand()
      .domain(r_bins)
      .range([85, 475])
      .padding(.02);
    const y = d3.scaleBand()
      .domain(p_bins)
      .range([40, 290])
      .padding(.02);
    const maximum = d3.max(values.filter(c => c.n >= MIN_N), c => c.value) || 1;
    const color = d3.scaleSequential(interpolate)
      .domain([0, maximum]);

    const pattern = svg.append("defs")
      .append("pattern")
      .attr("id", `hatch-${index}`)
      .attr("width", 6)
      .attr("height", 6)
      .attr("patternUnits", "userSpaceOnUse");
    pattern.append("rect")
      .attr("width", 6)
      .attr("height", 6)
      .attr("fill", "#eee");
    pattern.append("path")
      .attr("d", "M0,6L6,0")
      .attr("stroke", "#bbb");

    panel.append("text")
      .attr("x", 85)
      .attr("y", 20)
      .text(title);
    panel.append("g")
      .attr("transform", "translate(0,290)")
      .call(d3.axisBottom(x));
    panel.append("g")
      .attr("transform", "translate(85,0)")
      .call(d3.axisLeft(y));

    for (const c of values) {
      const small = c.n < MIN_N;
      const ink = !small && c.value > .55 * maximum ? "white" : "#111";

      panel.append("rect")
        .attr("x", x(c.radius))
        .attr("y", y(c.period))
        .attr("width", x.bandwidth())
        .attr("height", y.bandwidth())
        .attr("fill", small ? `url(#hatch-${index})` : color(c.value));

      panel.append("text")
        .attr("x", x(c.radius) + x.bandwidth() / 2)
        .attr("y", y(c.period) + 25)
        .attr("text-anchor", "middle")
        .attr("fill", ink)
        .text(small ? "too few" : d3.format(".0%")(c.value));

      panel.append("text")
        .attr("x", x(c.radius) + x.bandwidth() / 2)
        .attr("y", y(c.period) + 44)
        .attr("text-anchor", "middle")
        .attr("fill", ink)
        .text(`n=${c.n}`);
    }

    for (let i = 0; i < 100; i += 1) {
      panel.append("rect")
        .attr("x", 100 + i * 3)
        .attr("y", 345)
        .attr("width", 3)
        .attr("height", 12)
        .attr("fill", color(maximum * i / 99));
    }

    panel.append("text")
      .attr("x", 100)
      .attr("y", 375)
      .text("0%");
    panel.append("text")
      .attr("x", 400)
      .attr("y", 375)
      .attr("text-anchor", "end")
      .text(d3.format(".0%")(maximum));
    panel.append("text")
      .attr("x", 100)
      .attr("y", 397)
      .text(legend);
    panel.append("text")
      .attr("x", 85)
      .attr("y", 325)
      .text("Planet radius (Earth radii); rows = orbital period");
  });

  return svg.node();
}
