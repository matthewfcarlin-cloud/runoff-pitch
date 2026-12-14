// Layouts for the prompt's deliverables: the bottle label, the Then/Now poster, both social ads,
// the trust screen and the closing checklist. Nothing here is clicked; widgets.js animates it all.
// Data lives in beats.js.
import { BEATS, BOTTLE_SHOTS, BOTTLE_SPEC, EDITIONS, IG_SLIDES, LABEL_SPOTS, TEST_RESULTS, TIKTOK_SHOTS } from "./beats.js";

export const esc = (s = "") =>
  String(s).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]);

const WORDMARK_SRC = "assets/brand/wordmark.webp";

// Museum wall labels beside the bottle; widgets.js draws a marker line from each to its spot on the photo.
export const labelPanel = (b) => `
  <div class="label-ui" data-widget="label">${(b.spots ?? []).map((i, n) => {
    const s = LABEL_SPOTS[b.shot.img][i];
    return `<div class="wall-label" style="--i:${n}"><b>${esc(s.title)}</b><i>${esc(s.meta)}</i><p>${esc(s.text)}</p></div>`;
  }).join("")}</div>
  <svg class="leaders" aria-hidden="true"></svg>`;

export const posterAd = (b) => `
  <div class="shelter" data-widget="poster">
    <div class="shelter-glass">
      <div class="ad">
        <div class="ad-img now"></div>
        <div class="ad-img then"></div>
        <p class="ad-tag then-tag">THEN</p><p class="ad-tag now-tag">NOW</p>
        <p class="ad-cap then-cap"></p><p class="ad-cap now-cap"></p>
        <h3 class="ad-head">${esc(b.text)}</h3>
        <div class="ad-foot"><img src="${WORDMARK_SRC}" alt="RUNOFF"><span>Cleaned, tested, ready for tomorrow.</span></div>
        <div class="split-handle" aria-hidden="true"><i></i></div>
      </div>
    </div>
    <div class="shelter-legs"><i></i><i></i></div>
    <p class="place-tag"></p>
  </div>`;

const tiktok = () => `
  <figure class="device tiktok">
    <div class="screen">
      ${TIKTOK_SHOTS.map((s, i) => `<div class="shot" data-i="${i}" style="background-image:url(${s.img})"><p class="cap">${esc(s.caption)}</p></div>`).join("")}
      <div class="shot end"><img src="${WORDMARK_SRC}" alt="RUNOFF"><p>Every drop has been somewhere.</p></div>
      <i class="drop"></i>
      <div class="tt-bar"><i></i></div>
      <div class="tt-side"><span class="likes">♥<b>48.2K</b></span><span>💬<b>1,204</b></span><span>↗<b>Share</b></span></div>
      <p class="tt-handle">@drinkrunoff · <span>Every Drop Has Been Somewhere</span></p>
    </div>
    <figcaption>TikTok</figcaption>
  </figure>`;

const instagram = () => `
  <figure class="device insta">
    <div class="screen">
      <p class="ig-top"><b>drinkrunoff</b> · Nature did it first</p>
      <div class="ig-track">${IG_SLIDES.map((s) => `
        <div class="ig-slide">
          <div class="ig-img" style="background-image:url(${s.img})"></div>
        </div>`).join("")}</div>
      <div class="ig-dots">${IG_SLIDES.map(() => "<i></i>").join("")}</div>
    </div>
    <figcaption>Instagram carousel</figcaption>
  </figure>`;

export const socialAds = () => `<div class="socials" data-widget="social">${tiktok()}${instagram()}</div>`;

export const testScreen = () => `
  <figure class="device tests" data-widget="tests">
    <div class="screen light">
      <p class="lang" aria-hidden="true"><span data-lang="en">English</span><span data-lang="es">Español</span></p>
      <p class="t-title" data-en="Today's water test" data-es="La prueba de agua de hoy"></p>
      <p class="t-pass" data-en="✓ Passed · 6:00 am" data-es="✓ Aprobada · 6:00 am"></p>
      <ul class="t-rows">${TEST_RESULTS.map((r, i) => `
        <li style="--i:${i}"><span data-en="${esc(r.en)}" data-es="${esc(r.es)}"></span><b data-en="${esc(r.result.en)}" data-es="${esc(r.result.es)}"></b></li>`).join("")}</ul>
      <p class="t-note" data-en="Plant tours open to everyone." data-es="Visitas a la planta abiertas a todos."></p>
      <p class="t-sample">Sample screen · live results at launch</p>
    </div>
  </figure>`;

// One tile per deliverable, naming the slide that shows it.
export function checklist(b) {
  const tiles = BEATS.map((beat, i) => ({ beat, n: i + 1 }))
    .filter(({ beat }, i, all) => beat.deliverable && all.findIndex((x) => x.beat.deliverable === beat.deliverable) === i);
  const thumbs = { "Title treatment": WORDMARK_SRC, Label: "assets/bottle/front_a.jpg", "Print ad": "assets/frames/splash.jpg",
    "Social ads × 2": "assets/social/wave.jpg", Guerrilla: "assets/murals/fountain.jpg", Trust: "assets/frames/museum.jpg" };
  return `
    <div class="checklist">
      <h2 class="check-head">${esc(b.text)}</h2>
      <div class="tiles">${tiles.map(({ beat, n }, i) => `
        <div class="tile" style="--i:${i}">
          <span class="thumb" style="background-image:url(${thumbs[beat.deliverable] ?? ""})"></span>
          <b><i class="tick">✓</i> ${esc(beat.deliverable)}</b><span>Slide ${n}</span>
        </div>`).join("")}</div>
      <p class="check-foot">Every slide's yellow tag says which piece it shows.</p>
    </div>`;
}

// Appendix: every bottle shot in a row, the spec beneath.
export const specSheet = (b) => `
  <div class="spec">
    <h2 class="check-head">${esc(b.text)}</h2>
    <div class="spec-shots">${BOTTLE_SHOTS.map((s, i) => `
      <figure style="--i:${i}"><img src="assets/bottle/${s.img}.jpg" alt="${esc(s.label)}"><figcaption>${esc(s.label)}</figcaption></figure>`).join("")}</div>
    <dl class="spec-list">${BOTTLE_SPEC.map(([k, v], i) => `<div style="--i:${i}"><dt>${esc(k)}</dt><dd>${esc(v)}</dd></div>`).join("")}</dl>
  </div>`;

// "Collect the series": every edition on a shelf, oldest to newest, over a timeline that draws on left to right.
export const seriesShelf = () => `
  <ol class="shelf">${EDITIONS.map((e, i) => `
    <li style="--i:${i}">
      <img src="assets/series/${e.img}.jpg" alt="RUNOFF ${esc(e.name)} edition">
      <em class="era-tick"></em><b>${esc(e.year)}</b><span>${esc(e.name)}</span><i>${esc(e.style)}</i>
    </li>`).join("")}
  </ol>`;

// Appendix: QR codes to take the deck and the bottle app home.
export const linkSheet = (b) => `
  <div class="links">
    <h2 class="links-head">${esc(b.text)}</h2>
    <div class="links-row">
      <figure class="link-card big"><img src="assets/brand/deck-qr.svg" alt="QR code for the RUNOFF pitch">
        <figcaption><b>The whole pitch</b><span>matthewfcarlin-cloud.github.io/runoff-pitch</span></figcaption></figure>
      <figure class="link-card"><img src="assets/brand/scan-qr.svg" alt="QR code for the RUNOFF bottle app">
        <figcaption><b>The bottle app</b><span>What you get when you scan a bottle</span></figcaption></figure>
    </div>
  </div>`;
