// The whole pitch, one entry per swipe. This is the file to edit for words, order and timing.
//
//   kind   which layout draws the beat (see js/slides.js)
//   vo     what the speaker says during this beat; the beat lasts as long as these words take
//   say    who says it (shown in the rehearsal captions and the review bar)
//   hold   extra seconds to stay after the words, or a fixed length when there are no words
//   in     how the beat arrives: "swipe" (default), "cut" or "spray"
//   bottle where the 3D bottle sits: x across the screen, dist from camera, yaw turn in radians
//          (about 7.6 shows the RUNOFF side, 5.6 the mural, 3.14 the back), label = which mural
//
// Speakers are placeholders until the group splits the script.

export const WORDS_PER_SECOND = 2.8;
export const MIN_BEAT_SECONDS = 1.3;

export const BEATS = [
  // ── Who we are ──────────────────────────────────────────────
  { id: "team", kind: "tag", say: "Matthew", vo: "Hi everyone, we're Group 4:",
    text: "GROUP 4" },
  { id: "names", kind: "names", say: "Matthew", vo: "Beatrice, Matthew, Jesse, Thomas, and Brian.",
    names: ["Beatrice", "Matthew", "Jesse", "Thomas", "Brian"] },

  // ── Water has been everywhere ───────────────────────────────
  { id: "oldest", kind: "wall", say: "Matthew", vo: "Water is the oldest thing we share.",
    text: "Water is the oldest thing we share." },
  { id: "trex", kind: "mural", img: "trex", say: "Matthew", vo: "The same water has moved through dinosaurs,",
    tag: "65 million years ago" },
  { id: "nile", kind: "mural", img: "nile", say: "Matthew", vo: "ancient cities,",
    tag: "1450 BC" },
  { id: "la1930", kind: "mural", img: "la1930", say: "Matthew", vo: "and every generation of Angelenos,",
    tag: "LA River, 1931" },
  { id: "today", kind: "mural", img: "today", still: true, say: "Matthew", vo: "and it's still here.",
    tag: "Today" },

  // ── The wall becomes the bottle ─────────────────────────────
  { id: "wrap", kind: "stage", in: "cut", say: "Jesse", vo: "That's the idea behind RUNOFF,", hold: 0.4,
    bottle: { morph: 1, dist: 3.4, x: 0, yaw: 7.6, label: "today" } },
  { id: "name", kind: "wordmark", say: "Jesse", vo: "our reclaimed drinking water,",
    bottle: { morph: 1, dist: 3.8, x: 0.9, yaw: 7.6, label: "today" } },
  { id: "chapter", kind: "stage", say: "Jesse", vo: "and the newest chapter in water's story.",
    text: "The newest chapter.",
    bottle: { morph: 1, dist: 3.0, x: 0.62, yaw: 7.2, label: "trex" } },

  // ── The bottle ──────────────────────────────────────────────
  { id: "museum", kind: "stage", say: "Jesse", vo: "Our campaign borrows from museum design.",
    text: "A museum you can drink.",
    bottle: { morph: 1, dist: 2.9, x: 0.55, yaw: 5.7, label: "trex" } },
  { id: "frame", kind: "stage", say: "Jesse", vo: "Every bottle works like a small gallery frame.",
    text: "Every bottle is a frame.",
    bottle: { morph: 1, dist: 2.5, x: 0.45, yaw: 5.7, label: "nile" } },
  { id: "history", kind: "stage", say: "Jesse", vo: "It holds an artwork from history, from Egyptian farmers on the Nile",
    text: "Edition 01 · The Nile",
    bottle: { morph: 1, dist: 2.5, x: 0.45, yaw: 5.5, label: "nile" } },
  { id: "neighbors", kind: "stage", say: "Jesse", vo: "to Angelenos photographed in their own neighborhoods,",
    text: "Edition 04 · Your block",
    bottle: { morph: 1, dist: 2.5, x: 0.45, yaw: 5.6, label: "today" } },
  { id: "back", kind: "stage", say: "Jesse", vo: "and the back shows where that drop has been.",
    text: "The back: where it's been.",
    bottle: { morph: 1, dist: 2.7, x: 0.45, yaw: 3.14, label: "today" } },

  // ── The campaign ────────────────────────────────────────────
  { id: "poster", kind: "poster", say: "Thomas", vo: "Then Now posters,",
    then: "nile", now: "today", hold: 0.6 },
  { id: "tiktok", kind: "phone", say: "Thomas", vo: "a TikTok that follows one drop through art history,",
    reel: ["trex", "nile", "la1930", "today"] },
  { id: "fountain", kind: "photo", img: "fountain", say: "Thomas", vo: "and gold frames around drinking fountains across LA",
    tag: "MacArthur Park" },
  { id: "line", kind: "wall", say: "Thomas", vo: "all carry one line:", text: "One line." },
  { id: "everydrop", kind: "spray", in: "spray", say: "Thomas", vo: "Every drop has been somewhere.", hold: 0.5,
    text: "Every drop has been somewhere." },

  // ── Trust ───────────────────────────────────────────────────
  { id: "trust", kind: "wall", say: "Beatrice", vo: "We know trust has to be earned, especially in communities that public agencies have let down.",
    text: "Trust is earned." },
  { id: "tests", kind: "qr", say: "Beatrice", vo: "So every bottle links to live test results,",
    text: "Scan it. See today's test." },
  { id: "popup", kind: "mural", img: "la1930", say: "Beatrice", vo: "and local leaders host our pop-up Museum of Water.",
    text: "Pop-up Museum of Water", sub: "Hosted by neighbors, not agencies." },

  // ── Close ───────────────────────────────────────────────────
  { id: "close", kind: "close", in: "spray", say: "Brian", vo: "RUNOFF. You're already drinking a rerun.", hold: 0.8,
    text: "You're already drinking a rerun." },
];

export const MURALS = {
  trex: "assets/murals/trex.jpg",
  nile: "assets/murals/nile.jpg",
  la1930: "assets/murals/la1930.jpg",
  today: "assets/murals/today.jpg",
  fountain: "assets/murals/fountain.jpg",
  wall: "assets/murals/wall.jpg",
};

export const STICKER = { line1: "LAST SEEN:", line2: "La Brea, 10,000 BC" };

const wordCount = (s) => (s ? s.trim().split(/\s+/).length : 0);

export function beatSeconds(beat) {
  const spoken = wordCount(beat.vo) / WORDS_PER_SECOND;
  return Math.max(MIN_BEAT_SECONDS, spoken) + (beat.hold ?? 0);
}

export const TOTAL_SECONDS = BEATS.reduce((sum, b) => sum + beatSeconds(b), 0);
