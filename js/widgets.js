// Motion inside a beat. Nothing here waits for a click: each piece plays on its own while its
// beat is on screen, and stops when the beat changes.
import { BEATS, LABEL_SPOTS, POSTER_PAIRS } from "./beats.js";

// Each piece holds long enough to read: one thing changes at a time, about every two seconds.
const MAP_FIRST_MS = 900;
const MAP_STEP_MS = 2600;
const LEADER_DELAY_MS = 950;             // after the shot has glided into place
const RING_SIZE = 0.05;                  // ring radius as a fraction of the photo's width
const SHOT_MS = 2200;
const IG_STEP_MS = 2200;
const IG_OFFSET_MS = 1100;             // the carousel moves between TikTok cuts, never on the same beat
const LANG_FIRST_MS = 2400;
const LANG_STEP_MS = 3200;
const LIKES_START = 48200;
const LIKES_PER_SHOT = 137;

// Calls step(n) for n = 0, 1, 2, ... : first after firstMs, then every stepMs.
function cycle(firstMs, stepMs, step) {
  let n = 0;
  let timer = setTimeout(function next() { step(n++); timer = setTimeout(next, stepMs); }, firstMs);
  return () => clearTimeout(timer);
}

const markOne = (els, i) => els.forEach((el, k) => el.classList.toggle("on", k === i));

function mapWidget(root) {
  const pins = [...root.querySelectorAll(".pin")];
  const cards = [...root.querySelectorAll(".stop-card")];
  return cycle(MAP_FIRST_MS, MAP_STEP_MS, (n) => {
    markOne(pins, n % pins.length);
    markOne(cards, n % pins.length);
  });
}

// Marker lines from each wall label to its spot on the bottle photo, drawn on once the shot has settled.
function labelWidget(root, { beat, spotsLayer }) {
  const slide = root.parentElement;
  const svg = slide.querySelector(".leaders");
  const all = LABEL_SPOTS[beat.shot?.img] ?? [];
  const spots = (beat.spots ?? []).map((i) => all[i]);
  const labels = [...root.querySelectorAll(".wall-label")];

  const draw = (animate) => {
    const box = slide.getBoundingClientRect();
    const photo = spotsLayer.getBoundingClientRect();
    svg.setAttribute("viewBox", `0 0 ${box.width} ${box.height}`);
    svg.classList.toggle("now", !animate);
    svg.innerHTML = spots.map((spot, i) => {
      const end = { x: photo.left - box.left + spot.x * photo.width, y: photo.top - box.top + spot.y * photo.height };
      return leader(labels[i].getBoundingClientRect(), box, end, i, photo.width * RING_SIZE);
    }).join("");
  };
  const timer = setTimeout(() => draw(true), LEADER_DELAY_MS);
  const onResize = () => draw(false);
  window.addEventListener("resize", onResize);
  return () => { clearTimeout(timer); window.removeEventListener("resize", onResize); svg.innerHTML = ""; };
}

// One leader: a loose marker curve out of the label's nearest edge, ending in a hand-drawn ring round the spot.
function leader(rect, box, end, i, r) {
  const toRight = end.x > rect.right;
  const start = toRight
    ? { x: rect.right - box.left + 6, y: rect.top - box.top + rect.height / 2 }
    : { x: rect.left - box.left + rect.width * 0.7, y: rect.top - box.top - 6 };
  const angle = Math.atan2(start.y - end.y, start.x - end.x);
  const tip = { x: end.x + Math.cos(angle) * r * 1.25, y: end.y + Math.sin(angle) * r * 1.25 };
  const c1 = toRight ? { x: start.x + (tip.x - start.x) * 0.45, y: start.y } : { x: start.x, y: start.y + (tip.y - start.y) * 0.45 };
  const c2 = toRight ? { x: tip.x - (tip.x - start.x) * 0.25, y: tip.y } : { x: tip.x, y: tip.y - (tip.y - start.y) * 0.25 };
  const line = `M${start.x},${start.y} C${c1.x},${c1.y} ${c2.x},${c2.y} ${tip.x},${tip.y}`;
  return `<path class="lead" pathLength="1" style="--i:${i}" d="${line}"/>
    <path class="ring" pathLength="1" style="--i:${i}" d="${ring(end, r)}"/>`;
}

