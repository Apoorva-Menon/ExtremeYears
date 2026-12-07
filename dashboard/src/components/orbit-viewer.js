import * as d3 from "npm:d3";

const startYaw = -.35;
const startTilt = .55;
const camera = 3.2; // camera distance in scene radii (perspective strength)
const idleDelay = 3500;
const keys = {
  ArrowLeft: [-.12, 0],
  ArrowRight: [.12, 0],
  ArrowUp: [0, .08],
  ArrowDown: [0, -.08]
};

export function createOrbitViewer(width, height) {
  const svg = d3.create("svg")
    .attr("class", "orbit-viewer")
    .attr("viewBox", [0, 0, width, height])
    .attr("role", "group").attr("tabindex", 0)
    .attr("aria-label", "Interactive 3D orbit map. Click a planet to select it. Drag or use the arrow keys to rotate, pinch or press + and - to zoom. Press R to reset the view.")
    .attr("font-family", "sans-serif").attr("font-size", 13)
    .attr("fill", "currentColor")
    .style("display", "block").style("width", "100%")
    .style("max-width", `${width}px`).style("height", "auto")
    .style("cursor", "grab").style("touch-action", "pan-y");

  let yaw = startYaw;
  let tilt = startTilt;
  let zoom = 1;
  let draw;
  let lastInput = -Infinity;
  let spinning = true;

  // Returns [screenX, screenY, towardViewer, perspectiveScale] in scene units.
  function update() {
    if (!draw) return;
    const cosYaw = Math.cos(yaw), sinYaw = Math.sin(yaw);
    const cosTilt = Math.cos(tilt), sinTilt = Math.sin(tilt);
    draw((x, y, z) => {
      const across = x * cosYaw - y * sinYaw;
      const depth = x * sinYaw + y * cosYaw;
      const up = depth * sinTilt + z * cosTilt;
      const toward = z * sinTilt - depth * cosTilt;
      const k = zoom * camera / (camera - toward);
      return [across * k, up * k, toward, k];
    });
  }

  function touch() {
    lastInput = performance.now();
  }

  function rotate(dx, dy) {
    touch();
    yaw = (yaw + dx) % (2 * Math.PI);
    tilt = Math.max(.12, Math.min(1.45, tilt + dy));
    update();
  }

  function zoomBy(factor) {
    touch();
    zoom = Math.max(.6, Math.min(3, zoom * factor));
    update();
  }

  const spin = d3.timer(() => {
    if (spinning && performance.now() - lastInput > idleDelay) {
      yaw = (yaw + .0016) % (2 * Math.PI);
      update();
    }
  });

  svg.call(d3.drag().clickDistance(4)
    .filter(event => !event.button && !event.ctrlKey && !event.target.closest(".orbit-marker"))
    .on("start", () => svg.style("cursor", "grabbing"))
    .on("drag", event => rotate(event.dx * .01, -event.dy * .008))
    .on("end", () => svg.style("cursor", "grab")));

  // Pinch on trackpads (ctrl+wheel) zooms; plain wheel keeps scrolling the page.
  svg.on("wheel", event => {
    if (!event.ctrlKey && !event.metaKey) return;
    event.preventDefault();
    zoomBy(Math.exp(-event.deltaY * .01));
  }, {passive: false});

  svg.on("keydown", event => {
    if (keys[event.key]) {
      event.preventDefault();
      rotate(...keys[event.key]);
    } else if (event.key === "+" || event.key === "=") {
      zoomBy(1.15);
    } else if (event.key === "-" || event.key === "_") {
      zoomBy(1 / 1.15);
    } else if (event.key.toLowerCase() === "r") {
      yaw = startYaw;
      tilt = startTilt;
      zoom = 1;
      touch();
      update();
    }
  });

  return {
    svg,
    render(scene) {
      draw = scene;
      update();
    },
    redraw: update,
    setSpin(on) {
      spinning = on;
    },
    destroy() {
      spin.stop();
    }
  };
}
