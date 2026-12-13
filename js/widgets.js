// Motion inside a beat. Nothing here waits for a click: each piece plays on its own while its
// beat is on screen, and stops when the beat changes.
import { BEATS, LABEL_SPOTS, POSTER_PAIRS } from "./beats.js";

// Each piece holds long enough to read: one thing changes at a time, about every two seconds.
const MAP_FIRST_MS = 900;
const MAP_STEP_MS = 2600;
const SPOT_FIRST_MS = 900;               // after the shot has glided into place
const SPOT_STEP_MS = 2600;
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

// Numbered markers on the bottle photo, called out one after another with a card beside the words.
function labelWidget(root, { beat, spotsLayer }) {
  const card = root.querySelector(".spot-card");
  const all = LABEL_SPOTS[beat.shot?.img] ?? [];
  const spots = (beat.spots ?? all.map((_, i) => i)).map((i) => ({ ...all[i], n: i + 1 }));
  spotsLayer.innerHTML = spots.map((s, i) =>
    `<span class="spot" style="left:${s.x * 100}%;top:${s.y * 100}%;--i:${i}">${s.n}</span>`).join("");
  const markers = [...spotsLayer.children];
  const show = (i) => {
    const spot = spots[i];
    card.querySelector("b").textContent = spot.title;
    card.querySelector("p").textContent = spot.text;
    card.classList.remove("on");
    void card.offsetWidth;               // restart the card's entrance for each callout
    card.classList.add("on");
    markOne(markers, i);
  };
  const stop = spots.length ? cycle(SPOT_FIRST_MS, SPOT_STEP_MS, (n) => show(n % spots.length)) : () => {};
  return () => { stop(); spotsLayer.innerHTML = ""; };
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
