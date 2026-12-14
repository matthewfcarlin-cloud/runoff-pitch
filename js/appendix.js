// Layouts for the appendix slides (words in js/appendix-words.js, styles in css/appendix.css).
// Each slide is a small page: a yellow "Appendix" tag, a headline, and one focal piece. Nothing here
// is clicked; widgets.js plays the reused poster on its own.
import { FRAME_STOPS, IG_SLIDES, MURALS, POSTER_PAIRS, TIKTOK_SHOTS } from "./beats.js";
import { esc, posterAd } from "./campaign.js";
import { underline } from "./doodles.js";

const WORDMARK_SRC = "assets/brand/wordmark.webp";

const wall = () => `<div class="bg wall" style="background-image:url(${MURALS.wall})"></div>`;
const studio = () => `<div class="bg" style="background:var(--studio)"></div>`;

const sprayWords = (text) =>
  esc(text).split(" ").map((w, i) => `<span class="w" style="--d:${(0.05 + i * 0.06).toFixed(2)}s">${w}</span>`).join(" ");

const headline = (text) =>
  `<div class="head"><i class="bar"></i><h2>${sprayWords(text)}</h2>${underline(0.25 + text.split(" ").length * 0.06)}</div>`;

const sub = (text) => (text ? `<p class="ax-sub">${esc(text)}</p>` : "");

// Every appendix slide: its background, the section tag, then the page (which scrolls on a phone).
const page = (b, body, bg = wall) =>
  `${bg()}<p class="ax-tag"><b>Appendix</b>${esc(b.section)}</p><div class="ax">${body}</div>`;

const numbered = (items, cls) => `
  <ol class="${cls}">${items.map(([title, text], i) => `
    <li style="--i:${i}"><i class="n">${i + 1}</i><div><b>${esc(title)}</b><p>${esc(text)}</p></div></li>`).join("")}
  </ol>`;

// Both social-ad slides carry a QR code to the app's Ads tab, where each ad plays the way it looks in its own app.
const adsQr = `<figure class="ax-qr"><img src="assets/brand/ads-qr.svg" alt="QR code: watch the ads in the RUNOFF app">
  <figcaption>Scan to watch both ads in the app</figcaption></figure>`;

// The loop the name is about: stops round a circle, arrows from each to the next, the bottle in the middle.
const LOOP_RADIUS = 40;          // % of the figure, to the centre of each stop
const ARC_GAP_DEG = 17;          // keeps each arrow clear of the labels at both ends
function waterLoop(stops, hub) {
  const step = 360 / stops.length;
  const at = (deg, r = LOOP_RADIUS) => {
    const rad = ((deg - 90) * Math.PI) / 180;
    return [50 + r * Math.cos(rad), 50 + r * Math.sin(rad)];
  };
  const arcs = stops.map((_, i) => {
    const [x1, y1] = at(i * step + ARC_GAP_DEG);
    const [x2, y2] = at((i + 1) * step - ARC_GAP_DEG);
    return `<path d="M${x1.toFixed(2)} ${y1.toFixed(2)} A${LOOP_RADIUS} ${LOOP_RADIUS} 0 0 1 ${x2.toFixed(2)} ${y2.toFixed(2)}" marker-end="url(#loop-arrow)"/>`;
  }).join("");
  const labels = stops.map((text, i) => {
    const [x, y] = at(i * step);
    return `<li style="left:${x.toFixed(1)}%;top:${y.toFixed(1)}%"><i>${i + 1}</i>${esc(text)}</li>`;
  }).join("");
  return `
    <figure class="ax-loop">
      <svg viewBox="0 0 100 100" aria-hidden="true">
        <defs><marker id="loop-arrow" viewBox="0 0 10 10" refX="6" refY="5" markerWidth="5" markerHeight="5" orient="auto">
          <path d="M0 1 L9 5 L0 9 z"/></marker></defs>${arcs}</svg>
      <div class="hub"><img src="assets/bottle/front_a.jpg" alt="A RUNOFF bottle"><p>${esc(hub)}</p></div>
      <ol>${labels}</ol>
    </figure>`;
}

