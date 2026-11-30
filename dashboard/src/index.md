---
title: Overview
toc: false
---

# Extreme Years
Exploring the diversity of planetary year lengths and stellar irradiation among confirmed exoplanets.

```js
const planets = FileAttachment("data/planets_story.csv").csv({typed: true});
```

<!-- <div class="grid grid-cols-3">
  <div class="card"><h2>Confirmed planets analysed</h2><span class="big">${planets.length.toLocaleString("en-US")}</span></div>
  <div class="card"><h2>Brief bursts</h2><span class="big">${planets.filter(d => d.exposure === "burst").length.toLocaleString("en-US")}</span></div>
  <div class="card"><h2>Measured eccentricity</h2><span class="big">${planets.filter(d => d.e_quality === "measured").length.toLocaleString("en-US")}</span></div>
</div> -->

<div class="grid grid-cols-4">
  <a class="card" href="./intro-q1"><h2>Planetary year lengths</h2>How different can planetary years be?</a>
  <a class="card" href="./intro-q2"><h2>Irradiation contrast</h2>Which planets experience the greatest change in irradiation over their orbits?</a>
  <a class="card" href="./intro-q3"><h2>Eccentricity & starlight</h2>How does eccentricity affect the starlight a planet receives?</a>
  <a class="card" href="./intro-q4"><h2>Bursts or prolonged exposure</h2>Are extreme years brief bursts of intense irradiation or prolonged exposure?</a>
  <a class="card" href="./intro-q5"><h2>Planetary & stellar characteristics</h2>Which characteristics relate to irradiation extremes?</a>
  <a class="card" href="./intro-q6"><h2>The five wildest years</h2>Which five planets have the highest irradiation contrast?</a>
</div>
