// The bottle, as product photos. One fixed layer under the slides holds the current shot on a studio
// backdrop that matches the photos. Between beats the shot glides to its new place and size and
// cross-fades when the photo changes, so the bottle feels like one object rather than a new picture
// every slide. The label callouts (widgets.js) sit in the same frame, so they move with it.

const SHOT_FOLDER = "assets/bottle";
const FADE_MS = 700;

export function createShots(root) {
  const frame = root.querySelector(".shot-frame");
  const spots = frame.querySelector(".spots");
  let currentImg = null;

  function swapTo(name) {
    const img = new Image();
    img.className = "shot-img";
    img.alt = "";
    img.decoding = "async";
    img.src = `${SHOT_FOLDER}/${name}.jpg`;
    img.dataset.name = name;
    frame.insertBefore(img, spots);
    const old = currentImg;
    currentImg = img;
    if (old) setTimeout(() => old.remove(), FADE_MS);
  }

  // shot: { img, x, size } or undefined to hide the layer.
  function show(shot) {
    root.classList.toggle("on", Boolean(shot));
    if (!shot) return;
    root.style.setProperty("--x", shot.x ?? 0);
    root.style.setProperty("--size", shot.size ?? 0.94);
    if (currentImg?.dataset.name !== shot.img) swapTo(shot.img);
  }

  return { show, spotsLayer: spots };
}
