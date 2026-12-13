// Marker doodles that draw themselves on: an underline under headlines, an arrow to the bottle,
// emphasis ticks, a ring round a chip. Each is an SVG stroke with pathLength="1", so CSS can draw any
// of them with the same dash animation (see .doodle in css/doodles.css). One doodle per slide.

const svg = (cls, viewBox, paths, delay) => `
  <svg class="doodle ${cls}" viewBox="${viewBox}" preserveAspectRatio="none" aria-hidden="true" style="--d:${delay}s">
    ${paths.map((d, i) => `<path d="${d}" pathLength="1" style="--k:${i}"/>`).join("")}
  </svg>`;

// A fast marker swoosh with a little flick back at the end.
export const underline = (delay = 0.55) =>
  svg("underline", "0 0 300 30", ["M4 20 C 60 8, 140 26, 210 14 S 290 10, 296 16 M 250 22 C 268 20, 284 22, 296 26"], delay);

// A curved arrow from the words to the bottle.
export const arrow = (delay = 0.7) =>
  svg("arrow", "0 0 200 120", ["M6 96 C 50 20, 120 10, 182 46", "M160 28 L 184 47 L 156 60"], delay);

// Three short strokes radiating from a corner, like a tagger's emphasis marks.
export const ticks = (delay = 0.6) =>
  svg("ticks", "0 0 80 80", ["M10 60 L 26 44", "M34 70 L 40 48", "M6 34 L 28 30"], delay);

// A loose hand-drawn ring that overshoots where it closes.
export const ring = (delay = 0.6) =>
  svg("ring", "0 0 220 90", ["M150 10 C 60 0, 4 22, 10 50 C 16 82, 150 90, 200 62 C 228 44, 206 12, 130 14"], delay);
