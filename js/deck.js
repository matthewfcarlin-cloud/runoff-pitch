// Runs the pitch: one beat on screen at a time, dissolved in, timed to the script.
//
// Space plays and pauses the one-minute run. Arrows, clicks and swipes step by hand.
// C shows rehearsal captions (speaker + line). R goes back to the start. F is full screen.
// P opens the speaker-notes window (presenter.html); it follows this deck and can drive it.
// ?embed is the small live preview the notes window shows: no input, no chrome, follows its #hash.
import { BEATS, TOTAL_SECONDS, beatSeconds } from "./beats.js";
import { renderBeat } from "./slides.js";
import { createShots } from "./shots.js";
import { startWidgets } from "./widgets.js";
import { startReview } from "./review.js";
import { canFlow, clearParts, pairParts, preloadSlides, whenPicturesReady } from "./flow.js";

// How long the outgoing slide stays in the DOM: its own transition plus a frame or two.
const OUT_MS = { cut: 0, fade: 500, spray: 660 };
const SWIPE_DISTANCE_PX = 50;
const HINT_MS = 4000;
const NOTES_WINDOW = "width=1200,height=760";

const params = new URLSearchParams(location.search);
const IS_EMBED = params.has("embed");
// Speaker notes talk to the deck over this channel; previews (embed) stay out of it.
const channel = !IS_EMBED && "BroadcastChannel" in window ? new BroadcastChannel("runoff-deck") : null;

const stageEl = document.getElementById("beats");
const captionEl = document.getElementById("caption");
const clockEl = document.getElementById("clock");
const shots = createShots(document.getElementById("shot"));

const fmt = (s) => `${Math.floor(s / 60)}:${String(Math.floor(s % 60)).padStart(2, "0")}`;
const startOf = (i) => BEATS.slice(0, i).reduce((sum, b) => sum + beatSeconds(b), 0);
const safeLength = (beat) => Math.max(beatSeconds(beat), 0.001);
const shotUrl = (shot) => `assets/bottle/${shot.img}.jpg`;

let index = Math.min(Math.max((parseInt(location.hash.slice(1), 10) || 1) - 1, 0), BEATS.length - 1);
let playing = false;
let beatStart = performance.now();
let pausedAt = 0;
let currentEl = null;

function showCaption(beat) {
  captionEl.innerHTML = "";
  const who = document.createElement("b");
  who.textContent = beat.say ?? "";
  captionEl.append(who, document.createTextNode(beat.vo ?? ""));
}

// Shared parts glide into place and the rest cross-fades (js/flow.js). If steps come faster than the
// glide, the running one jumps to its end and the next starts from there, so slides never pile up.
let flowing = null;

function flowTo(incoming, beat) {
  currentEl = incoming;
  whenPicturesReady(incoming, beat.shot ? [shotUrl(beat.shot)] : []).then(() => {
    if (currentEl !== incoming) return;            // a newer step came in while this one waited
    flowing?.skipTransition();
    pairParts(stageEl.firstElementChild, incoming);
    flowing = document.startViewTransition(() => {
      if (currentEl !== incoming) return;
      stageEl.replaceChildren(incoming);
      shots.show(beat.shot);
      landed(beat);
    });
    // Once it has landed, the slide goes back to being a plain page (names only matter mid-change).
    flowing.finished.finally(() => { if (currentEl === incoming) clearParts(incoming); });
  });
}

function show(next, direction) {
  index = next;
  const beat = BEATS[index];
  const incoming = renderBeat(beat);
  if (currentEl && canFlow() && document.visibilityState === "visible") flowTo(incoming, beat);
  else dissolveTo(incoming, beat, direction);
  showCaption(beat);
  beatStart = performance.now();
  pausedAt = 0;
  history.replaceState(null, "", `${location.search}#${index + 1}`);
  channel?.postMessage({ type: "at", index });
}

// Tells the widgets (poster, socials, map, label callouts) and the review bar that a slide is now on
// the page. Flowing slides land a moment after they're chosen, so this waits for the slide itself.
function landed(beat) {
  document.dispatchEvent(new CustomEvent("beatchange", { detail: { index: BEATS.indexOf(beat), beat } }));
}

