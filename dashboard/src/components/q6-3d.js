import * as d3 from "npm:d3";
import {createOrbitViewer} from "./orbit-viewer.js";
import {displayOrbits, exoplanetOrbits, orbitAngle, orbitRadius} from "./orbit-model.js";
import {drawObservableOrbit} from "./q6-observable-orbit.js";
import {orbitPoints} from "./q6.js";

const distance = d3.format(".3~g");
const days = d3.format(",.1f");
const contrast = v => v < 10 ? d3.format(".1f")(v) : d3.format(",.0f")(v);

// The year starts at the farthest point, so the burst near the star lands mid-animation.
function yearAngle(fraction, e) {
  return orbitAngle((fraction + .5) % 1, e);
}
const yearDuration = 8000;

export function createOrbitExplorerQ6(ranked, invalidation) {
  const availablePlanets = exoplanetOrbits(ranked);
  const panel = d3.create("section").attr("class", "orbit-explorer")
    .attr("aria-label", "Orbit explorer");
  const toolbar = panel.append("div").attr("class", "orbit-toolbar");
  const playButton = toolbar.append("button").attr("type", "button")
    .attr("class", "orbit-play").attr("aria-pressed", "false")
    .text("Play one year").on("click", () => playYear(false));
  const playAllButton = toolbar.append("button").attr("type", "button")
    .attr("class", "orbit-play").attr("aria-pressed", "false")
    .text("Play all five").on("click", () => playYear(true));
  const layoutButton = toolbar.append("button").attr("type", "button")
    .attr("aria-pressed", "false").text("Stack in 3D").on("click", () => {
      stacked = !stacked;
      layoutButton.attr("aria-pressed", String(stacked)).text(stacked ? "Overlay orbits" : "Stack in 3D");
      drawScene();
    });

  const view = createOrbitViewer(720, 500);
  const svg = view.svg;
  const stage = panel.append("div").attr("class", "orbit-stage");
  stage.append(() => svg.node());
  const curve = panel.append("div").attr("class", "orbit-curve");
  const inset = availablePlanets.length ? stage.append("div").attr("class", "orbit-inset") : null;
  const defs = svg.append("defs");
  const glow = defs.append("radialGradient").attr("id", "q6-star-halo");
  glow.append("stop").attr("stop-color", "#ffbb66").attr("stop-opacity", .72);
  glow.append("stop").attr("offset", "100%").attr("stop-color", "#ffbb66").attr("stop-opacity", 0);

  const shade = defs.append("radialGradient").attr("id", "q6-planet-shade")
    .attr("cx", "32%").attr("cy", "26%").attr("r", "76%");
  shade.append("stop").attr("stop-color", "#fff").attr("stop-opacity", .75);
  shade.append("stop").attr("offset", "52%").attr("stop-color", "#fff").attr("stop-opacity", 0);
  shade.append("stop").attr("offset", "100%").attr("stop-color", "#071220").attr("stop-opacity", .75);

  const glowFilter = defs.append("filter").attr("id", "q6-glow")
    .attr("x", "-20%").attr("y", "-20%").attr("width", "140%").attr("height", "140%");
  glowFilter.append("feGaussianBlur").attr("stdDeviation", 3.2);

  const random = d3.randomLcg(.42);
  const stars = svg.append("g").attr("aria-hidden", "true")
    .selectAll("circle").data(d3.range(160).map(() => [random(), random(), random()])).join("circle")
    .attr("r", d => .25 + d[2] * .8).attr("fill", "#c2dafa").attr("opacity", d => .12 + .5 * d[2]);
  const gridLayer = svg.append("g").attr("fill", "none").attr("aria-hidden", "true");
  const axisLine = svg.append("path").attr("stroke", "#8fb0d6").attr("stroke-opacity", .35)
    .attr("stroke-dasharray", "2 4").attr("aria-hidden", "true");
  const layerStars = svg.append("g").attr("aria-hidden", "true");
  const glowTrack = svg.append("path").attr("fill", "none").attr("stroke-width", 7)
    .attr("filter", "url(#q6-glow)").attr("aria-hidden", "true");
  const backLayer = svg.append("g").attr("fill", "none").attr("stroke-linecap", "round").attr("aria-hidden", "true");
  const star = svg.append("g").attr("aria-hidden", "true");
  const flare = star.append("circle").attr("fill", "url(#q6-star-halo)");
  star.append("circle").attr("r", 10).attr("fill", "#ffc378");
  star.append("circle").attr("cx", -2.5).attr("cy", -2.5).attr("r", 5.5).attr("fill", "#ffe8ad");
  const frontLayer = svg.append("g").attr("fill", "none").attr("stroke-linecap", "round").attr("aria-hidden", "true");
  const apsides = svg.append("g").attr("aria-hidden", "true").attr("font-size", 11).attr("pointer-events", "none");
  const trailLayer = svg.append("g").attr("aria-hidden", "true").attr("pointer-events", "none");
  const dotLayer = svg.append("g");
  svg.append("text").attr("x", 18).attr("y", 28).attr("font-size", 15)
    .attr("font-weight", 600).attr("pointer-events", "none").text("Five exoplanet orbits");
  svg.append("text").attr("x", 18).attr("y", 46).attr("font-size", 11).attr("fill", "#9fb6d3")
    .attr("pointer-events", "none").text("Drag to rotate · pinch or +/− to zoom · R to reset");
  const planetLabel = svg.append("text").attr("class", "orbit-selected-label")
    .attr("font-weight", 600).attr("pointer-events", "none").attr("aria-hidden", "true");
  const meter = svg.append("g").attr("pointer-events", "none").attr("aria-hidden", "true");
  meter.append("text").attr("font-size", 11).attr("fill", "#9fb6d3").text("Starlight vs. farthest point");
  meter.append("rect").attr("class", "meter-track").attr("y", 8).attr("height", 6).attr("rx", 3).attr("fill", "#22385a");
  const meterFill = meter.append("rect").attr("y", 8).attr("height", 6).attr("rx", 3);
  const meterValue = meter.append("text").attr("y", 32).attr("font-size", 15).attr("font-weight", 700);

  const note = panel.append("p").attr("class", "orbit-scale-note");
  const choices = panel.append("div").attr("class", "orbit-planet-choices")
    .attr("role", "group").attr("aria-label", "Choose a planet");
  const info = panel.append("div").attr("class", "orbit-info");
  const infoTitle = info.append("p").attr("class", "orbit-info-title").attr("aria-live", "polite");
  const stats = info.append("dl").attr("class", "orbit-stats");
  const live = info.append("p").attr("class", "orbit-position");

  const line = d3.line();
  let selected = availablePlanets[0]?.name;
  let stacked = false;
  let planets, dots;
  let width, mode;
  let progress = null;
  let timer = null;
  let playAll = false;

  function stopYear() {
    timer?.stop();
    timer = null;
    const paused = progress > 0 && progress < 1;
    playButton.attr("aria-pressed", "false")
      .text(paused && !playAll ? "Resume year" : "Play one year");
    playAllButton.attr("aria-pressed", "false")
      .text(paused && playAll ? "Resume all" : "Play all five");
  }
  invalidation?.then(() => {
    stopYear();
    view.destroy();
  });

  function playYear(all) {
    if (timer) {
      const same = playAll === all;
      stopYear();
      if (same) return;
    }
    if (!selected) return;
    // Switching between one/all mode restarts the year
    if (playAll !== all) progress = null;
    playAll = all;
    const start = progress > 0 && progress < 1 ? progress : 0;
    progress = start;
    (all ? playAllButton : playButton).attr("aria-pressed", "true").text("Pause");
    view.redraw();
    timer = d3.timer(elapsed => {
      progress = Math.min(1, start + elapsed / yearDuration);
      view.redraw();
      if (progress === 1) stopYear();
    });
  }

  function selectPlanet(name) {
    if (name === selected) return;
    selected = name;
    if (!playAll) {
      progress = null;
      stopYear();
    }
    showSelection();
    view.redraw();
  }

  function showSelection() {
    const planet = planets.find(d => d.name === selected);
    glowTrack.attr("stroke", planet?.color ?? "none");
    dots.attr("aria-pressed", d => String(d.name === selected))
      .classed("is-selected", d => d.name === selected).filter(d => d.name === selected).raise();
    choices.selectAll("button").attr("aria-pressed", d => String(d.name === selected));
    infoTitle.text(planet?.name ?? "No eligible planets");
    playButton.property("disabled", !planet);
    playAllButton.property("disabled", !planet);
    if (!planet) {
      stats.selectAll("div").remove();
      return;
    }
    const row = ranked.find(d => d.pl_name === selected);
    inset.node().replaceChildren(drawObservableOrbit(row, mode, planet.color));

    const values = [
      ["Orbit size (a)", `${distance(planet.a)} AU`],
      ["Orbital period", `${days(planet.period)} days`],
      ["Eccentricity (e)", distance(planet.e)],
      ["Starlight contrast (R)", `${contrast(((1 + planet.e) / (1 - planet.e)) ** 2)}×`]
    ];
    if (Number.isFinite(planet.brightDays)) values.push(["Bright days", `${planet.brightDays.toFixed(2)} days`]);
    const items = stats.selectAll("div").data(values, d => d[0]).join(enter => {
      const item = enter.append("div");
      item.append("dt");
      item.append("dd");
      return item;
    });
    items.select("dt").text(d => d[0]);
    items.select("dd").text(d => d[1]);
  }

  const chunkCount = 60;
  const trailSteps = 28;
  let chunks, layerZ, rings, midX, radius, height, unit, project3;

  function toScreen([x, y, z]) {
    const [u, v, t, k] = project3((x - midX) / radius, y / radius, z / radius);
    return [width / 2 + u * unit, height / 2 - v * unit, t, k];
  }

  function currentAngle(d) {
    return (playAll || d.name === selected) && progress !== null ? yearAngle(progress, d.e) : d.phase;
  }

  function lift(d, xyz) {
    return [xyz[0], xyz[1], xyz[2] + layerZ.get(d.name)];
  }

  function drawFrame() {
    const planet = planets.find(d => d.name === selected);
    const starZ = planet ? layerZ.get(planet.name) : 0;
    const [sx, sy, st, sk] = toScreen([0, 0, starZ]);

    // Ground rings and spokes in the selected planet's plane
    gridLayer.selectAll("path").attr("d", g => line(g.points.map(p => toScreen([p[0], p[1], starZ]))));
    gridLayer.selectAll("text").each(function(g) {
      const [x, y] = toScreen([g.r * Math.SQRT1_2, -g.r * Math.SQRT1_2, starZ]);
      d3.select(this).attr("x", x + 4).attr("y", y);
    });

    // Vertical axis and small stars for the other layers when stacked
    if (stacked) {
      const zs = [...layerZ.values()];
      axisLine.attr("d", line([toScreen([0, 0, d3.min(zs) - radius * .08]), toScreen([0, 0, d3.max(zs) + radius * .08])]));
    } else axisLine.attr("d", null);
    layerStars.selectAll("circle").attr("transform", d => {
      const [x, y, , k] = toScreen([0, 0, layerZ.get(d.name)]);
      return `translate(${x},${y}) scale(${k})`;
    });

    // Orbit chunks, shaded by depth and split in front of / behind the star
    for (const c of chunks) {
      const pts = c.points.map(toScreen);
      c.d = line(pts);
      c.t = d3.mean(pts, p => p[2]);
      c.k = d3.mean(pts, p => p[3]);
    }
    const style = layer => layer.selectAll("path")
      .attr("d", c => c.d)
      .attr("stroke-width", c => (c.planet.name === selected ? 2.8 : 1.3) * c.k)
      .attr("stroke-opacity", c => (c.planet.name === selected ? 1 : .42) * (.35 + .65 * (c.t + 1.2) / 2.4));
    style(backLayer).attr("display", c => c.t < st ? null : "none");
    style(frontLayer).attr("display", c => c.t >= st ? null : "none");
    glowTrack.attr("d", planet ? line(planet.points.map(p => toScreen(lift(planet, p)))) : null)
      .attr("stroke-opacity", .45);

    // Star flare follows 1/r² of the selected planet, on a log scale
    let flux = 0;
    let ratio = 1;
    let peakShare = 0;
    let peakRatio = 1;
    if (planet) {
      const angle = currentAngle(planet);
      const r = orbitRadius(planet.a, planet.e, angle);
      const near = planet.a * (1 - planet.e);
      const far = planet.a * (1 + planet.e);
      ratio = (far / r) ** 2;
      flux = Math.log(far / r) / Math.log(far / near);
      peakShare = (near / r) ** 2;
      peakRatio = (far / near) ** 2;
    }
    star.attr("transform", `translate(${sx},${sy}) scale(${sk})`);
    // Size follows the real brightness (sqrt keeps the area honest), so the peak is a real shock
    flare.attr("r", 16 + 104 * Math.sqrt(peakShare)).attr("opacity", .45 + .55 * Math.sqrt(peakShare));

    // Periapsis / apoapsis markers
    if (planet) {
      const marks = [
        {angle: 0, label: `closest ${distance(planet.a * (1 - planet.e))} AU`},
        {angle: Math.PI, label: `farthest ${distance(planet.a * (1 + planet.e))} AU`}
      ].map(m => ({...m, xy: toScreen(lift(planet, planet.position(m.angle)))}));
      apsides.selectAll("g").data(marks).join(enter => {
        const g = enter.append("g");
        g.append("circle").attr("r", 3.2).attr("fill", "none").attr("stroke-width", 1.4);
        g.append("text").attr("dy", -8).attr("text-anchor", "middle").attr("fill", "#cfe0f5")
          .attr("paint-order", "stroke").attr("stroke", "#0a1526").attr("stroke-width", 3);
        return g;
      }).attr("transform", m => `translate(${m.xy[0]},${m.xy[1]})`)
        .call(g => g.select("circle").attr("stroke", planet.color))
        .call(g => g.select("text").text(m => m.label)
          // closest-point label goes under its marker so it never sits on the planet's name
          .attr("dy", m => m.angle === 0 ? 20 : -8));
    } else apsides.selectAll("g").remove();

    // Comet trail: equal time steps, so it stretches where the planet speeds up
    const moving = progress === null ? [] : playAll ? planets : planet ? [planet] : [];
    const trail = moving.flatMap(p => d3.range(1, trailSteps + 1)
      .map(j => progress - j * .0035).filter(f => f >= 0)
      .map((f, j) => ({p, j, xy: toScreen(lift(p, p.position(yearAngle(f, p.e))))})));
    trailLayer.selectAll("circle").data(trail).join("circle")
      .attr("cx", d => d.xy[0]).attr("cy", d => d.xy[1])
      .attr("r", d => 5.2 * d.xy[3] * (1 - d.j / trailSteps))
      .attr("fill", d => d.p.color)
      .attr("opacity", d => .55 * (1 - d.j / trailSteps));

    drawDots();
    drawCurve(planet);

    // Brightness meter
    if (planet) {
      const meterWidth = Math.min(180, width * .3);
      meter.attr("transform", `translate(18,${height - 46})`).attr("display", null);
      meter.select(".meter-track").attr("width", meterWidth);
      meterFill.attr("width", Math.max(6, meterWidth * flux)).attr("fill", d3.interpolateRgb("#5b7fae", "#ffd27a")(flux));
      meterValue.text(`${contrast(ratio)}× brighter  (peak ${contrast(peakRatio)}×)`).attr("fill", d3.interpolateRgb("#cfe0f5", "#ffd27a")(flux));
    } else meter.attr("display", "none");
  }

  const curveSvg = curve.append("svg").attr("font-family", "sans-serif").attr("font-size", 11)
    .attr("fill", "currentColor").style("display", "block").style("width", "100%").style("height", "auto")
    .attr("role", "img");
  let curveKey = null;
  let curveX, curveY;

  // Starlight across one year, as a share of the peak: flat almost all year, then one spike
  function drawCurve(planet) {
    if (!planet) return;
    const w = width, h = 190, m = {l: 70, r: 30, t: 32, b: 50};
    const near = planet.a * (1 - planet.e);
    const share = f => (near / orbitRadius(planet.a, planet.e, yearAngle(f, planet.e))) ** 2;
    const key = `${planet.name}|${w}`;
    if (key !== curveKey) {
      curveKey = key;
      curveSvg.selectAll("*").remove();
      curveSvg.attr("viewBox", [0, 0, w, h])
        .attr("aria-label", `Starlight on ${planet.name} over one orbit, as a share of its peak`);
      curveX = d3.scaleLinear([0, 1], [m.l, w - m.r]);
      curveY = d3.scaleLinear([0, 1], [h - m.b, m.t]);
      // dense sampling near the spike so it stays sharp
      const samples = d3.range(0, 1.0001, .0005).map(f => [f, share(f)]);
      const area = d3.area().x(d => curveX(d[0])).y0(curveY(0)).y1(d => curveY(d[1]));
      const bright = samples.filter(d => d[1] >= .5);
      if (bright.length) {
        curveSvg.append("rect").attr("x", curveX(bright[0][0])).attr("width", Math.max(2, curveX(bright.at(-1)[0]) - curveX(bright[0][0])))
          .attr("y", m.t).attr("height", h - m.t - m.b).attr("fill", "#ffd27a").attr("opacity", .12);
      }
      curveSvg.append("path").attr("class", "curve-all").attr("d", area(samples))
        .attr("fill", planet.color).attr("opacity", .18);
      curveSvg.append("path").attr("class", "curve-played").attr("fill", planet.color).attr("opacity", .85)
        .datum(samples).attr("data-area", "");
      curveSvg.append("line").attr("x1", m.l).attr("x2", w - m.r).attr("y1", curveY(.5)).attr("y2", curveY(.5))
        .attr("stroke", "#ffd27a").attr("stroke-dasharray", "3 4").attr("opacity", .6);
      curveSvg.append("text").attr("x", w - m.r).attr("y", curveY(.5) - 4).attr("text-anchor", "end")
        .attr("fill", "#ffd27a").text("half of peak");
      curveSvg.append("g").attr("transform", `translate(0,${h - m.b})`)
        .call(d3.axisBottom(curveX).ticks(Math.min(6, w / 110)).tickFormat(f => d3.format(",.0f")(f * planet.period)))
        .call(g => g.selectAll("line,path").attr("stroke", "#5b7397"));
      curveSvg.append("g").attr("transform", `translate(${m.l},0)`)
        .call(d3.axisLeft(curveY).ticks(2).tickFormat(d3.format(".0%")))
        .call(g => g.selectAll("line,path").attr("stroke", "#5b7397"));
      curveSvg.append("text").attr("x", m.l).attr("y", 14).attr("font-size", 12).attr("font-weight", 650)
        .text(`Starlight on ${planet.name} over one year`);
      // axis titles
      curveSvg.append("text").attr("x", (m.l + w - m.r) / 2).attr("y", h - 8).attr("text-anchor", "middle")
        .attr("fill", "#b8cbe2").text("Day of the orbit (day 0 = farthest from the star)");
      curveSvg.append("text").attr("transform", `translate(16,${(m.t + h - m.b) / 2}) rotate(-90)`)
        .attr("text-anchor", "middle").attr("fill", "#b8cbe2").text("Starlight (% of peak)");
      curveSvg.append("text").attr("x", w - m.r).attr("y", 14).attr("text-anchor", "end").attr("fill", "#ffd27a")
        .text(Number.isFinite(planet.brightDays)
          ? `bright ${planet.brightDays.toFixed(1)} of ${days(planet.period)} days (${d3.format(".1%")(planet.brightDays / planet.period)})`
          : "");
      curveSvg.append("line").attr("class", "curve-cursor").attr("y1", m.t).attr("y2", h - m.b)
        .attr("stroke", "#fff").attr("stroke-width", 1.2);
      curveSvg.append("circle").attr("class", "curve-dot").attr("r", 4).attr("fill", planet.color)
        .attr("stroke", "#fff");
    }
    const area = d3.area().x(d => curveX(d[0])).y0(curveY(0)).y1(d => curveY(d[1]));
    const played = progress === null ? [] : curveSvg.select(".curve-played").datum().filter(d => d[0] <= progress);
    curveSvg.select(".curve-played").attr("d", played.length ? area(played) : null);
    const show = progress !== null;
    curveSvg.select(".curve-cursor").attr("display", show ? null : "none")
      .attr("x1", curveX(progress ?? 0)).attr("x2", curveX(progress ?? 0));
    curveSvg.select(".curve-dot").attr("display", show ? null : "none")
      .attr("cx", curveX(progress ?? 0)).attr("cy", curveY(show ? share(progress) : 0));
  }

  function drawDots() {
    let current;
    const placed = planets.map(d => {
      const angle = currentAngle(d);
      const xy = toScreen(lift(d, d.position(angle)));
      if (d.name === selected) current = {d, angle, xy};
      return {name: d.name, xy};
    });
    const byName = new Map(placed.map(p => [p.name, p.xy]));
    dots.attr("transform", d => {
      const [x, y, , k] = byName.get(d.name);
      return `translate(${x},${y}) scale(${k})`;
    }).sort((a, b) => byName.get(a.name)[2] - byName.get(b.name)[2]);
    if (!current) {
      planetLabel.text("");
      live.text("");
      return;
    }
    const {d, angle, xy: [x, y]} = current;
    const onRight = x > width - 145;
    planetLabel.attr("x", x + (onRight ? -14 : 14)).attr("y", Math.max(60, y - 12))
      .attr("text-anchor", onRight ? "end" : "start").attr("fill", d.color).text(d.name);
    const r = orbitRadius(d.a, d.e, angle);
    const elapsed = progress === null ? "" : ` · Day ${days(d.period * progress)} of ${days(d.period)}`;
    live.text(`Distance from star: ${distance(r)} AU${elapsed}`);
  }

  function drawScene() {
    const normalized = mode === "Normalized shapes";
    planets = displayOrbits(availablePlanets, normalized);
    const flat = planets.flatMap(d => d.points);
    midX = flat.length ? (d3.min(flat, d => d[0]) + d3.max(flat, d => d[0])) / 2 : 0;
    radius = d3.max(flat, ([x, y]) => Math.hypot(x - midX, y)) || 1;
    layerZ = new Map(planets.map((d, i) => [d.name, stacked ? (i - (planets.length - 1) / 2) * -.34 * radius : 0]));
    height = Math.max(300, Math.min(480, Math.round(width * .68)));
    unit = Math.min((width - 42) / 2, (height - 70) / 1.7);
    stage.style("max-width", `${width}px`);
    svg.attr("viewBox", [0, 0, width, height]);
    stars.attr("cx", d => d[0] * width).attr("cy", d => d[1] * height);
    note.text(`${mode}${stacked ? ", stacked by planet" : ""}. Each planet has its own host star; the orbits are aligned at the star for comparison. Rings mark ${normalized ? "multiples of a" : "distance in AU"}. The star glows brighter as the selected planet gets closer.`);

    // Ground rings
    const maxR = d3.max(planets, d => (normalized ? 1 : d.a) * (1 + d.e)) || 1;
    const ringValues = normalized ? [.5, 1, 1.5, 2] : d3.range(1, Math.ceil(maxR) + 1);
    rings = ringValues.map(r => ({r, points: orbitPoints(r, 0)}));
    const spokes = d3.range(12).map(i => {
      const a = i * Math.PI / 6;
      return {r: null, points: [[0, 0], [Math.cos(a) * ringValues.at(-1), Math.sin(a) * ringValues.at(-1)]]};
    });
    gridLayer.selectAll("path").data([...rings, ...spokes]).join("path")
      .attr("stroke", "#8fb0d6")
      .attr("stroke-opacity", g => g.r === 1 ? .5 : g.r ? .2 : .08)
      .attr("stroke-dasharray", g => g.r === 1 ? "4 5" : null);
    gridLayer.selectAll("text").data(rings).join("text")
      .attr("fill", "#7f9bbd").attr("font-size", 10).attr("stroke", "none")
      .text(g => normalized ? `${g.r}a` : `${g.r} AU`);

    layerStars.selectAll("circle").data(stacked ? planets : [], d => d.name)
      .join("circle").attr("r", 4).attr("fill", "#ffc378").attr("opacity", .6);

    chunks = planets.flatMap(planet => {
      const step = Math.ceil(planet.points.length / chunkCount);
      return d3.range(0, planet.points.length - 1, step).map(i => ({
        planet,
        points: planet.points.slice(i, i + step + 1).map(p => lift(planet, p))
      }));
    });
    for (const layer of [backLayer, frontLayer]) {
      layer.selectAll("path").data(chunks).join("path").attr("stroke", c => c.planet.color);
    }

    dots = dotLayer.selectAll("g").data(planets, d => d.name).join(enter => {
      const marker = enter.append("g").attr("class", "orbit-marker").attr("role", "button").attr("tabindex", 0);
      marker.append("circle").attr("r", 13).attr("fill", "transparent");
      marker.append("circle").attr("class", "orbit-halo").attr("r", 10.8).attr("fill", "none");
      marker.append("circle").attr("class", "orbit-dot").attr("r", 6.8);
      marker.append("circle").attr("r", 6.8).attr("fill", "url(#q6-planet-shade)");
      marker.append("title");
      return marker;
    }).attr("aria-label", d => `Select ${d.name}`).attr("data-planet", d => d.name)
      .on("click", (event, d) => {
        event.stopPropagation();
        selectPlanet(d.name);
      })
      .on("keydown", (event, d) => {
        if (event.key === "Enter" || event.key === " ") {
          event.preventDefault();
          selectPlanet(d.name);
        }
      });
    dots.select("title").text(d => d.name);
    dots.select(".orbit-dot").attr("fill", d => d.color);
    dots.select(".orbit-halo").attr("stroke", d => d.color);
    choices.selectAll("button").data(planets, d => d.name).join("button")
      .attr("type", "button").attr("data-planet", d => d.name)
      .style("--planet-color", d => d.color).text(d => d.name)
      .on("click", (_, d) => selectPlanet(d.name));
    showSelection();

    view.render(project => {
      project3 = project;
      drawFrame();
    });
  }

  return {
    update(nextMode, nextWidth) {
      const chartWidth = Math.min(Math.floor(nextWidth), 720);
      if (mode !== nextMode || width !== chartWidth) {
        mode = nextMode;
        width = chartWidth;
        drawScene();
      }
      return panel.node();
    }
  };
}