export const APPENDIX_LAYOUTS = {
  "ax-why": (b) => page(b, `
    <div class="ax-lead">${headline(b.text)}${sub(b.sub)}
      <div class="ax-means">${b.meanings.map(([title, text], i) => `
        <article style="--i:${i}"><b>${esc(title)}</b><p>${esc(text)}</p></article>`).join("")}</div>
      <aside class="ax-qa"><p class="q">“${esc(b.question)}”</p><p>${esc(b.answer)}</p></aside>
    </div>
    ${waterLoop(b.loop, b.hub)}`),

  "ax-names": (b) => page(b, `
    ${headline(b.text)}
    <ul class="ax-names">${b.names.map(([name, why], i) => `
      <li style="--i:${i}"><s>${esc(name)}</s><p>${esc(why)}</p></li>`).join("")}
      <li class="keep" style="--i:${b.names.length}"><img src="${WORDMARK_SRC}" alt="RUNOFF"><p>${esc(b.keeper)}</p></li>
    </ul>`),

  "ax-people": (b) => page(b, `
    ${headline(b.text)}${sub(b.sub)}
    <div class="ax-people">${b.people.map((p, i) => `
      <article style="--i:${i}">
        <header><div class="frame-photo" style="background-image:url(${p.img})"></div>
          <div><h3>${esc(p.name)}</h3><p>${esc(p.who)}</p></div></header>
        <dl><dt>Today</dt><dd>${esc(p.today)}</dd>
          <dt>What wins them over</dt><dd>${esc(p.wins)}</dd>
          <dt>Where we reach them</dt><dd>${esc(p.reach)}</dd></dl>
        <p class="stop">Their stop: ${esc(p.stop)}</p>
      </article>`).join("")}</div>`),

  "ax-title": (b) => page(b, `
    <figure class="ax-wm"><img src="${WORDMARK_SRC}" alt="The RUNOFF wordmark"></figure>
    <div class="ax-lead">${headline(b.text)}${sub(b.sub)}
      <ul class="ax-fonts">${b.fonts.map(([name, use, font]) => `
        <li><span style="font-family:var(--${font})">${esc(name)}</span><em>${esc(use)}</em></li>`).join("")}</ul>
      <ul class="ax-swatches">${b.swatches.map(([name, value]) => `
        <li data-swatch="${esc(name.toLowerCase().replace(/\s+/g, "-"))}"><i></i><b>${esc(name)}</b><span>${esc(value)}</span></li>`).join("")}</ul>
    </div>`),

  "ax-label": (b) => page(b, `
    <div class="ax-bottles">${b.shots.map(([img, label], i) => `
      <figure style="--i:${i}"><img src="assets/bottle/${img}.jpg" alt="${esc(label)}"><figcaption>${esc(label)}</figcaption></figure>`).join("")}</div>
    <div class="ax-lead">${headline(b.text)}
      <ul class="ax-points">${b.points.map(([title, text], i) => `
        <li style="--i:${i}"><b>${esc(title)}</b> ${esc(text)}</li>`).join("")}</ul></div>`, studio),

  "ax-poster": (b) => page(b, `
    <div class="ax-shelter">${posterAd({ text: b.poster })}</div>
    <div class="ax-lead">${headline(b.text)}${sub(b.sub)}
      <table class="ax-pairs"><tr><th>Neighborhood</th><th>Then</th><th>Now</th></tr>${POSTER_PAIRS.map((p) => `
        <tr><td>${esc(p.place)}</td><td>${esc(p.thenCaption)}</td><td>${esc(p.nowCaption)}</td></tr>`).join("")}</table>
      <p class="ax-note"><b>Where it runs:</b> ${esc(b.runs)}</p></div>`),

  "ax-tiktok": (b) => page(b, `
    <div class="ax-lead">${headline(b.text)}${sub(b.sub)}${adsQr}</div>
    <ol class="ax-film">${TIKTOK_SHOTS.map((s, i) => `
      <li style="--i:${i}"><div class="clip" style="background-image:url(${s.img})"></div><b>${esc(s.caption)}</b></li>`).join("")}
      <li style="--i:${TIKTOK_SHOTS.length}"><div class="clip end"><img src="${WORDMARK_SRC}" alt="RUNOFF"><p>“${esc(b.end)}”</p></div><b>End card</b></li>
    </ol>`),

  "ax-instagram": (b) => page(b, `
    <div class="ax-lead">${headline(b.text)}${sub(b.sub)}${adsQr}</div>
    <ol class="ax-ig">${IG_SLIDES.map((s, i) => `
      <li style="--i:${i}"><img src="${s.img}" alt="${esc(b.slides[i] ?? "")}"><span><i>${i + 1}</i>${esc(b.slides[i] ?? "")}</span></li>`).join("")}</ol>
    <p class="ax-igcap"><b>drinkrunoff</b> ${esc(b.caption)}</p>`),

  "ax-frames": (b) => page(b, `
    <div class="ax-lead">${headline(b.text)}${sub(b.sub)}</div>
    <div class="ax-frames">${FRAME_STOPS.filter((s) => s.id !== "mariachi").map((s, i) => `
      <figure style="--i:${i}"><div class="frame-photo" style="background-image:url(${s.img})"></div>
        <figcaption class="placard"><b>${esc(s.title)}</b><span>${esc(s.place)}</span><i>Medium: ${esc(s.medium)}</i><em>For ${esc(s.reaches)}</em></figcaption>
      </figure>`).join("")}</div>`),

  "ax-museum": (b) => {
    const stop = FRAME_STOPS.find((s) => s.id === "mariachi");
    return page(b, `
    <figure class="ax-museum"><div class="frame-photo" style="background-image:url(${stop.img})"></div>
      <figcaption class="placard"><b>${esc(stop.title)}</b><span>${esc(stop.place)}</span><i>Medium: ${esc(stop.medium)}</i></figcaption></figure>
    <div class="ax-lead">${headline(b.text)}${sub(b.sub)}
      <p class="ax-kicker">It tours</p>
      <ul class="ax-stops">${b.stops.map((s, i) => `<li style="--i:${i}">${esc(s)}</li>`).join("")}</ul>
      ${numbered(b.points, "ax-num")}</div>`);
  },

  "ax-trust": (b) => page(b, `
    <div class="ax-lead">${headline(b.text)}${sub(b.sub)}${numbered(b.commitments, "ax-num tight")}</div>
    <figure class="ax-phone"><div class="screen">
        <img class="scroll" src="assets/app/water.jpg" alt="The RUNOFF app's water test screen, with sample results">
        <img class="tabs" src="assets/app/tabs_water.jpg" alt=""></div>
      <figcaption>What a scan opens</figcaption></figure>`, studio),

  "ax-rollout": (b) => page(b, `
    <div class="ax-lead">${headline(b.text)}${sub(b.sub)}</div>
    <ol class="ax-timeline">${b.phases.map((p, i) => `
      <li style="--i:${i}"><em class="dot"></em>
        <span class="when">${esc(p.when)}</span><span class="note">${esc(p.note)}</span>
        <b>${esc(p.name)}</b><p>${esc(p.what)}</p><p class="where"><span>Where</span>${esc(p.where)}</p></li>`).join("")}</ol>`)
    + `<div class="ax-band" style="background-image:url(${MURALS.today})"><p>Today: and it's still here.</p></div>`,
};
