// Motion inside a beat. Nothing here waits for a click: each piece plays on its own while its
// beat is on screen, and stops when the beat changes.
import { BEATS, POSTER_PAIRS } from "./beats.js";

// Each piece holds long enough to read: one thing changes at a time, about every two seconds.
const MAP_FIRST_MS = 900;
const MAP_STEP_MS = 2600;
const SHOT_MS = 2200;
const IG_STEP_MS = 2200;
const IG_OFFSET_MS = 1100;             // the carousel moves between TikTok cuts, never on the same beat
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
  const count = root.querySelector(".ig-count");
  const go = (k) => {
    track.style.transform = `translateX(${-k * 100}%)`;
    markOne(dots, k);
    count.textContent = `${k + 1}/${dots.length}`;
  };
  go(0);
  return cycle(IG_STEP_MS + IG_OFFSET_MS, IG_STEP_MS, (n) => go((n + 1) % dots.length));
}

function socialWidget(root) {
  const stops = [tiktokPart(root), instagramPart(root)];
  return () => stops.forEach((stop) => stop());
}

// Scan → the bottle joins the collection → today's water test, then round again.
const SCAN_STEPS = [["cam", 0], ["found", 1700], ["col", 2700], ["tap", 6300], ["water", 6900], ["cam", 12400]];
const SCAN_LOOP_MS = 12400;

function scanWidget(root) {
  const demo = root.querySelector(".scan-demo") ?? root;
  let timers = [];
  const run = () => {
    timers = SCAN_STEPS.map(([step, at]) => setTimeout(() => { demo.dataset.step = step; }, at));
    timers.push(setTimeout(run, SCAN_LOOP_MS));
  };
  run();
  return () => timers.forEach(clearTimeout);
}

const WIDGETS = { map: mapWidget, poster: posterWidget, social: socialWidget, scan: scanWidget };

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
