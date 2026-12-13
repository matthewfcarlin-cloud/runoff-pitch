// A spray-painted map of central LA for the guerrilla beat: the coast, the LA River and one pin
// per frame stop. Coordinates are real (lat/lon), squeezed into a 1000-wide box.
import { FRAME_STOPS } from "./beats.js";

const WEST = -118.52;
const EAST = -118.17;
const NORTH = 34.16;
const SOUTH = 33.95;
const VIEW_W = 1000;
const VIEW_H = Math.round(VIEW_W * ((NORTH - SOUTH) / ((EAST - WEST) * Math.cos((34 * Math.PI) / 180))));

const project = ([lon, lat]) => [
  Math.round(((lon - WEST) / (EAST - WEST)) * VIEW_W),
  Math.round(((NORTH - lat) / (NORTH - SOUTH)) * VIEW_H),
];

const COAST = [[-118.56, 34.035], [-118.53, 34.04], [-118.5, 34.01], [-118.47, 33.985], [-118.45, 33.96],
  [-118.43, 33.92], [-118.42, 33.89]];
const RIVER = [[-118.56, 34.19], [-118.45, 34.17], [-118.39, 34.14], [-118.3, 34.155], [-118.275, 34.15],
  [-118.265, 34.12], [-118.245, 34.1], [-118.228, 34.05], [-118.225, 34.0], [-118.19, 33.95], [-118.18, 33.89]];

// Freeways, simplified: 10, 110, 101, 5 and 405.
const FREEWAYS = [
  [[-118.49, 34.015], [-118.42, 34.03], [-118.37, 34.035], [-118.3, 34.035], [-118.27, 34.03], [-118.22, 34.045], [-118.16, 34.06]],
  [[-118.26, 34.06], [-118.275, 34.0], [-118.28, 33.94]],
  [[-118.24, 34.08], [-118.21, 34.11], [-118.19, 34.14]],
  [[-118.24, 34.055], [-118.3, 34.09], [-118.34, 34.11], [-118.36, 34.14], [-118.39, 34.17]],
  [[-118.16, 34.03], [-118.21, 34.06], [-118.23, 34.08], [-118.25, 34.11], [-118.27, 34.17]],
  [[-118.47, 34.17], [-118.45, 34.07], [-118.43, 34.03], [-118.4, 33.98], [-118.38, 33.94]],
];

// From the coast to the east side: the campaign has to work in all of them.
const PLACES = [
  ["Santa Monica", -118.5, 34.03], ["Bel Air", -118.455, 34.1], ["Hollywood", -118.345, 34.095],
  ["Silver Lake", -118.3, 34.105], ["Downtown", -118.262, 34.045], ["Boyle Heights", -118.21, 34.025],
  ["South LA", -118.3, 33.975], ["Westlake", -118.29, 34.068],
];

const path = (points) => points.map(project).map(([x, y], i) => `${i ? "L" : "M"}${x} ${y}`).join(" ");

export const STOPS = FRAME_STOPS.map((stop, i) => {
  const [x, y] = project([stop.lon, stop.lat]);
  return { ...stop, n: i + 1, x: (x / VIEW_W) * 100, y: (y / VIEW_H) * 100 };
});

export function mapSvg() {
  // Coast, then down and back along the left edge: everything west of the shore is sea.
  const [, coastTop] = project(COAST[0]);
  const ocean = `${path(COAST)} L0 ${VIEW_H} L0 ${coastTop} Z`;
  const places = PLACES.map(([name, lon, lat]) => {
    const [x, y] = project([lon, lat]);
    return `<text class="place" x="${x}" y="${y}">${name}</text>`;
  }).join("");
  return `
    <svg class="la-map" viewBox="0 0 ${VIEW_W} ${VIEW_H}" preserveAspectRatio="xMidYMid meet" aria-hidden="true">
      <path class="ocean" d="${ocean}"/>
      ${FREEWAYS.map((f) => `<path class="fwy" d="${path(f)}"/>`).join("")}
      <path class="coast" d="${path(COAST)}"/>
      <path class="river" d="${path(RIVER)}"/>
      ${places}
      <text class="map-label teal" x="${project([-118.44, 34.138])[0]}" y="${project([-118.44, 34.138])[1]}">LA River</text>
      <text class="map-label" x="20" y="${VIEW_H * 0.93}">Pacific</text>
    </svg>`;
}

export const MAP_ASPECT = VIEW_W / VIEW_H;
