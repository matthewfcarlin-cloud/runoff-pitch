// The speaker-notes window. The deck opens it with P; both talk over a BroadcastChannel,
// so stepping in either window moves the other. Shows who speaks, the line, the words to
// click after, the next line, live previews and whether the run is on pace.
import { BEATS, beatSeconds } from "./beats.js";

const PREVIEW_WIDTH = 1280;
const PREVIEW_HEIGHT = 720;
const CUE_WORDS = 4;
const ON_PACE_SECONDS = 2;
const HELLO_TIMEOUT_MS = 1200;
const SPEAKER_COLOURS = {
  Beatrice: "#f1c94b", Matthew: "#4fc3c8", Jessy: "#f28c6b", Brian: "#9fd27c", Thomas: "#b9a6ff", All: "#ffffff",
};

const $ = (id) => document.getElementById(id);
const channel = new BroadcastChannel("runoff-deck");
const startOf = (i) => BEATS.slice(0, i).reduce((sum, b) => sum + beatSeconds(b), 0);
const fmt = (s) => `${Math.floor(s / 60)}:${String(Math.floor(s % 60)).padStart(2, "0")}`;
const clampIndex = (i) => Math.min(Math.max(i, 0), BEATS.length - 1);

let index = clampIndex((parseInt(location.hash.slice(1), 10) || 1) - 1);
let timerStart = null;
let connected = false;

function spokenText(beat) {
  return beat?.vo ?? [beat?.text, beat?.sub].filter(Boolean).join(" — ");
}

function cueFor(beat) {
  if (!beat?.vo) return "No script on this slide: click when you're ready.";
  const words = beat.vo.trim().split(/\s+/);
  const tail = words.slice(-CUE_WORDS).join(" ");
  return `Click after “${words.length > CUE_WORDS ? "…" : ""}${tail}”`;
}

function paintWho(el, beat, prefix = "") {
  const who = beat?.say ?? (beat?.extra ? "Appendix" : "");
  el.textContent = `${prefix}${who}`;
  el.style.setProperty("--who", SPEAKER_COLOURS[beat?.say] ?? "#cfd8df");
}

function paintNext() {
  const beat = BEATS[index];
  const next = BEATS[index + 1];
  if (!next) {
    $("nextWho").textContent = "Last slide";
    $("nextLine").textContent = "";
    return;
  }
  const handOff = next.say && next.say !== beat.say;
  paintWho($("nextWho"), next, handOff ? "Next · hand off to " : "Next · ");
  $("nextLine").textContent = spokenText(next);
  if (next.extra && !beat.extra) $("nextLine").textContent = "Appendix starts here. The timed pitch is over.";
}

function setFrame(frame, n) {
  const hash = `#${n + 1}`;
  if (!frame.src) frame.src = `index.html?embed${hash}`;
  else frame.contentWindow?.location.replace(`index.html?embed${hash}`);
}

function paint() {
  const beat = BEATS[index];
  $("count").textContent = `Slide ${index + 1} / ${BEATS.length}${beat.extra ? " · appendix" : ""}`;
  paintWho($("who"), beat);
  $("line").textContent = spokenText(beat);
  $("cue").textContent = cueFor(beat);
  paintNext();
  setFrame($("nowFrame"), index);
  const hasNext = index + 1 < BEATS.length;
  $("end").hidden = hasNext;
  $("nextFrame").hidden = !hasNext;
  if (hasNext) setFrame($("nextFrame"), index + 1);
  history.replaceState(null, "", `#${index + 1}`);
}

function paintTimer() {
  if (timerStart === null) {
    $("elapsed").textContent = "0:00";
    $("pace").textContent = "timer starts on your first click";
    $("pace").dataset.tone = "";
  } else {
    const elapsed = (performance.now() - timerStart) / 1000;
    const beat = BEATS[index];
    const due = startOf(index);
    const gap = elapsed - due - beatSeconds(beat);
    $("elapsed").textContent = fmt(elapsed);
    if (beat.extra) { $("pace").textContent = "appendix"; $("pace").dataset.tone = ""; }
    else if (gap > ON_PACE_SECONDS) { $("pace").textContent = `${Math.round(gap)} s behind`; $("pace").dataset.tone = "late"; }
    else { $("pace").textContent = "on pace"; $("pace").dataset.tone = "ok"; }
  }
  requestAnimationFrame(paintTimer);
}

function step(delta) {
  if (timerStart === null && delta > 0) timerStart = performance.now();
  const next = clampIndex(index + delta);
  if (next === index) return;
  index = next;
  paint();
  channel.postMessage({ type: "goto", index });
}

function wire() {
  channel.onmessage = ({ data }) => {
    if (data?.type !== "at" || !Number.isInteger(data.index)) return;
    connected = true;
    $("offline").hidden = true;
    if (data.index !== index) {
      if (timerStart === null && data.index > index) timerStart = performance.now();
      index = clampIndex(data.index);
      paint();
    }
  };
  window.addEventListener("keydown", (e) => {
    if (["ArrowRight", "PageDown", "Enter", " "].includes(e.key)) { e.preventDefault(); step(1); }
    else if (["ArrowLeft", "PageUp"].includes(e.key)) { e.preventDefault(); step(-1); }
  });
  $("fwd").addEventListener("click", () => step(1));
  $("back").addEventListener("click", () => step(-1));
  $("reset").addEventListener("click", () => { timerStart = null; });
}

function fitPreviews() {
  const fit = () => document.querySelectorAll(".screen").forEach((box) => {
    const frame = box.querySelector("iframe");
    frame.style.transform = `scale(${box.clientWidth / PREVIEW_WIDTH})`;
  });
  new ResizeObserver(fit).observe(document.querySelector(".previews"));
  document.querySelectorAll(".screen iframe").forEach((f) => {
    f.width = PREVIEW_WIDTH;
    f.height = PREVIEW_HEIGHT;
  });
  fit();
}

wire();
fitPreviews();
paint();
paintTimer();
channel.postMessage({ type: "hello" });
setTimeout(() => { if (!connected) $("offline").hidden = false; }, HELLO_TIMEOUT_MS);
