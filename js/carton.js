// The RUNOFF carton: a Blender-rendered turntable (one picture every 5 degrees) drawn onto the
// #bottle canvas. It shows the nearest rendered angle (blending two would double the lettering),
// floats gently while idle, and you can drag it to spin.
//
// Re-render the frames with ~/rerun-pitch/carton/clear_carton.py (turntable mode), then convert
// them to assets/carton/<edition>/NNN.webp. deck.js only calls createBottle(), setState() and
// render(), so another edition or a new bottle is just a new folder of frames.

const FRAMES = 72;
const DEG_PER_FRAME = 360 / FRAMES;
const FRAME_ASPECT = 720 / 900;          // width / height of a rendered frame
const IDLE_FLOAT = 0.008;               // fraction of the screen height
const IDLE_PERIOD_MS = 4200;
const DRAG_DEG_PER_PX = 0.5;
const DRAG_THRESHOLD_PX = 6;
const ENTRANCE_SPIN_DEG = 360;
const PORTRAIT_SIZE = 0.66;        // frame height as a fraction of the screen
const PORTRAIT_CENTRE_Y = 0.32;    // frame centre, as a fraction of the screen height
const DEFAULT_POSE = { turn: 0, x: 0, size: 0.8 };

const easeInOutCubic = (t) => (t < 0.5 ? 4 * t * t * t : 1 - (-2 * t + 2) ** 3 / 2);
const easeOutBack = (t) => 1 + 2.2 * (t - 1) ** 3 + 1.2 * (t - 1) ** 2;
const lerp = (a, b, k) => a + (b - a) * k;
const mod = (v, n) => ((v % n) + n) % n;

function loadFrames(edition) {
  const frames = new Array(FRAMES).fill(null);
  const load = (i) => new Promise((resolve) => {
    const img = new Image();
    img.decoding = "async";
    img.onload = () => { frames[i] = img; resolve(); };
    img.onerror = () => { console.error(`Carton frame ${i} didn't load.`); resolve(); };
    img.src = `assets/carton/${edition}/${String(i).padStart(3, "0")}.webp`;
  });
  // The front first, so the deck can start; the rest fill in behind it.
  const first = load(0);
  first.then(() => { for (let i = 1; i < FRAMES; i++) load(i); });
  return { frames, first };
}

// Nearest loaded frame to i, searching outwards, so a half-loaded turntable still draws something.
function nearestLoaded(frames, i) {
  for (let step = 0; step < FRAMES / 2; step++) {
    const a = frames[mod(i + step, FRAMES)];
    if (a) return a;
    const b = frames[mod(i - step, FRAMES)];
    if (b) return b;
  }
  return null;
}

// On a portrait screen (a phone) the bottle sits centred in the top half, clear of the text below it.
function fitToScreen(pose) {
  if (window.innerWidth >= window.innerHeight) return { size: pose.size, x: pose.x, centreY: 0.5 };
  return { size: Math.min(pose.size, PORTRAIT_SIZE), x: 0, centreY: PORTRAIT_CENTRE_Y };
}

function wireDrag(canvas, state) {
  let start = null;
  let suppressClick = false;
  window.addEventListener("pointerdown", (e) => {
    if (!canvas.classList.contains("on") || e.target.closest("button, textarea, input, #review")) return;
    start = { x: e.clientX, drag: state.drag };
  });
  window.addEventListener("pointermove", (e) => {
    if (!start) return;
    const dx = e.clientX - start.x;
    if (Math.abs(dx) > DRAG_THRESHOLD_PX) state.dragging = true;
    if (state.dragging) state.drag = start.drag - dx * DRAG_DEG_PER_PX;
  });
  window.addEventListener("pointerup", () => {
    suppressClick = state.dragging;
    state.dragging = false;
    start = null;
  });
  // A drag shouldn't also count as a click that changes the slide.
  window.addEventListener("click", (e) => {
    if (!suppressClick) return;
    suppressClick = false;
    e.stopPropagation();
  }, true);
}

export async function createBottle(canvas, { edition = "a" } = {}) {
  const ctx = canvas.getContext("2d");
  const editions = {};
  const framesFor = (name) => (editions[name] ??= loadFrames(name));
  let current = framesFor(edition);
  await current.first;
  if (!current.frames[0]) throw new Error("The carton's front frame didn't load.");
  let view = { x: 0, y: 0, w: 0, h: 0, angle: 0, settled: false };

  const state = { drag: 0, dragging: false };
  let from = { ...DEFAULT_POSE, opacity: 1 };
  let to = { ...from };
  let moveStart = 0;
  let moveMs = 1;
  let entrance = false;

  function resize() {
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    canvas.width = Math.round(window.innerWidth * dpr);
    canvas.height = Math.round(window.innerHeight * dpr);
  }

  function currentPose(now) {
    const t = Math.min(1, (now - moveStart) / moveMs);
    const k = entrance ? easeOutBack(t) : easeInOutCubic(t);
    return {
      turn: lerp(from.turn, to.turn, entrance ? easeInOutCubic(t) : k),
      x: lerp(from.x, to.x, k),
      size: lerp(from.size, to.size, k),
      opacity: lerp(from.opacity, to.opacity, Math.min(1, t * 2.5)),
    };
  }

  function setState(target, ms, { fromFlat = false } = {}) {
    const now = performance.now();
    const pose = { ...DEFAULT_POSE, ...target, opacity: 1 };
    const here = currentPose(now);
    // Take the short way round, and fold any drag into the start so nothing jumps.
    const startTurn = here.turn + state.drag;
    state.drag = 0;
    entrance = fromFlat;
    from = fromFlat
      ? { ...pose, turn: pose.turn - ENTRANCE_SPIN_DEG, size: pose.size * 1.5, opacity: 0 }
      : { ...here, turn: pose.turn + (mod(startTurn - pose.turn + 180, 360) - 180) };
    to = pose;
    moveStart = now;
    moveMs = Math.max(1, ms);
  }

  function render(now) {
    const pose = currentPose(now);
    const angle = mod(pose.turn + state.drag, 360);
    const frame = nearestLoaded(current.frames, Math.round(angle / DEG_PER_FRAME));
    const float = Math.sin(now / IDLE_PERIOD_MS * Math.PI * 2) * IDLE_FLOAT * canvas.height;

    const { size, x: offsetX, centreY } = fitToScreen(pose);
    const h = canvas.height * size;
    const w = h * FRAME_ASPECT;
    const x = canvas.width / 2 + offsetX * canvas.width - w / 2;
    const y = centreY * canvas.height - h / 2 + float;

    ctx.clearRect(0, 0, canvas.width, canvas.height);
    ctx.globalAlpha = pose.opacity;
    if (frame) ctx.drawImage(frame, x, y, w, h);
    ctx.globalAlpha = 1;

    const scale = canvas.width / window.innerWidth;
    const settled = now - moveStart >= moveMs && !state.dragging && Math.abs(state.drag) < 1;
    view = { x: x / scale, y: y / scale, w: w / scale, h: h / scale, angle, settled };
  }

  // Swaps the label edition; frames load in the background and the old ones show until they do.
  async function setEdition(name) {
    const next = framesFor(name);
    await next.first;
    if (next.frames[0]) current = next;
  }

  resize();
  wireDrag(canvas, state);
  // getView: where the frame is on screen (CSS px) and its angle, for the label's tap spots.
  return { setState, setEdition, getView: () => view, resize, render };
}
