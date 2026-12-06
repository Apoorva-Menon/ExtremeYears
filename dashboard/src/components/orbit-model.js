import {orbitPoint, orbitPoints} from "./q6.js";

export function exoplanetOrbits(ranked) {
  const colors = ["#78cbff", "#ffc37f", "#87e5c0", "#bea6ff", "#fa95b7"];
  const phases = [1.05, 3.7, 4.7, 2.65, 4.95];
  return ranked.map((d, i) => ({
    name: d.pl_name, a: d.pl_orbsmax, e: d.pl_orbeccen,
    period: d.pl_orbper, brightDays: d.days_bright,
    color: colors[i], phase: phases[i]
  }));
}

export function displayOrbits(planets, normalized) {
  const inPlane = ([x, y]) => [x, y, 0];
  return planets.map(planet => {
    const a = normalized ? 1 : planet.a;
    return {
      ...planet,
      points: orbitPoints(a, planet.e).map(inPlane),
      position: angle => inPlane(orbitPoint(a, planet.e, angle))
    };
  });
}

export function orbitRadius(a, e, angle) {
  return a * (1 - e * Math.cos(angle));
}

export function orbitAngle(fraction, e) {
  const mean = fraction * 2 * Math.PI;
  let low = 0;
  let high = 2 * Math.PI;
  // Kepler's equation is increasing over a full orbit for 0 <= e < 1.
  for (let i = 0; i < 32; i++) {
    const mid = (low + high) / 2;
    if (mid - e * Math.sin(mid) < mean) low = mid;
    else high = mid;
  }
  return (low + high) / 2;
}
