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

## Problem context

We usually think of a year as something steady, like Earth's 365 days of fairly even sunlight. Unlike Earth, some exoplanets follow highly elongated orbits or complete revolutions in remarkably short periods. This project explores how orbital dynamics, stellar irradiation and planetary characteristics contribute to the diversity of planetary years, identifying worlds with the most extraordinary conditions.

## Background and motivation

Data about exoplanets reveal information about worlds that are completely outside our own solar system. Their exploration helps scientists identify new planetary environments, search for habitability, and also strengthen our understanding of the Milky Way. By analysing these planets through visualizations, scientists and astronomers can detect patterns and anomalies which can provide useful information that can be used to aid exploratory missions to deep space.

Exoplanets are planets beyond our Solar System. Their orbital characteristics and host-star properties influence their orbital motion and incoming stellar energy. NASA's Exoplanet Archive provides measurements for thousands of confirmed exoplanets, enabling comparative exploration.

## Dataset

We use the NASA Exoplanet Archive's [Planetary Systems Composite Parameters (PSCompPars)](https://exoplanetarchive.ipac.caltech.edu/cgi-bin/TblView/nph-tblView?app=ExoTbls&config=PSCompPars) table. The archive is funded by NASA and it is compiled and maintained by NASA Exoplanet Science Institute (NExScI) at Caltech. The data is obtained from accepted, and peer-reviewed literature and further supported by NASA mission deliveries. The data is vetted by a team of astronomers before being accepted into the archive. It includes parameters such as stellar data for the host, exoplanet data and also data of its discovery and properties ([column descriptions](https://exoplanetarchive.ipac.caltech.edu/docs/API_PS_columns.html)).

## Explore the questions

The project investigates six questions. Select a question to explore it.

<div class="grid grid-cols-3">
  <a class="card" href="./intro-q1"><h2>Q1. Planetary year lengths</h2>How different can planetary years be?</a>
  <a class="card" href="./intro-q2"><h2>Q2. Irradiation contrast</h2>Which planets experience the most dramatic irradiation changes during a single planetary year?</a>
  <a class="card" href="./intro-q3"><h2>Q3. Eccentricity & starlight</h2>How does eccentricity affect the starlight a planet receives?</a>
  <a class="card" href="./intro-q4"><h2>Q4. Bursts or prolonged exposure</h2>Are extreme years brief bursts of intense irradiation or prolonged exposure?</a>
  <a class="card" href="./intro-q5"><h2>Q5. Planetary & stellar characteristics</h2>How do planetary, orbital, and stellar characteristics relate to these extremes?</a>
  <a class="card" href="./intro-q6"><h2>Q6. The five wildest years</h2>Which five exoplanets have the wildest years, and what makes each extraordinary?</a>
</div>

## Key takeaways

Read the main findings from all six visualizations [here](./takeaways).

<p><a href="./ai-disclosure">AI disclosure</a>: how AI tools were used in each visualization.</p>