// Without View Transitions: one quiet dissolve (or the beat's own "spray" / "cut").
function dissolveTo(incoming, beat, direction) {
  // Stepping back always dissolves; forward uses the beat's own entrance (fade unless it says spray or cut).
  const style = direction < 0 ? "fade" : (beat.in in OUT_MS ? beat.in : "fade");
  incoming.classList.add(`in-${style}`);

  // Fast stepping: anything still leaving from an earlier change goes at once, so slides never stack up.
  [...stageEl.children].forEach((el) => { if (el !== currentEl) el.remove(); });
  if (currentEl) {
    const outgoing = currentEl;
    outgoing.classList.add(`out-${style}`);
    outgoing.inert = true;
    if (OUT_MS[style]) setTimeout(() => outgoing.remove(), OUT_MS[style]);
    else outgoing.remove();
  }
  stageEl.append(incoming);
  currentEl = incoming;
  shots.show(beat.shot);
  landed(beat);
}

function openNotes() {
  const url = new URL("presenter.html", location.href);
  url.search = "";
  url.hash = String(index + 1);
  window.open(url.href, "runoff-notes", NOTES_WINDOW);
}

function wireNotes() {
  if (!channel) return;
  channel.onmessage = ({ data }) => {
    if (data?.type === "hello") channel.postMessage({ type: "at", index });
    else if (data?.type === "go" && (data.delta === 1 || data.delta === -1)) go(data.delta);
    else if (data?.type === "goto" && Number.isInteger(data.index) && data.index >= 0 && data.index < BEATS.length) {
      if (data.index !== index) show(data.index, data.index > index ? 1 : -1);
    }
  };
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
  clockEl.textContent = `${fmt(startOf(index) + Math.min(elapsed, length))} / ${fmt(TOTAL_SECONDS)}`;
  if (playing && elapsed >= length) {
    // The run ends at the last timed beat; extras (the checklist) are for browsing afterwards.
    if (BEATS[index + 1]?.extra) setPlaying(false);
    else go(1);
  }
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
    else if (e.key === "p" || e.key === "P") openNotes();
    else if (e.key === "f" || e.key === "F") document.fullscreenElement ? document.exitFullscreen() : document.documentElement.requestFullscreen();
  });

  stageEl.addEventListener("click", (e) => {
    go(e.clientX < window.innerWidth / 3 ? -1 : 1);
  });

  let touchX = null;
  stageEl.addEventListener("touchstart", (e) => { touchX = e.touches[0].clientX; }, { passive: true });
  stageEl.addEventListener("touchend", (e) => {
    if (touchX === null) return;
    const dx = e.changedTouches[0].clientX - touchX;
    touchX = null;
    if (Math.abs(dx) > SWIPE_DISTANCE_PX) go(dx < 0 ? 1 : -1);
  });
  window.addEventListener("hashchange", () => {
    const wanted = (parseInt(location.hash.slice(1), 10) || 1) - 1;
    if (wanted >= 0 && wanted < BEATS.length && wanted !== index) show(wanted, wanted > index ? 1 : -1);
  });
}

function wireEmbed() {
  window.addEventListener("hashchange", () => {
    const wanted = (parseInt(location.hash.slice(1), 10) || 1) - 1;
    if (wanted >= 0 && wanted < BEATS.length && wanted !== index) show(wanted, 1);
  });
}

async function boot() {
  document.body.classList.toggle("embed", IS_EMBED);
  if (IS_EMBED) wireEmbed();
  else { wireInput(); wireNotes(); }
  startWidgets({ spotsLayer: shots.spotsLayer });
  await document.fonts.ready;
  show(index, 1);
  document.body.classList.add("ready");
  preloadSlides(BEATS.map(renderBeat), BEATS.filter((b) => b.shot).map((b) => shotUrl(b.shot)));
  if (IS_EMBED) return;
  setTimeout(() => document.body.classList.add("hint-gone"), HINT_MS);
  startReview();
  requestAnimationFrame(tick);
}

boot();
