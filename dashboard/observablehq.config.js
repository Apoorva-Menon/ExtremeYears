export default {
  title: "Extreme Years",
  root: "src",
  pager: false,
  head: `<style>
#observablehq-main > h1 + h2 {
  margin-top: 0.75rem;
}

#observablehq-main > h2 + h3 {
  margin-top: 1rem;
}

.question-intro {
  position: relative;
  box-sizing: border-box;
  min-height: calc(100svh - 10rem);
  display: grid;
  justify-items: center;
  align-content: center;
  gap: 0.9rem;
  padding: 5rem 1rem 2rem;
  text-align: center;
}

.question-intro > svg { max-width: 100%; }
.question-intro h1 { margin: 0; font-size: clamp(1.8rem, 4.5vw, 3.25rem); }
.question-intro-title { margin: 0; color: var(--theme-foreground-muted); }

.question-explore {
  display: inline-flex;
  align-items: center;
  gap: 0.7rem;
  margin-top: 0.5rem;
  padding: 0.65rem 1.05rem;
  border-radius: 2rem;
  background: #244c78;
  color: white;
  font: 600 0.95rem var(--sans-serif);
  text-decoration: none;
}

.question-explore:is(:hover, :focus-visible) { background: #315e90; color: white; }

#observablehq-main > .observablehq--block:has(> .question-navigation) {
  margin: 0;
}

.question-edge {
  position: fixed;
  top: 50%;
  z-index: 2;
  display: flex;
  align-items: center;
  min-height: 48px;
  max-width: min(15rem, 44vw);
  padding: 0 0.55rem;
  transform: translateY(-50%);
  background: var(--theme-background-alt);
  color: var(--theme-foreground-muted);
  font: 500 0.8rem var(--sans-serif);
  text-decoration: none;
  box-shadow: 0 0 0 1px var(--theme-foreground-faintest);
}

.question-edge-left {
  left: max(2rem, var(--observablehq-inset-left, 0rem));
  border-radius: 0 2rem 2rem 0;
}

#observablehq-sidebar-toggle:checked ~ #observablehq-center .question-edge-left,
#observablehq-sidebar:focus-within ~ #observablehq-center .question-edge-left {
  left: 272px;
}

@media (min-width: calc(912px + 6rem)) {
  #observablehq-sidebar-toggle:indeterminate ~ #observablehq-center .question-edge-left {
    left: 272px;
  }
}

#observablehq-sidebar {
  --observablehq-sidebar-padding-left: 0rem;
  background: color-mix(in srgb, var(--theme-background-alt) 74%, transparent);
  backdrop-filter: blur(8px);
}

#observablehq-sidebar-backdrop {
  background: rgb(0 0 0 / 8%);
}

#observablehq-sidebar a:hover,
#observablehq-center a:hover {
  text-decoration: none;
}

.question-edge-right {
  right: 0;
  flex-direction: row-reverse;
  border-radius: 2rem 0 0 2rem;
  text-align: right;
}

.question-edge svg { display: block; flex: none; width: 24px; height: 24px; }
.question-edge span { max-width: 0; overflow: hidden; white-space: nowrap; }

.question-edge:is(:hover, :focus-visible) {
  color: var(--theme-foreground);
  gap: 0.45rem;
}

.question-edge:is(:hover, :focus-visible) span {
  max-width: 12rem;
  padding-block: 0.55rem;
  white-space: normal;
}

.question-edge:focus-visible, .question-explore:focus-visible { outline: 2px solid currentColor; outline-offset: 3px; }

.chart-pair {
  display: grid;
  gap: 0.65rem;
  max-width: 950px;
}

.chart-pair svg {
  display: block;
  width: 100%;
  height: clamp(185px, calc((100svh - 12rem) / 2), 315px);
}

.compact-chart svg { display: block; width: 100%; height: auto; }
.compact-chart { max-width: 850px; }
.chart-note { max-width: 640px; margin: 0.5rem 0 1.25rem; }
.chart-note summary { cursor: pointer; color: var(--theme-foreground-muted); }
.chart-note p { margin: 0.35rem 0; }
.chart-box {
  max-width: 640px;
  margin: 0.5rem 0 1.25rem;
  padding: 0.6rem 1rem;
  border: 1px solid var(--theme-foreground-faint);
  border-radius: 6px;
  background: var(--theme-background-alt);
}
.chart-box p { margin: 0.35rem 0; }

@media (prefers-reduced-motion: no-preference) {
  #observablehq-sidebar {
    transition: left 260ms cubic-bezier(0.22, 1, 0.36, 1), visibility 0s 260ms !important;
  }

  #observablehq-sidebar:focus-within,
  #observablehq-sidebar-toggle:checked ~ #observablehq-sidebar,
  #observablehq-sidebar-toggle:indeterminate ~ #observablehq-sidebar {
    transition-delay: 0s !important;
  }

  #observablehq-center { transition: padding-inline 260ms cubic-bezier(0.22, 1, 0.36, 1); }
  .question-explore svg { transition: transform 180ms ease-out; }
  .question-explore:is(:hover, :focus-visible) svg { transform: translateX(4px); }
}
</style>`,
  pages: [
    {name: "Planetary year lengths", path: "/intro-q1"},
    {name: "Irradiation contrast", path: "/intro-q2"},
    {name: "Eccentricity & starlight", path: "/intro-q3"},
    {name: "Bursts or prolonged exposure", path: "/intro-q4"},
    {name: "Planetary & stellar characteristics", path: "/intro-q5"},
    {name: "The five wildest years", path: "/intro-q6"}
  ],
  footer: "CS-GY 6313 Information Visualization Project"
};
