// Draws one beat as a DOM layer. Every layout is a small function of the beat's data.
import { MURALS } from "./beats.js";
import { MAP_ASPECT, STOPS, mapSvg } from "./lamap.js";
import { checklist, esc, labelPanel, posterAd, socialAds, testScreen } from "./campaign.js";

// Splits a line into word spans so each word can be sprayed in on its own delay.
const sprayWords = (text, startDelay = 0.05, step = 0.07) =>
  esc(text)
    .split(" ")
    .map((w, i) => `<span class="w" style="--d:${(startDelay + i * step).toFixed(2)}s">${w}</span>`)
    .join(" ");

const headline = (text, cls = "") =>
  `<div class="head ${cls}"><i class="bar"></i><h2>${sprayWords(text)}</h2></div>`;

const chip = (text) => (text ? `<p class="chip">${esc(text)}</p>` : "");

const wall = () => `<div class="bg" style="background-image:url(${MURALS.wall})"></div>`;

const mural = (key, still) =>
  `<div class="bg ${still ? "" : "kb"}" style="background-image:url(${MURALS[key]})"></div>`;

// Drips under a stencil word: fixed spots so the deck looks the same on every run.
const drips = (spots) =>
  `<svg class="drips" viewBox="0 0 100 40" preserveAspectRatio="none" aria-hidden="true">${spots
    .map(([x, h, d], i) =>
      `<rect class="drip" x="${x}" y="0" width="1.1" height="${h}" rx="0.55" style="--d:${d}s;--i:${i}"/>`)
    .join("")}</svg>`;

// The title treatment: the graffiti wordmark, sprayed on left to right.
export const WORDMARK = (cls = "") => `
  <div class="wordmark ${cls}"><img src="assets/brand/wordmark.webp" alt="RUNOFF" draggable="false"></div>`;

// Which of the prompt's required pieces this beat shows, as a stencilled tag.
const deliverable = (name) => (name ? `<p class="deliverable"><b>Prompt</b>${esc(name)}</p>` : "");

const stopCard = (s) => `
  <figure class="stop-card" data-stop="${s.id}">
    <div class="frame-photo" style="background-image:url(${s.img})"></div>
    <figcaption class="placard">
      <b>${esc(s.title)}</b>
      <span>${esc(s.place)}</span>
      <i>Medium: ${esc(s.medium)}</i>
      <em>For ${esc(s.reaches)}</em>
    </figcaption>
  </figure>`;

const LAYOUTS = {
  tag: (b) => `${wall()}
    <div class="center">
      <p class="stencil big">${sprayWords(b.text, 0.05, 0.12)}</p>
      ${drips([[30, 20, 0.6], [52, 28, 0.8], [68, 16, 0.7]])}
    </div>`,

  names: (b) => `${wall()}
    <ul class="names">${b.names
      .map((n, i) => `<li style="--d:${(0.08 + i * 0.16).toFixed(2)}s">${esc(n)}</li>`)
      .join("")}</ul>`,

  wall: (b) => `${wall()}<div class="left">${headline(b.text, "xl")}</div>`,

  mural: (b) => `${mural(b.img, b.still)}
    ${b.text ? `<div class="left">${headline(b.text)}${b.sub ? `<p class="sub">${esc(b.sub)}</p>` : ""}</div>` : ""}
    ${chip(b.tag)}`,

  photo: (b) => `${mural(b.img)}${chip(b.tag)}`,

  stage: (b) => `${b.text ? `<div class="left narrow">${headline(b.text)}</div>` : ""}${b.widget === "label" ? labelPanel() : ""}`,

  wordmark: () => `<div class="left wm">${WORDMARK()}</div>`,

  poster: (b) => `${wall()}${posterAd(b)}`,

  social: () => `${wall()}
    <div class="left narrow social-copy">${headline("Follow one drop.")}<p class="sub">Two ads, one story.</p></div>
    ${socialAds()}`,

  map: (b) => `${wall()}
    <div data-widget="map">
      <div class="map-copy">${headline(b.text)}
        <div class="stop-cards" data-tap>${STOPS.map(stopCard).join("")}</div>
      </div>
      <div class="map-wrap" data-tap style="--aspect:${MAP_ASPECT.toFixed(3)}">
        ${mapSvg()}
        ${STOPS.map((s) => `<button class="pin" data-stop="${s.id}" style="left:${s.x.toFixed(1)}%;top:${s.y.toFixed(1)}%;--i:${s.n}" aria-label="${esc(s.title)}, ${esc(s.place)}">${s.n}</button>`).join("")}
        <p class="map-hint">Tap a pin</p>
      </div>
    </div>`,

  spray: (b) => `${wall()}<div class="center"><p class="stencil huge">${sprayWords(b.text, 0.05, 0.1)}</p></div>`,

  qr: (b) => `${wall()}
    <div class="left narrow">${headline(b.text)}<p class="sub">Every bottle, every poster, in English and Spanish.</p></div>
    ${testScreen()}`,

  checklist: (b) => `${wall()}${checklist(b)}`,

  close: (b) => `${wall()}
    <div class="center col">${WORDMARK("big")}<p class="tagline">${sprayWords(b.text, 0.9, 0.08)}</p></div>
    <p class="foot">Group 4 · Beatrice · Matthew · Jesse · Thomas · Brian</p>`,
};

export function renderBeat(beat) {
  const el = document.createElement("section");
  el.className = `beat k-${beat.kind}`;
  el.dataset.id = beat.id;
  const layout = LAYOUTS[beat.kind];
  el.innerHTML = (layout ? layout(beat) : `${wall()}<div class="left">${headline(beat.text ?? beat.id)}</div>`)
    + deliverable(beat.deliverable);
  return el;
}