// A slightly uneven loop that overshoots its start, like a circle drawn quickly in marker.
function ring({ x, y }, r) {
  const steps = 28;
  const points = Array.from({ length: steps + 1 }, (_, k) => {
    const t = -2.2 + (k / steps) * Math.PI * 2.25;
    const wobble = 1 + 0.08 * Math.sin(k * 1.7);
    return `${(x + Math.cos(t) * r * 1.15 * wobble).toFixed(1)},${(y + Math.sin(t) * r * 0.9 * wobble).toFixed(1)}`;
  });
  return `M${points.join(" L")}`;
}

// Then/Now poster: the seam sweeps by itself (CSS), and each sweep moves to the next neighborhood.
function posterWidget(root) {
  const ad = root.querySelector(".ad");
  const placeTag = root.querySelector(".place-tag");
  let i = 0;
  const pick = (k) => {
    const p = POSTER_PAIRS[k];
    ad.querySelector(".then").style.backgroundImage = `url(${p.then})`;
    ad.querySelector(".now").style.backgroundImage = `url(${p.now})`;
    ad.querySelector(".then-cap").textContent = p.thenCaption;
    ad.querySelector(".now-cap").textContent = p.nowCaption;
    placeTag.textContent = p.place;
  };
  const next = () => { i = (i + 1) % POSTER_PAIRS.length; pick(i); };
  pick(0);
  ad.addEventListener("animationiteration", next);
  return () => ad.removeEventListener("animationiteration", next);
}

function tiktokPart(root) {
  const screen = root.querySelector(".tiktok .screen");
  const shots = [...screen.querySelectorAll(".shot")];
  const likes = screen.querySelector(".likes b");
  const showShot = (k) => {
    markOne(shots, k);
    screen.style.setProperty("--progress", (k + 1) / shots.length);
  };
  showShot(0);
  return cycle(SHOT_MS, SHOT_MS, (n) => {
    showShot((n + 1) % shots.length);
    likes.textContent = `${((LIKES_START + (n + 1) * LIKES_PER_SHOT) / 1000).toFixed(1)}K`;
  });
}

function instagramPart(root) {
  const track = root.querySelector(".ig-track");
  const dots = [...root.querySelectorAll(".ig-dots i")];
  const go = (k) => {
    track.style.transform = `translateX(${-k * 100}%)`;
    markOne(dots, k);
  };
  go(0);
  return cycle(IG_STEP_MS + IG_OFFSET_MS, IG_STEP_MS, (n) => go((n + 1) % dots.length));
}

function socialWidget(root) {
  const stops = [tiktokPart(root), instagramPart(root)];
  return () => stops.forEach((stop) => stop());
}

// The trust screen reads in English, then flips to Spanish and back.
function testsWidget(root) {
  const langs = [...root.querySelectorAll(".lang [data-lang]")];
  const fill = (lang) => {
    root.querySelectorAll("[data-en]").forEach((el) => { el.textContent = el.dataset[lang]; });
    langs.forEach((el) => el.classList.toggle("on", el.dataset.lang === lang));
    root.dataset.lang = lang;
  };
  fill("en");
  return cycle(LANG_FIRST_MS, LANG_STEP_MS, (n) => {
    const screen = root.querySelector(".screen");
    screen.classList.remove("flip");
    void screen.offsetWidth;             // replay the flip for every switch
    screen.classList.add("flip");
    fill(n % 2 === 0 ? "es" : "en");
  });
}

const WIDGETS = { map: mapWidget, label: labelWidget, poster: posterWidget, social: socialWidget, tests: testsWidget };

let cleanups = [];

export function startWidgets({ spotsLayer }) {
  document.addEventListener("beatchange", (e) => {
    cleanups.forEach((stop) => stop());
    cleanups = [];
    const beat = e.detail.beat ?? BEATS[e.detail.index];
    const beatEl = document.querySelector("#beats > section:last-child");
    beatEl?.querySelectorAll("[data-widget]").forEach((el) => {
      const make = WIDGETS[el.dataset.widget];
      if (make) cleanups.push(make(el, { beat, spotsLayer }));
    });
  });
}
