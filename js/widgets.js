// Interactive pieces inside a beat. deck.js leaves clicks on [data-tap] alone, so tapping here
// never changes the slide; it pauses the run, and the first tap also stops a widget's auto-tour.
import { BEATS, LABEL_SPOTS, POSTER_PAIRS, TIKTOK_SHOTS } from "./beats.js";

const MAP_TOUR_MS = 1500;
const MAP_FIRST_MS = 1300;
const SPOT_TOUR_MS = 1400;
const SPOT_ANGLE_TOLERANCE = 6;          // degrees from front/back within which the spots line up
const TURN_MS = 900;
const SHOT_MS = 1100;
const IG_STEP_MS = 1700;
const IG_SWIPE_PX = 30;

// Runs fn every animation frame until the returned stop() is called.
function everyFrame(fn) {
  let id = requestAnimationFrame(function loop(now) { fn(now); id = requestAnimationFrame(loop); });
  return () => cancelAnimationFrame(id);
}

function segmented(root, attr, onPick) {
  const buttons = [...root.querySelectorAll(`[${attr}]`)];
  const mark = (value) => buttons.forEach((b) => b.classList.toggle("on", b.getAttribute(attr) === String(value)));
  buttons.forEach((b) => b.addEventListener("click", () => { mark(b.getAttribute(attr)); onPick(b.getAttribute(attr)); }));
  return mark;
}

function mapWidget(root) {
  const pins = [...root.querySelectorAll(".pin")];
  const cards = [...root.querySelectorAll(".stop-card")];
  let current = -1;
  let timer = null;
  const select = (i) => {
    current = i;
    pins.forEach((p, k) => p.classList.toggle("on", k === i));
    cards.forEach((c, k) => c.classList.toggle("on", k === i));
  };
  const tour = () => { select((current + 1) % pins.length); timer = setTimeout(tour, MAP_TOUR_MS); };
  timer = setTimeout(tour, MAP_FIRST_MS);
  pins.forEach((pin, i) => pin.addEventListener("click", () => { clearTimeout(timer); select(i); }));
  return () => clearTimeout(timer);
}

// Tap spots that ride on the rendered bottle, plus edition and side controls.
function labelWidget(root, { beat, getBottle }) {
  const bottle = getBottle();
  if (!bottle) return () => {};
  const layer = root.querySelector(".spots");
  const card = root.querySelector(".spot-card");
  let edition = beat.bottle.edition ?? "a";
  let side = beat.bottle.turn === 180 ? "back" : beat.bottle.turn === 0 ? "front" : "side";
  let spots = [];
  let active = -1;
  let touring = true;
  let timer = null;

  const spotSet = () => (side === "side" ? [] : LABEL_SPOTS[side === "back" ? "back" : edition]);
  const show = (i) => {
    active = i;
    const spot = spotSet()[i];
    card.classList.toggle("on", Boolean(spot));
    if (spot) {
      card.querySelector("b").textContent = spot.title;
      card.querySelector("p").textContent = spot.text;
    }
    spots.forEach((el, k) => el.classList.toggle("on", k === i));
  };
  const build = () => {
    layer.innerHTML = spotSet().map((s, i) =>
      `<button class="spot" style="left:${s.x * 100}%;top:${s.y * 100}%" aria-label="${s.title}">${i + 1}</button>`).join("");
    spots = [...layer.children];
    spots.forEach((el, i) => el.addEventListener("click", () => { touring = false; show(i); }));
    show(-1);
  };
  const tour = () => {
    if (touring && spots.length && layer.classList.contains("live")) show((active + 1) % spots.length);
    timer = setTimeout(tour, SPOT_TOUR_MS);
  };

  const markEdition = segmented(root, "data-edition", (value) => {
    edition = value;
    bottle.setEdition(value);
    build();
  });
  const markTurn = segmented(root, "data-turn", (value) => {
    side = value === "180" ? "back" : value === "0" ? "front" : "side";
    bottle.setState({ ...beat.bottle, turn: Number(value) }, TURN_MS);
    build();
  });
  markEdition(edition);
  markTurn({ front: 0, back: 180 }[side] ?? "");
  build();
  timer = setTimeout(tour, SPOT_TOUR_MS);

  // Keep the spot layer glued to the bottle; show it only when the face is square to the camera.
  const target = () => ({ front: 0, back: 180 })[side];
  const stop = everyFrame(() => {
    const v = bottle.getView();
    const want = target();
    const off = want === undefined ? 999 : Math.abs(((v.angle - want + 540) % 360) - 180);
    layer.style.cssText = `left:${v.x}px;top:${v.y}px;width:${v.w}px;height:${v.h}px`;
    layer.classList.toggle("live", v.settled && off <= SPOT_ANGLE_TOLERANCE);
  });
  return () => { stop(); clearTimeout(timer); };
}

