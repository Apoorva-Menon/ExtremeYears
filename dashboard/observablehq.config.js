export default {
  title: "Extreme Years",
  root: "src",
  head: `<style>
#observablehq-main > h1 + h2 {
  margin-top: 0.75rem;
}

#observablehq-main > h2 + h3 {
  margin-top: 1rem;
}
</style>`,
  pages: [
    {name: "Planetary year lengths", path: "/q1"},
    {name: "Irradiation contrast", path: "/q2"},
    {name: "Eccentricity & starlight", path: "/q3"},
    {name: "Bursts or prolonged exposure", path: "/q4"},
    {name: "Planetary & stellar characteristics", path: "/q5"},
    {name: "The five wildest years", path: "/q6"}
  ],
  footer: "CS-GY 6313 Information Visualization Project"
};
