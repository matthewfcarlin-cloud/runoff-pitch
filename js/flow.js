// Slide changes that flow instead of cutting. Uses the browser's View Transitions: the parts two
// slides have in common (backdrop, the yellow bar, the headline, the paper bill, the year chip,
// the wordmark...) are given the same name on both, so the browser glides each one from its old
// place and size to its new one while the colours blend. Everything else cross-fades underneath.
// A part that carries over skips its own entrance animation, so headlines don't re-spray every slide.
// Browsers without View Transitions (and reduced motion) keep the plain dissolve in deck.js.

// [name, how to find it on a slide]. Each name is used on at most one element per slide.
const PARTS = [
  ["backdrop", (el) => el.querySelector(":scope > .bg")],
  ["card", (el) => (el.matches(".k-mural") ? el.querySelector(":scope > .left") : null)],
  ["bar", (el) => el.querySelector(".head .bar")],
  ["headline", (el) => el.querySelector(".head h2")],
  ["underline", (el) => el.querySelector(".head .doodle.underline")],
  ["sub", (el) => el.querySelector(".sub")],
  ["chip", (el) => el.querySelector(".chip")],
  ["wordmark", (el) => el.querySelector(".wordmark")],
  ["stencil", (el) => el.querySelector(".stencil")],
];
// The backdrop keeps its own motion (the slow zoom on murals) even when it carries over.
const KEEPS_ENTRANCE = new Set(["backdrop"]);

const reducedMotion = matchMedia("(prefers-reduced-motion: reduce)");
// A change waits at most this long for the next slide's pictures, so the glide never blends into a blank.
const IMAGE_WAIT_MS = 320;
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
    if (from && to && !KEEPS_ENTRANCE.has(name)) to.dataset.carry = "";
  }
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

// Resolves once the slide's pictures are decoded, or after IMAGE_WAIT_MS, whichever is first.
export function whenPicturesReady(el) {
  const all = Promise.all(imagesIn(el).map(decode));
  return Promise.race([all, new Promise((r) => setTimeout(r, IMAGE_WAIT_MS))]);
}

// Warms every slide's pictures in the background, one slide at a time, in order.
export async function preloadSlides(slides) {
  for (const el of slides) await Promise.all(imagesIn(el).map(decode));
}
