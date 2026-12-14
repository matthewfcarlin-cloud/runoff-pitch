// Slide changes that flow instead of cutting, using the browser's View Transitions. The bottle layer,
// the backdrop and the slide's contents blend as separate layers (see css/flow.css), so a mural melts
// into the next mural and the bare wall never shows through; the yellow bar and the wordmark glide from
// where they were to where they land. A headline, sub-line or date chip that the last slide also had
// appears already in place instead of re-spraying, so consecutive slides don't repeat the same entrance.
// Browsers without View Transitions (and reduced motion) keep the plain dissolve in deck.js.

// [name, how to find it on a slide]. Each name is used on at most one element per slide.
// "slide" is the whole slide; the backdrop, bar and wordmark inside it travel on their own.
const PARTS = [
  ["slide", (el) => el],
  ["backdrop", (el) => el.querySelector(":scope > .bg")],
  ["bar", (el) => el.querySelector(".head .bar")],
  ["wordmark", (el) => el.querySelector(".wordmark")],
];
// Parts that, when both slides have them, show up already in place instead of animating in again.
const CARRY = [".head", ".sub", ".chip"];

const reducedMotion = matchMedia("(prefers-reduced-motion: reduce)");
// A change waits at most this long for the next slide's pictures, so the glide never blends into a blank.
const IMAGE_WAIT_MS = 120;
const BG_URL = /url\(["']?([^"')]+)["']?\)/g;
const decoded = new Map();

export const canFlow = () => typeof document.startViewTransition === "function" && !reducedMotion.matches;

// Names the matching parts on both slides; marks the incoming copies that carry over.
export function pairParts(outgoing, incoming) {
  for (const [name, find] of PARTS) {
    const from = outgoing ? find(outgoing) : null;
    const to = find(incoming);
    if (from) from.style.viewTransitionName = name;
    if (to) to.style.viewTransitionName = name;
  }
  for (const sel of CARRY) {
    const to = incoming.querySelector(sel);
    if (to && outgoing?.querySelector(sel)) to.dataset.carry = "";
  }
}

export function clearParts(el) {
  for (const node of [el, ...el.querySelectorAll("[style*='view-transition-name']")]) node.style.viewTransitionName = "";
}

// Every picture a slide uses: <img> sources and inline background images.
function imagesIn(el) {
  const urls = [...el.querySelectorAll("img[src]")].map((img) => img.getAttribute("src"));
  for (const node of [el, ...el.querySelectorAll("[style*='url(']")]) {
    for (const m of (node.getAttribute("style") ?? "").matchAll(BG_URL)) urls.push(m[1]);
  }
  return urls;
}

function decode(url) {
  if (!decoded.has(url)) {
    const img = new Image();
    img.src = url;
    decoded.set(url, img.decode().catch(() => {}));
  }
  return decoded.get(url);
}

// Resolves once the slide's pictures (and its bottle photo) are decoded, or after IMAGE_WAIT_MS.
export function whenPicturesReady(el, extra = []) {
  const all = Promise.all([...imagesIn(el), ...extra].map(decode));
  return Promise.race([all, new Promise((r) => setTimeout(r, IMAGE_WAIT_MS))]);
}

// Warms every slide's pictures in the background, one slide at a time, in order.
export async function preloadSlides(slides, extra = []) {
  await Promise.all(extra.map(decode));
  for (const el of slides) await Promise.all(imagesIn(el).map(decode));
}
