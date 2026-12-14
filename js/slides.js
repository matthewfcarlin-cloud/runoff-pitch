// Draws one beat as a DOM layer. Every layout is a small function of the beat's data.
import { MURALS } from "./beats.js";
import { MAP_ASPECT, STOPS, mapSvg } from "./lamap.js";
import { checklist, esc, labelPanel, linkSheet, posterAd, seriesShelf, scanDemo, socialAds, specSheet } from "./campaign.js";
import { ring, ticks, underline } from "./doodles.js";
import { APPENDIX_LAYOUTS } from "./appendix.js";

// Splits a line into word spans so each word can be sprayed in on its own delay.
const sprayWords = (text, startDelay = 0.05, step = 0.07) =>
  esc(text)
    .split(" ")
    .map((w, i) => `<span class="w" style="--d:${(startDelay + i * step).toFixed(2)}s">${w}</span>`)
    .join(" ");

// The underline lands just after the last word has sprayed on.
const headline = (text, cls = "") => {
  const words = esc(text).split(" ").length;
  return `<div class="head ${cls}"><i class="bar"></i><h2>${sprayWords(text)}</h2>${underline(0.25 + words * 0.07)}</div>`;
};

const chip = (text) => (text ? `<p class="chip">${esc(text)}${ring(0.5)}</p>` : "");

