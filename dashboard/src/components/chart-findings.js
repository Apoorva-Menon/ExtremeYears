import * as d3 from "npm:d3";

function wrap(text, width, measure) {
  const lines = [];
  let line = "";
  for (const word of text.split(" ")) {
    const next = line ? `${line} ${word}` : word;
    if (line && measure.measureText(next).width > width) {
      lines.push(line);
      line = word;
    } else {
      line = next;
    }
  }
  return [...lines, line];
}

function drawLines(parent, lines, x, y, size, leading) {
  parent.append("text")
    .attr("font-size", size)
    .selectAll("tspan")
    .data(lines)
    .join("tspan")
    .attr("x", x)
    .attr("y", (_, i) => y + i * leading)
    .text(d => d);
}

export function drawFindings(cards, notes, availableWidth) {
  const width = Math.max(280, availableWidth);
  const inset = 20;
  const gap = 12;
  const columns = Math.min(cards.length, Math.max(1, Math.floor((width - 2 * inset + gap) / 240)));
  const cardWidth = (width - 2 * inset - gap * (columns - 1)) / columns;
  const measure = new OffscreenCanvas(1, 1).getContext("2d");
  measure.font = "14px Arial";
  const details = cards.map(card => wrap(card.detail, cardWidth - 32, measure));
  const cardHeight = 106 + (d3.max(details, lines => lines.length) - 1) * 20;
  const cardsY = 59;
  const separatorY = cardsY + Math.ceil(cards.length / columns) * (cardHeight + gap) - gap + 18;
  const footnotes = notes.map(note => wrap(note, width - 2 * inset, measure));
  const height = separatorY + 20 + d3.sum(footnotes, lines => lines.length * 20 + 6);

  const svg = d3.create("svg")
    .attr("width", "100%")
    .attr("viewBox", [0, 0, width, height])
    .attr("role", "group")
    .attr("aria-label", "Key findings")
    .attr("font-family", "Arial, sans-serif")
    .attr("fill", "currentColor");

  svg.append("rect")
    .attr("x", 0.5).attr("y", 0.5)
    .attr("width", width - 1).attr("height", height - 1)
    .attr("rx", 10).attr("fill-opacity", 0.035)
    .attr("stroke", "currentColor").attr("stroke-opacity", 0.18);

  svg.append("text")
    .attr("x", inset).attr("y", 35)
    .attr("font-size", 21).attr("font-weight", 700)
    .text("Key findings");

  const card = svg.selectAll("g")
    .data(cards)
    .join("g")
    .attr("transform", (_, i) =>
      `translate(${inset + (i % columns) * (cardWidth + gap)},${cardsY + Math.floor(i / columns) * (cardHeight + gap)})`
    );

  card.append("rect")
    .attr("width", cardWidth).attr("height", cardHeight)
    .attr("rx", 6).attr("fill-opacity", 0.06);
  card.append("line")
    .attr("x1", 16).attr("x2", 39).attr("y1", 1.5).attr("y2", 1.5)
    .attr("stroke", "#d97732").attr("stroke-width", 3).attr("stroke-linecap", "round");
  card.append("text")
    .attr("x", 16).attr("y", 27)
    .attr("font-size", 14).attr("font-weight", 600)
    .text(d => d.label);
  card.append("text")
    .attr("x", 16).attr("y", 62)
    .attr("font-size", 29).attr("font-weight", 700)
    .text(d => d.figure);
  card.each(function (_, i) {
    drawLines(d3.select(this), details[i], 16, 86, 14, 20);
  });

  svg.append("line")
    .attr("x1", inset).attr("x2", width - inset)
    .attr("y1", separatorY).attr("y2", separatorY)
    .attr("stroke", "currentColor").attr("stroke-opacity", 0.18);
  let y = separatorY + 23;
  for (const lines of footnotes) {
    drawLines(svg, lines, inset, y, 14, 20);
    y += lines.length * 20 + 6;
  }

  return svg.node();
}
