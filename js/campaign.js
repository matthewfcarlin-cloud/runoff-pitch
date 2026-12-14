// Layouts for the prompt's deliverables: the bottle label, the Then/Now poster, both social ads,
// the trust screen and the closing checklist. Nothing here is clicked; widgets.js animates it all.
// Data lives in beats.js.
import { BEATS, BOTTLE_SHOTS, BOTTLE_SPEC, EDITIONS, IG_SLIDES, LABEL_SPOTS, TIKTOK_SHOTS } from "./beats.js";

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

// Trust slide: the Today bottle with its real QR, and a phone that scans it, unlocks that edition in the
// app's gallery, then opens the water test. The phone shows screenshots of the actual scan app.
export const scanDemo = () => `
  <div class="scan-demo" data-widget="scan" data-step="cam">
    <figure class="scan-bottle">
      <img src="assets/bottle/today_qr.jpg" alt="The Today edition bottle with its QR code">
      <i class="scan-target" aria-hidden="true"></i>
      <figcaption>Scan me</figcaption>
    </figure>
    <svg class="scan-beam" viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true"><path d="M0 50 C 35 20, 65 80, 100 50"/></svg>
    <figure class="device scan-phone">
      <div class="screen">
        <div class="cam"><img src="assets/bottle/today_qr.jpg" alt=""><i class="cam-box"></i><i class="cam-line"></i></div>
        <p class="cam-pill"><b>RUNOFF</b> Open in browser</p>
        <div class="app app-col"><img class="scroll" src="assets/app/col.jpg" alt="The RUNOFF app's collection, with the Today edition unlocked">
          <img class="tabs" src="assets/app/tabs_col.jpg" alt=""><p class="toast">Added to your collection · <b>3/8</b></p></div>
        <div class="app app-water"><img class="scroll" src="assets/app/water.jpg" alt="The RUNOFF app's water test screen">
          <img class="tabs" src="assets/app/tabs_water.jpg" alt=""></div>
        <i class="tap" aria-hidden="true"></i>
      </div>
      <figcaption class="scan-step"><span data-s="cam">1 · Scan the bottle</span><span data-s="col">2 · It joins your collection</span><span data-s="water">3 · Today's water test</span></figcaption>
    </figure>
  </div>`;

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