// Then/Now poster: drag the seam, or pick a neighborhood.
function posterWidget(root) {
  const ad = root.querySelector(".ad");
  const pick = (i) => {
    const p = POSTER_PAIRS[i];
    ad.querySelector(".then").style.backgroundImage = `url(${p.then})`;
    ad.querySelector(".now").style.backgroundImage = `url(${p.now})`;
    ad.querySelector(".then-cap").textContent = p.thenCaption;
    ad.querySelector(".now-cap").textContent = p.nowCaption;
  };
  const markPlace = segmented(root, "data-pair", (i) => pick(Number(i)));
  markPlace(0);
  pick(0);

  const setSplit = (fraction) => ad.style.setProperty("--split", `${Math.min(0.95, Math.max(0.05, fraction)) * 100}%`);
  let dragging = false;
  const fromEvent = (e) => {
    const r = ad.getBoundingClientRect();
    setSplit((e.clientX - r.left) / r.width);
  };
  ad.addEventListener("pointerdown", (e) => {
    dragging = true;
    ad.classList.add("grabbed");
    ad.setPointerCapture(e.pointerId);
    fromEvent(e);
  });
  ad.addEventListener("pointermove", (e) => { if (dragging) fromEvent(e); });
  ad.addEventListener("pointerup", () => { dragging = false; });
  return () => {};
}

function tiktokPart(root) {
  const screen = root.querySelector(".tiktok .screen");
  const shots = [...screen.querySelectorAll(".shot")];
  const likes = screen.querySelector(".likes b");
  let i = 0;
  let paused = false;
  let likeCount = 48200;
  let timer = null;
  const showShot = (k) => {
    shots.forEach((s, n) => s.classList.toggle("on", n === k));
    screen.style.setProperty("--progress", (k + 1) / shots.length);
  };
  const step = () => {
    if (!paused) {
      i = (i + 1) % shots.length;
      showShot(i);
      likeCount += 137;
      likes.textContent = `${(likeCount / 1000).toFixed(1)}K`;
    }
    timer = setTimeout(step, SHOT_MS);
  };
  showShot(0);
  timer = setTimeout(step, SHOT_MS);
  screen.addEventListener("click", () => { paused = !paused; screen.classList.toggle("paused", paused); });
  return () => clearTimeout(timer);
}

function instagramPart(root) {
  const screen = root.querySelector(".insta .screen");
  const track = screen.querySelector(".ig-track");
  const dots = [...screen.querySelectorAll(".ig-dots i")];
  const count = dots.length;
  let i = 0;
  let auto = true;
  let timer = null;
  const go = (k) => {
    i = Math.max(0, Math.min(count - 1, k));
    track.style.transform = `translateX(${-i * 100}%)`;
    dots.forEach((d, n) => d.classList.toggle("on", n === i));
  };
  const step = () => { if (auto) go((i + 1) % count); timer = setTimeout(step, IG_STEP_MS); };
  const manual = (k) => { auto = false; go(k); };
  go(0);
  timer = setTimeout(step, IG_STEP_MS);
  screen.querySelector(".ig-prev").addEventListener("click", () => manual(i - 1));
  screen.querySelector(".ig-next").addEventListener("click", () => manual(i + 1));
  let startX = null;
  screen.addEventListener("pointerdown", (e) => { startX = e.clientX; });
  screen.addEventListener("pointerup", (e) => {
    if (startX === null) return;
    const dx = e.clientX - startX;
    startX = null;
    if (Math.abs(dx) > IG_SWIPE_PX) manual(i + (dx < 0 ? 1 : -1));
  });
  return () => clearTimeout(timer);
}

function socialWidget(root) {
  const stops = [tiktokPart(root), instagramPart(root)];
  return () => stops.forEach((stop) => stop());
}

function testsWidget(root) {
  const fill = (lang) => root.querySelectorAll("[data-en]").forEach((el) => { el.textContent = el.dataset[lang]; });
  const mark = segmented(root, "data-lang", fill);
  mark("en");
  fill("en");
  return () => {};
}

const WIDGETS = { map: mapWidget, label: labelWidget, poster: posterWidget, social: socialWidget, tests: testsWidget };

let cleanups = [];

export function startWidgets({ getBottle }) {
  document.addEventListener("beatchange", (e) => {
    cleanups.forEach((stop) => stop());
    cleanups = [];
    const beat = e.detail.beat ?? BEATS[e.detail.index];
    const beatEl = document.querySelector("#beats > section:last-child");
    beatEl?.querySelectorAll("[data-widget]").forEach((el) => {
      const make = WIDGETS[el.dataset.widget];
      if (make) cleanups.push(make(el, { beat, getBottle }));
    });
  });
}