const wall = () => `<div class="bg wall" style="background-image:url(${MURALS.wall})"></div>`;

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
  // Opening: the name sprayed over water going round, the loop every drop is on.
  intro: () => `${wall()}
    <div class="intro">
      <svg class="cycle" viewBox="0 0 400 400" aria-hidden="true">
        <path id="cycle-loop" d="M200.0,40.0 A160,160 0 1 1 199.7,40.0" fill="none"/>
        <path class="arc" pathLength="1" d="M49.6,145.3 A160,160 0 0 1 338.6,120.0"/><path class="flow" d="M49.6,145.3 A160,160 0 0 1 338.6,120.0"/><path class="arc" pathLength="1" d="M350.4,254.7 A160,160 0 0 1 61.4,280.0"/><path class="flow" d="M350.4,254.7 A160,160 0 0 1 61.4,280.0"/>
        <path class="tip" d="M319.5,131.0 L353.6,146.0 L357.6,109.0 Z"/><path class="tip" d="M80.5,269.0 L46.4,254.0 L42.4,291.0 Z"/>
        <path class="drop" d="M0,-11 C6,-3 7,2 0,7 C-7,2 -6,-3 0,-11Z"><animateMotion dur="7s" begin="-0.0s" repeatCount="indefinite"><mpath href="#cycle-loop"/></animateMotion></path><path class="drop" d="M0,-11 C6,-3 7,2 0,7 C-7,2 -6,-3 0,-11Z"><animateMotion dur="7s" begin="-1.4s" repeatCount="indefinite"><mpath href="#cycle-loop"/></animateMotion></path><path class="drop" d="M0,-11 C6,-3 7,2 0,7 C-7,2 -6,-3 0,-11Z"><animateMotion dur="7s" begin="-2.8s" repeatCount="indefinite"><mpath href="#cycle-loop"/></animateMotion></path><path class="drop" d="M0,-11 C6,-3 7,2 0,7 C-7,2 -6,-3 0,-11Z"><animateMotion dur="7s" begin="-4.2s" repeatCount="indefinite"><mpath href="#cycle-loop"/></animateMotion></path><path class="drop" d="M0,-11 C6,-3 7,2 0,7 C-7,2 -6,-3 0,-11Z"><animateMotion dur="7s" begin="-5.6s" repeatCount="indefinite"><mpath href="#cycle-loop"/></animateMotion></path>
      </svg>
      ${WORDMARK("intro-mark")}
      ${drips([[34, 22, 1.2], [49, 32, 1.35], [63, 18, 1.5]])}
      <p class="intro-sub">Group 4 · reclaimed drinking water</p>
    </div>`,

  tag: (b) => `${wall()}
    <div class="center">
      <p class="stencil big">${sprayWords(b.text, 0.05, 0.12)}</p>
      ${drips([[30, 20, 0.6], [52, 28, 0.8], [68, 16, 0.7]])}
    </div>`,

  names: (b) => `${wall()}
    <ul class="names">${b.names
      .map((n, i) => `<li style="--d:${(0.08 + i * 0.16).toFixed(2)}s">${esc(n)}</li>`)
      .join("")}</ul>`,

  wall: (b) => `${wall()}<div class="left">${headline(b.text, "xl")}${ticks(0.5)}</div>`,

  mural: (b) => `${mural(b.img, b.still)}
    ${b.text ? `<div class="left">${headline(b.text)}${b.sub ? `<p class="sub">${esc(b.sub)}</p>` : ""}</div>` : ""}
    ${chip(b.tag)}`,

  photo: (b) => `${mural(b.img)}${chip(b.tag)}`,

  stage: (b) => `${b.text ? `<div class="left narrow${b.widget === "label" ? " up" : ""}">${headline(b.text)}</div>` : ""}${b.widget === "label" ? labelPanel(b) : ""}`,

  wordmark: () => `<div class="left wm">${WORDMARK()}</div>`,

  poster: (b) => `${wall()}${posterAd(b)}`,

  social: () => `${wall()}
    <div class="left narrow social-copy">${headline("Follow one drop.")}<p class="sub">Two ads, one story.</p></div>
    ${socialAds()}`,

  map: (b) => `${wall()}
    <div data-widget="map">
      <div class="map-copy">${headline(b.text)}
        <div class="stop-cards">${STOPS.map(stopCard).join("")}</div>
      </div>
      <div class="map-wrap" style="--aspect:${MAP_ASPECT.toFixed(3)}">
        ${mapSvg()}
        ${STOPS.map((s) => `<span class="pin" data-stop="${s.id}" style="left:${s.x.toFixed(1)}%;top:${s.y.toFixed(1)}%;--i:${s.n}" aria-label="${esc(s.title)}, ${esc(s.place)}">${s.n}</span>`).join("")}
      </div>
    </div>`,

  spray: (b) => `${wall()}<div class="center"><p class="stencil huge">${sprayWords(b.text, 0.05, 0.1)}</p></div>`,

  qr: (b) => `<div class="bg" style="background:var(--studio)"></div>
    <div class="left narrow">${headline(b.text)}<p class="sub">Every bottle, every poster, in English and every language LA speaks.</p>
</div>
    ${scanDemo()}`,

  checklist: (b) => `${wall()}${checklist(b)}`,

  series: (b) => `<div class="bg" style="background:var(--studio)"></div>
    <div class="series-head">${headline(b.text)}<p class="sub">One drop, eight eras. A new edition every season.</p></div>${seriesShelf()}`,

  spec: (b) => `<div class="bg" style="background:var(--studio)"></div>${specSheet(b)}`,
  links: (b) => `<div class="bg" style="background:var(--studio)"></div>${linkSheet(b)}`,

  ...APPENDIX_LAYOUTS,

  close: (b) => `${wall()}
    <div class="center col">${WORDMARK("big")}<p class="tagline">${sprayWords(b.text, 0.9, 0.08)}</p></div>
    <figure class="close-qr"><img src="assets/brand/scan-qr.svg" alt="QR code for the RUNOFF bottle app">
      <figcaption>Scan for the app</figcaption></figure>
    <p class="foot">Group 4 · Beatrice · Matthew · Jesse · Thomas · Brian</p>`,
};

export function renderBeat(beat) {
  const el = document.createElement("section");
  el.className = `beat k-${beat.kind}`;
  el.dataset.id = beat.id;
  const layout = LAYOUTS[beat.kind];
  el.innerHTML = layout ? layout(beat) : `${wall()}<div class="left">${headline(beat.text ?? beat.id)}</div>`;
  return el;
}
