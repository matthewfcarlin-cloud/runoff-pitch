// Runs the pitch: one beat on screen at a time, swiped in, timed to the script.
//
// Space plays and pauses the one-minute run. Arrows, clicks and swipes step by hand.
// C shows rehearsal captions (speaker + line). R goes back to the start. F is full screen.
import { BEATS, TOTAL_SECONDS, beatSeconds } from "./beats.js";
import { renderBeat } from "./slides.js";
import { createBottle } from "./carton.js";
import { startWidgets } from "./widgets.js";
import { startReview } from "./review.js";

const SWIPE_MS = 560;
const WRAP_MS = 1900;
const BOTTLE_MOVE_MS = 1000;
const DEFAULT_EDITION = "a";
const SWIPE_DISTANCE_PX = 50;
const HINT_MS = 4000;

const stageEl = document.getElementById("beats");
const barsEl = document.getElementById("bars");
const captionEl = document.getElementById("caption");
const clockEl = document.getElementById("clock");
const canvas = document.getElementById("bottle");

const hasBottle = (beat) => Boolean(beat?.bottle);
const fmt = (s) => `${Math.floor(s / 60)}:${String(Math.floor(s % 60)).padStart(2, "0")}`;
const startOf = (i) => BEATS.slice(0, i).reduce((sum, b) => sum + beatSeconds(b), 0);
const safeLength = (beat) => Math.max(beatSeconds(beat), 0.001);

let index = Math.min(Math.max((parseInt(location.hash.slice(1), 10) || 1) - 1, 0), BEATS.length - 1);
let playing = false;
let beatStart = performance.now();
let pausedAt = 0;
let bottle = null;
let currentEl = null;

function buildBars() {
  barsEl.innerHTML = BEATS.map((b) => `<i style="flex:${beatSeconds(b).toFixed(2)}"><b></b></i>`).join("");
}

function paintBars(fraction) {
  [...barsEl.children].forEach((bar, i) => {
    const fill = i < index ? 1 : i > index ? 0 : fraction;
    bar.firstElementChild.style.transform = `scaleX(${fill})`;
  });
}

function showCaption(beat) {
  captionEl.innerHTML = "";
  const who = document.createElement("b");
  who.textContent = beat.say ?? "";
  captionEl.append(who, document.createTextNode(beat.vo ?? ""));
}

function moveBottle(prev, beat, direction) {
  canvas.classList.toggle("on", hasBottle(beat));
  if (!bottle || !hasBottle(beat)) return;
  const wrapping = beat.id === "wrap" && direction > 0 && !hasBottle(prev);
  bottle.setEdition(beat.bottle.edition ?? DEFAULT_EDITION);
  bottle.setState(beat.bottle, wrapping ? WRAP_MS : BOTTLE_MOVE_MS, { fromFlat: wrapping });
}

function show(next, direction) {
  const prev = BEATS[index];
  index = next;
  const beat = BEATS[index];
  const incoming = renderBeat(beat);
  const style = direction < 0 ? "swipe" : beat.in ?? "swipe";
  incoming.classList.add(`in-${style}`, direction < 0 ? "back" : "fwd");

  if (currentEl) {
    const outgoing = currentEl;
    outgoing.classList.add(`out-${style}`, direction < 0 ? "back" : "fwd");
    setTimeout(() => outgoing.remove(), style === "cut" ? 0 : SWIPE_MS);
  }
  stageEl.append(incoming);
  currentEl = incoming;

  moveBottle(prev, beat, direction);
  showCaption(beat);
  beatStart = performance.now();
  pausedAt = 0;
  history.replaceState(null, "", `${location.search}#${index + 1}`);
  document.dispatchEvent(new CustomEvent("beatchange", { detail: { index, beat } }));
}

function go(delta) {
  const next = index + delta;
  if (next < 0 || next >= BEATS.length) {
    if (next >= BEATS.length) setPlaying(false);
    return;
  }
  show(next, delta);
}

function setPlaying(on) {
  if (on === playing) return;
  playing = on;
  document.body.classList.toggle("playing", on);
  if (on) beatStart = performance.now() - pausedAt * 1000;
  else pausedAt = (performance.now() - beatStart) / 1000;
}

function restart() {
  setPlaying(false);
  currentEl?.remove();
  currentEl = null;
  index = 0;
  show(0, 1);
}

function tick(now) {
  const beat = BEATS[index];
  const length = safeLength(beat);
  const elapsed = playing ? (now - beatStart) / 1000 : pausedAt;
  paintBars(Math.min(1, elapsed / length));
  clockEl.textContent = `${fmt(startOf(index) + Math.min(elapsed, length))} / ${fmt(TOTAL_SECONDS)}`;
  if (playing && elapsed >= length) {
    // The run ends at the last timed beat; extras (the checklist) are for browsing afterwards.
    if (BEATS[index + 1]?.extra) setPlaying(false);
    else go(1);
  }
  if (bottle && hasBottle(beat)) bottle.render(now);
  requestAnimationFrame(tick);
}

const isTyping = (e) => e.target.closest?.("textarea, input, [contenteditable]");

function wireInput() {
  window.addEventListener("keydown", (e) => {
    if (isTyping(e)) return;
    if (e.key === " ") { e.preventDefault(); setPlaying(!playing); }
    else if (["ArrowRight", "PageDown", "Enter"].includes(e.key)) { e.preventDefault(); go(1); }
    else if (["ArrowLeft", "PageUp"].includes(e.key)) { e.preventDefault(); go(-1); }
    else if (e.key === "c" || e.key === "C") document.body.classList.toggle("captions");
    else if (e.key === "r" || e.key === "R") restart();
    else if (e.key === "f" || e.key === "F") document.fullscreenElement ? document.exitFullscreen() : document.documentElement.requestFullscreen();
  });

  // Taps on a slide's interactive parts ([data-tap]) pause the run instead of changing the slide.
  const onWidget = (e) => e.target.closest?.("[data-tap]");
  stageEl.addEventListener("click", (e) => {
    if (onWidget(e)) { setPlaying(false); return; }
    go(e.clientX < window.innerWidth / 3 ? -1 : 1);
  });

  let touchX = null;
  stageEl.addEventListener("touchstart", (e) => { touchX = onWidget(e) ? null : e.touches[0].clientX; }, { passive: true });
  stageEl.addEventListener("touchend", (e) => {
    if (touchX === null) return;
    const dx = e.changedTouches[0].clientX - touchX;
    touchX = null;
    if (Math.abs(dx) > SWIPE_DISTANCE_PX) go(dx < 0 ? 1 : -1);
  });
  window.addEventListener("resize", () => bottle?.resize());
  window.addEventListener("hashchange", () => {
    const wanted = (parseInt(location.hash.slice(1), 10) || 1) - 1;
    if (wanted >= 0 && wanted < BEATS.length && wanted !== index) show(wanted, wanted > index ? 1 : -1);
  });
}

async function boot() {
  buildBars();
  wireInput();
  startWidgets({ getBottle: () => bottle, setPlaying });
  await document.fonts.ready;
  try {
    bottle = await createBottle(canvas, { edition: DEFAULT_EDITION });
  } catch (error) {
    console.error("The 3D bottle couldn't load; the deck runs without it.", error);
  }
  show(index, 1);
  document.body.classList.add("ready");
  setTimeout(() => document.body.classList.add("hint-gone"), HINT_MS);
  startReview();
  requestAnimationFrame(tick);
}

boot();
