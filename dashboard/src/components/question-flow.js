import * as d3 from "npm:d3";

const questions = [
  ["Planetary year lengths", "How different can planetary years be?"],
  ["Irradiation contrast", "Which planets experience the most dramatic irradiation changes during a single planetary year?"],
  ["Eccentricity & starlight", "How does eccentricity affect the starlight a planet receives?"],
  ["Bursts or prolonged exposure", "Are extreme years brief bursts of intense irradiation or prolonged exposure?"],
  ["Planetary & stellar characteristics", "How do planetary, orbital, and stellar characteristics relate to these extremes?"],
  ["The five wildest years", "Which five exoplanets have the wildest years, and what makes each extraordinary?"]
];

function arrow(link, direction) {
  link.append("svg").attr("viewBox", "0 0 24 24").attr("width", 24).attr("height", 24)
    .attr("aria-hidden", "true")
    .append("path").attr("d", "M3 11 H14 V5 L22 12 L14 19 V13 H3 Z")
    .attr("fill", "currentColor")
    .attr("transform", direction === "left" ? "translate(24 0) scale(-1 1)" : null);
}

export function questionNavigation(number, intro = false) {
  const nav = d3.create("nav").attr("class", "question-navigation").attr("aria-label", "Question navigation");
  const previous = intro ? number - 1 : number;
  const next = number + 1;
  const items = [
    {
      direction: "left",
      href: intro ? previous ? `./q${previous}` : "./" : `./intro-q${number}`,
      title: intro ? previous ? questions[previous - 1][0] : "Overview" : "Question introduction"
    },
    {
      direction: "right",
      href: intro ? `./q${number}` : next <= questions.length ? `./intro-q${next}` : "./",
      title: intro ? "Explore the data" : next <= questions.length ? questions[next - 1][0] : "Overview"
    }
  ];
  for (const {direction, href, title} of items) {
    const link = nav.append("a").attr("href", href).attr("class", `question-edge question-edge-${direction}`);
    arrow(link, direction);
    link.append("span").text(title);
  }
  return nav.node();
}

export function questionIntroduction(number) {
  const [title, question] = questions[number - 1];
  const intro = d3.create("section").attr("class", "question-intro");
  const svg = intro.append("svg").attr("viewBox", "0 0 280 136").attr("width", 280)
    .attr("height", 136).attr("aria-hidden", "true");
  const orbit = svg.append("g").attr("transform", "rotate(-12 140 68)");
  orbit.append("ellipse").attr("cx", 140).attr("cy", 68).attr("rx", 110).attr("ry", 40)
    .attr("fill", "none").attr("stroke", "currentColor").attr("stroke-opacity", 0.35);
  orbit.append("circle").attr("cx", 202).attr("cy", 68).attr("r", 20).attr("fill", "#eea559").attr("opacity", 0.2);
  orbit.append("circle").attr("cx", 202).attr("cy", 68).attr("r", 10).attr("fill", "#eea559");
  const planet = orbit.append("circle").attr("r", 8).attr("fill", "steelblue")
    .attr("stroke", "#b8deee").attr("stroke-width", 1);

  function position(t) {
    const angle = Math.PI + t * 2 * Math.PI;
    planet.attr("cx", 140 + 110 * Math.cos(angle)).attr("cy", 68 + 40 * Math.sin(angle));
  }
  position(0);
  if (!window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
    planet.transition().duration(2400).ease(d3.easeSinInOut).tween("orbit", () => position);
  }
  intro.append("p").attr("class", "question-intro-title").text(title);
  intro.append("h1").text(question);
  const explore = intro.append("a").attr("class", "question-explore").attr("href", `./q${number}`);
  explore.append("span").text("Explore the data");
  arrow(explore, "right");
  intro.append(() => questionNavigation(number, true));
  return intro.node();
}

export function chartNote(...paragraphs) {
  const note = d3.create("details").attr("class", "chart-note");
  note.append("summary").text("About this chart");
  note.selectAll("p").data(paragraphs).join("p").text(d => d);
  return note.node();
}

// Same text as chartNote, but always visible as paragraphs inside a box.
export function chartBox(...paragraphs) {
  const box = d3.create("div").attr("class", "chart-box");
  // each paragraph is either plain text or a ready-made element (e.g. html`<p>…</p>`)
  for (const paragraph of paragraphs) {
    if (typeof paragraph === "string") box.append("p").text(paragraph);
    else box.append(() => paragraph);
  }
  return box.node();
}

export function chartPair(charts) {
  const pair = d3.create("div").attr("class", "chart-pair");
  for (const {title, node, id} of charts) {
    const section = pair.append("section");
    if (title) section.append("h3").attr("id", id ?? null).text(title);
    if (!node.hasAttribute("viewBox") && node.hasAttribute("width") && node.hasAttribute("height")) {
      node.setAttribute("viewBox", `0 0 ${node.getAttribute("width")} ${node.getAttribute("height")}`);
    }
    section.append(() => node);
  }
  return pair.node();
}

export function compactChart(node) {
  const chart = d3.create("div").attr("class", "compact-chart");
  chart.append(() => node);
  return chart.node();
}
