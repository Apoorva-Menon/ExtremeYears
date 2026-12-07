# Key findings: Q5, Q6 and the 3D orbit explorer

Data: 5,018 planets from the NASA Exoplanet Archive (PSCompPars). Irradiation ratio R = [(1 + e) / (1 − e)]², the starlight at the closest point divided by the starlight at the farthest point.

## Q5. How do planet and star traits relate to the extremes? (box plots)

| Characteristic | Group | Planets (n) | Median R | R ≥ 10 | Recorded e = 0 |
|---|---|---|---|---|---|
| Planet radius (Earth radii) | 0–1.6 | 1,002 | 1.00× | 0.0% | 86% |
| | 1.6–4 | 2,152 | 1.00× | 0.6% | 80% |
| | 4–10 | 465 | 1.09× | 1.3% | 46% |
| | 10–30 | 1,365 | 1.45× | 9.5% | 24% |
| Planet mass (Earth masses) | 0–10 | 431 | 1.01× | 0.5% | 48% |
| | 10–100 | 394 | 1.02× | 1.0% | 49% |
| | 100–1k | 594 | 1.01× | 3.0% | 49% |
| | 1k–1M | 324 | 2.35× | 17.3% | 9% |
| Host-star mass (solar masses) | 0–0.6 | 470 | 1.03× | 1.3% | 47% |
| | 0.6–0.9 | 1,470 | 1.00× | 1.9% | 70% |
| | 0.9–1.2 | 2,286 | 1.00× | 3.0% | 69% |
| | 1.2–100 | 792 | 1.17× | 5.9% | 39% |
| Host-star luminosity (Sun = 1) | 0–0.1 | 491 | 1.07× | 1.2% | 44% |
| | 0.1–1 | 2,118 | 1.00× | 2.3% | 72% |
| | 1–10 | 2,181 | 1.00× | 3.8% | 64% |
| | 10–1M | 228 | 1.63× | 6.1% | 7% |

- The largest radius group has a median R of 1.45×, and the heaviest mass group has a median of 2.35×. The two radius groups up to 4 Earth radii both have a median of 1×.
- The most massive and most luminous host-star groups have median ratios of 1.17× and 1.63×, respectively.
- The two radius groups up to 4 Earth radii have 86% and 80% of eccentricities recorded as zero, putting both medians at 1×.
- These are associations in the archive sample. Missing measurements and discovery selection affect the comparisons.

## Q5.1 Which radius and period groups have more high-contrast planets? (heatmaps, R ≥ 10)

| Group | Planets meeting R ≥ 10 | Share |
|---|---|---|
| 10–30 Earth radii, all periods | 129 of 1,365 | 9.5% |
| 1.6–4 Earth radii, all periods | 13 of 2,152 | 0.6% |
| 10–30 Earth radii, period up to 10 days | 1 of 528 | 0.2% |
| 10–30 Earth radii, period above 10 through 100 days | 21 of 147 | 14.3% |
| 10–30 Earth radii, period above 100 through 1,000 days | 42 of 363 | 11.6% |
| 10–30 Earth radii, period above 1,000 through 10 million days | 65 of 327 | 19.9% |

- In the 10–30 Earth-radii group, 58% of planets with periods up to 10 days have eccentricity recorded as zero. The share is 2% in the 1,000–10 million day group. A recorded zero gives R = 1 in our model, and the catalog value alone leaves the fitting method uncertain.

## Q6. The five wildest years (ranking chart)

| Rank | Planet | Eccentricity e | Central R | R at error bounds | Stars in system |
|---|---|---|---|---|---|
| 1 (tie) | HD 20782 b | 0.950 ± 0.001 | 1,521× | 1,460–1,585× | 2 |
| 1 (tie) | HD 28254 b | 0.95 +0.03 / −0.04 | 1,521× | 450–9,801× | 2 |
| 3 | HIP 66074 b | 0.948 ± 0.004 | 1,403× | 1,205–1,654× | 1 |
| 4 | TIC 241249530 b | 0.9412 ± 0.0009 | 1,090× | 1,056–1,125× | 2 |
| 5 | HD 80606 b | 0.93183 ± 0.00014 | 803× | 800–806× | 2 |

- HD 20782 b and HD 28254 b tie at 1,521× on the central estimate. Their uncertainty bars overlap, and HD 28254 b has the wider range.
- HD 80606 b has the narrowest R range of the five.
- HIP 66074 b is the only one in a single-star system.

## Q6.1 Orbit sizes and bright days (orbit cards)

| Planet | Period (days) | Closest → farthest (AU) | Bright days per orbit | Share of year bright |
|---|---|---|---|---|
| HD 20782 b | 597.1 | 0.068 → 2.66 | 2.26 | 0.38% |
| HD 28254 b | 1,333.0 | 0.123 → 4.78 | 5.05 | 0.38% |
| HIP 66074 b | 310.9 | 0.042 → 1.56 | 1.25 | 0.40% |
| TIC 241249530 b | 165.8 | 0.038 → 1.24 | 0.81 | 0.49% |
| HD 80606 b | 111.4 | 0.031 → 0.89 | 0.68 | 0.61% |

Bright days are the days per orbit with at least half of peak starlight.

- Farthest distances from the host star range from 0.89 to 4.78 AU.
- All five planets spend 0.38–0.61% of an orbit above half of their own peak starlight. Bright days per orbit range from 0.68 to 5.05.

## Q6.2 3D orbit explorer (adds no new data)

| What you see | Finding it shows |
|---|---|
| Kepler-timed motion with a trail | The planet crawls through the dim far side and whips past the star at closest approach |
| Star flare and meter | Starlight climbs to the peak R (for example, 1,521× for HD 20782 b) only near the closest point |
| "Starlight on <planet> over one year" strip | A narrow spike above the half-peak line, for example 2.3 of 597.1 days (0.4%) |
| Play all five / Stack in 3D | All five share the same pattern despite different orbit sizes and periods |

## Key takeaways for the final write-up

Irradiation ratio R compares starlight at closest approach with starlight at the farthest point.

| Visualization | Key finding |
| --- | --- |
| Q5 box plots | The largest radius group has a median irradiation ratio of 1.45×, and the heaviest mass group has a median of 2.35×. The two radius groups up to 4 Earth radii both have a median of 1×. |
| Q5 heatmaps | At **R ≥ 10**, 9.5% of planets at 10–30 Earth radii meet the cutoff across periods, compared with 0.6% at 1.6–4 Earth radii. Within the largest radius group, the share reaches 19.9% for periods above 1,000 days. |
| Q6 ranking | **HD 20782 b and HD 28254 b tie at 1,521×** on the central estimate. Their uncertainty bars overlap, and HD 28254 b has the wider range. |
| Q6 orbit explorer and cards | All five planets spend **0.38–0.61% of an orbit** above half of their own peak starlight. Bright days per orbit range from 0.68 to 5.05. |

These findings describe the 5,018 eligible planets in the archive.

## AI disclosure for Q5 and Q6

**Q5.** AI (Codex, GPT-6) assisted with box-plot whiskers and heatmap percentages linked to the slider. For the final draft, it checked the counts and percentages against the processed data and drafted the findings boxes and takeaways. The groups and data came from the team’s Q5 analysis.

**Q6.** AI (Codex, GPT-6) assisted with uncertainty bars, shared-scale orbit drawings, and explanation drafts. It helped build the 3D explorer by writing the initial viewer and orbit inset code. For the final draft, it checked the uncertainty ranges and bright-day values against the processed data and drafted the updated findings. The team defined the five-planet comparison and the ranking by central R.
