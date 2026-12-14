// Layouts for the prompt's deliverables: the bottle label, the Then/Now poster, both social ads,
// the trust screen and the closing checklist. Nothing here is clicked; widgets.js animates it all.
// Data lives in beats.js.
import { BEATS, BOTTLE_SHOTS, BOTTLE_SPEC, EDITIONS, IG_SLIDES, LABEL_SPOTS, TIKTOK_SHOTS } from "./beats.js";

export const esc = (s = "") =>
  String(s).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]);

const WORDMARK_SRC = "assets/brand/wordmark.webp";

// Museum wall labels beside the bottle; widgets.js draws a marker line from each to its spot on the photo.
// Museum wall labels, each with a framed close-up of its detail cropped from the same bottle photo,
// so the eye matches label to bottle without lines drawn across the art.
const DETAIL_ZOOM = 0.26;            // the close-up shows this fraction of the photo's width
const PHOTO_ASPECT = 1402 / 1122;    // height / width of every bottle photo

const detail = (img, s) => {
  const w = 100 / DETAIL_ZOOM;
  const h = w * PHOTO_ASPECT;
  return `<span class="detail" aria-hidden="true"><img src="assets/bottle/${img}.jpg" alt="" draggable="false"
    style="width:${w.toFixed(1)}%;left:calc(50% - ${(s.x * w).toFixed(1)}%);top:calc(50% - ${(s.y * h).toFixed(1)}%)"></span>`;
};

export const labelPanel = (b) => `
  <div class="label-ui">${(b.spots ?? []).map((i, n) => {
    const s = LABEL_SPOTS[b.shot.img][i];
    return `<div class="wall-label" style="--i:${n}">${detail(b.shot.img, s)}
      <div><b>${esc(s.title)}</b><i>${esc(s.meta)}</i><p>${esc(s.text)}</p></div></div>`;
  }).join("")}</div>`;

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

// Real-platform phone mockups: icons are simple line drawings in each app's style (24-unit grid).
const icon = (paths, cls = "") => `<svg class="ic ${cls}" viewBox="0 0 24 24" aria-hidden="true">${paths}</svg>`;
const ICONS = {
  heart: '<path d="M12 20s-7.5-4.6-9.2-9.1C1.6 7.5 3.8 4.5 7 4.5c2 0 3.5 1.1 5 3 1.5-1.9 3-3 5-3 3.2 0 5.4 3 4.2 6.4C19.5 15.4 12 20 12 20z"/>',
  comment: '<path d="M20.5 12a8.5 8.5 0 1 1-3.3-6.7A8.4 8.4 0 0 1 20.5 12c0 1.6-.4 3-1.2 4.3l1.2 4.2-4.3-1.1"/>',
  send: '<path d="M21.5 3 10 13.6M21.5 3 15 21l-4.9-7.4L2.5 9z"/>',
  save: '<path d="M18.5 21 12 15.2 5.5 21V3.5h13z"/>',
  home: '<path d="M3.5 10.5 12 3l8.5 7.5V20.5h-6v-6h-5v6h-6z"/>',
  search: '<circle cx="10.5" cy="10.5" r="7"/><path d="m16 16 5 5"/>',
  plus: '<rect x="3.5" y="3.5" width="17" height="17" rx="4.5"/><path d="M12 8v8M8 12h8"/>',
  reels: '<rect x="3.5" y="3.5" width="17" height="17" rx="4.5"/><path d="M3.5 8.5h17M9 3.5l2.5 5M14.5 3.5l2.5 5"/><path d="m10.5 11.5 4 2.5-4 2.5z"/>',
  back: '<path d="M15 4 7 12l8 8"/>',
  inbox: '<path d="M3.5 13h5l1.5 2.5h4l1.5-2.5h5M5.5 5h13l2 8v6.5h-17V13z"/>',
  friends: '<circle cx="9" cy="8" r="3.5"/><path d="M2.5 20c.5-3.6 3.2-6 6.5-6s6 2.4 6.5 6M16 5.2a3.5 3.5 0 0 1 0 6.6M18 14.4c2 .8 3.3 2.9 3.5 5.6"/>',
  user: '<circle cx="12" cy="8" r="4"/><path d="M4 21c.6-4.2 3.8-7 8-7s7.4 2.8 8 7"/>',
  share: '<path d="M13.5 4.5 21 11.5l-7.5 7v-4c-5 0-8.5 1.5-11 5 1-5.5 4-10 11-11z"/>',
};
const statusBar = (dark) => `
  <div class="status ${dark ? "dark" : ""}"><b>9:41</b><i class="island"></i>
    <span class="sys"><svg viewBox="0 0 18 12" aria-hidden="true"><rect x="0" y="8" width="3" height="4" rx="1"/><rect x="5" y="5.5" width="3" height="6.5" rx="1"/><rect x="10" y="3" width="3" height="9" rx="1"/><rect x="15" y="0" width="3" height="12" rx="1"/></svg>
    <svg viewBox="0 0 16 12" aria-hidden="true"><path d="M8 11.5 5.6 8.8a3.4 3.4 0 0 1 4.8 0zM3.4 6.6a6.6 6.6 0 0 1 9.2 0l-1.5 1.6a4.5 4.5 0 0 0-6.2 0zM1 4.2a10 10 0 0 1 14 0l-1.5 1.6a7.9 7.9 0 0 0-11 0z"/></svg>
    <svg viewBox="0 0 27 12" aria-hidden="true"><rect x=".5" y=".5" width="23" height="11" rx="3.2" fill="none" stroke="currentColor" opacity=".45"/><rect x="2" y="2" width="20" height="8" rx="2"/><path d="M25 4v4c.8-.3 1.3-1 1.3-2S25.8 4.3 25 4" opacity=".45"/></svg></span></div>`;
