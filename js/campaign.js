// Layouts for the prompt's deliverables that you can tap: the bottle label, the Then/Now poster,
// both social ads, the trust screen and the closing checklist. Data lives in beats.js.
import { BEATS, IG_SLIDES, POSTER_PAIRS, TEST_RESULTS, TIKTOK_SHOTS } from "./beats.js";

export const esc = (s = "") =>
  String(s).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]);

const WORDMARK_SRC = "assets/brand/wordmark.webp";

// The bottle's controls and info card; the tap spots themselves are placed over the bottle by widgets.js.
export const labelPanel = () => `
  <div class="label-ui" data-widget="label" data-tap>
    <div class="seg" role="group" aria-label="Edition">
      <button data-edition="a">Edition A</button><button data-edition="b">Edition B</button>
    </div>
    <div class="seg" role="group" aria-label="Side">
      <button data-turn="0">Front</button><button data-turn="90">Side</button><button data-turn="180">Back</button>
    </div>
    <div class="spot-card"><b></b><p></p></div>
    <div class="spots"></div>
  </div>`;

export const posterAd = (b) => `
  <div class="shelter" data-widget="poster">
    <div class="shelter-glass" data-tap>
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
    <div class="seg places" data-tap role="group" aria-label="Neighborhood">${POSTER_PAIRS
      .map((p, i) => `<button data-pair="${i}">${esc(p.place)}</button>`).join("")}</div>
  </div>`;

const tiktok = () => `
  <figure class="device tiktok" data-tap>
    <div class="screen">
      ${TIKTOK_SHOTS.map((s, i) => `<div class="shot" data-i="${i}" style="background-image:url(${s.img})"><p class="cap">${esc(s.caption)}</p></div>`).join("")}
      <div class="shot end"><img src="${WORDMARK_SRC}" alt="RUNOFF"><p>Every drop has been somewhere.</p></div>
      <i class="drop"></i>
      <div class="tt-bar"><i></i></div>
      <div class="tt-side"><span class="likes">♥<b>48.2K</b></span><span>💬<b>1,204</b></span><span>↗<b>Share</b></span></div>
      <p class="tt-handle">@drinkrunoff · <span>Every Drop Has Been Somewhere</span></p>
      <p class="tt-paused">❚❚</p>
    </div>
    <figcaption>TikTok · tap to pause</figcaption>
  </figure>`;

const instagram = () => `
  <figure class="device insta" data-tap>
    <div class="screen">
      <p class="ig-top"><b>drinkrunoff</b> · The Collection</p>
      <div class="ig-track">${IG_SLIDES.map((s) => `
        <div class="ig-slide">
          <div class="ig-img" style="background-image:url(${s.img})"></div>
          <div class="ig-label"><b>${esc(s.collection)}</b><span>${esc(s.label)}</span></div>
        </div>`).join("")}</div>
      <div class="ig-dots">${IG_SLIDES.map(() => "<i></i>").join("")}</div>
      <button class="ig-prev" aria-label="Previous">‹</button><button class="ig-next" aria-label="Next">›</button>
    </div>
    <figcaption>Instagram carousel · swipe</figcaption>
  </figure>`;

export const socialAds = () => `<div class="socials" data-widget="social">${tiktok()}${instagram()}</div>`;

export const testScreen = () => `
  <figure class="device tests" data-widget="tests" data-tap>
    <div class="screen light">
      <div class="seg lang" role="group" aria-label="Language"><button data-lang="en">English</button><button data-lang="es">Español</button></div>
      <p class="t-title" data-en="Today's water test" data-es="La prueba de agua de hoy"></p>
      <p class="t-pass" data-en="✓ Passed · 6:00 am" data-es="✓ Aprobada · 6:00 am"></p>
      <ul class="t-rows">${TEST_RESULTS.map((r) => `
        <li><span data-en="${esc(r.en)}" data-es="${esc(r.es)}"></span><b data-en="${esc(r.result.en)}" data-es="${esc(r.result.es)}"></b></li>`).join("")}</ul>
      <p class="t-note" data-en="Plant tours open to everyone." data-es="Visitas a la planta abiertas a todos."></p>
      <p class="t-sample">Sample screen · live results at launch</p>
    </div>
  </figure>`;

// One tile per deliverable, linking to the beat that shows it.
export function checklist(b) {
  const tiles = BEATS.map((beat, i) => ({ beat, n: i + 1 }))
    .filter(({ beat }, i, all) => beat.deliverable && all.findIndex((x) => x.beat.deliverable === beat.deliverable) === i);
  const thumbs = { "Title treatment": WORDMARK_SRC, Label: "assets/carton/a/000.webp", "Print ad": "assets/frames/splash.jpg",
    "Social ads × 2": "assets/social/wave.jpg", Guerrilla: "assets/murals/fountain.jpg", Trust: "assets/frames/museum.jpg" };
  return `
    <div class="checklist">
      <h2 class="check-head">${esc(b.text)}</h2>
      <div class="tiles" data-tap>${tiles.map(({ beat, n }, i) => `
        <a class="tile" href="#${n}" style="--i:${i}">
          <span class="thumb" style="background-image:url(${thumbs[beat.deliverable] ?? ""})"></span>
          <b>✓ ${esc(beat.deliverable)}</b><span>Slide ${n}</span>
        </a>`).join("")}</div>
      <p class="check-foot">Tap a tile to jump there. Every slide's yellow tag says which piece it shows.</p>
    </div>`;
}