const avatar = (cls) => `<span class="avatar ${cls}"><img src="assets/brand/wordmark.webp" alt=""></span>`;

const tiktok = () => `
  <figure class="device tiktok">
    <div class="screen">
      ${TIKTOK_SHOTS.map((s, i) => `<div class="shot" data-i="${i}" style="background-image:url(${s.img})"><p class="cap"><span>${esc(s.caption)}</span></p></div>`).join("")}
      <div class="shot end"><img src="${WORDMARK_SRC}" alt="RUNOFF"><p>“Every drop has been somewhere.”</p></div>
      ${statusBar(true)}
      <p class="tt-tabs"><span>Following</span><b>For You</b>${icon(ICONS.search, "tt-search")}</p>
      <div class="tt-side">
        <span class="tt-av">${avatar("")}<i>+</i></span>
        <span class="likes">${icon(ICONS.heart, "fill red")}<b>48.2K</b></span>
        <span>${icon(ICONS.comment, "fill")}<b>1,204</b></span>
        <span>${icon(ICONS.save, "fill")}<b>3,911</b></span>
        <span>${icon(ICONS.share, "fill")}<b>2,067</b></span>
        <span class="disc">${avatar("")}</span>
      </div>
      <div class="tt-meta"><b>drinkrunoff</b> · 2d ago
        <p>One bottle, back through time 💧 <em>#everydrophasbeensomewhere #LA #reclaimedwater</em></p>
        <p class="tt-sound">♫ original sound · drinkrunoff</p></div>
      <div class="tt-bar"><i></i></div>
      <nav class="tt-nav">${icon(ICONS.home, "fill")}${icon(ICONS.friends)}<span class="tt-plus"><i>+</i></span>${icon(ICONS.inbox)}${icon(ICONS.user)}</nav>
      <i class="home-bar"></i>
    </div>
    <figcaption>TikTok</figcaption>
  </figure>`;

const instagram = () => `
  <figure class="device insta">
    <div class="screen">
      ${statusBar(false)}
      <p class="ig-head">${icon(ICONS.back)}<b>Posts</b></p>
      <p class="ig-user">${avatar("ring")}<b>drinkrunoff</b><span class="more">···</span></p>
      <div class="ig-media">
        <div class="ig-track">${IG_SLIDES.map((sl) => `<div class="ig-slide"><div class="ig-img" style="background-image:url(${sl.img})"></div></div>`).join("")}</div>
        <span class="ig-count">1/${IG_SLIDES.length}</span>
      </div>
      <div class="ig-actions">${icon(ICONS.heart)}${icon(ICONS.comment)}${icon(ICONS.send)}
        <div class="ig-dots">${IG_SLIDES.map(() => "<i></i>").join("")}</div>${icon(ICONS.save, "save")}</div>
      <p class="ig-likes">12,847 likes</p>
      <p class="ig-cap"><b>drinkrunoff</b> Nature did it first. Swipe to see where your water's been 💧</p>
      <p class="ig-more">View all 312 comments</p>
      <nav class="ig-nav">${icon(ICONS.home, "fill")}${icon(ICONS.search)}${icon(ICONS.plus)}${icon(ICONS.reels)}${avatar("me")}</nav>
      <i class="home-bar"></i>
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
