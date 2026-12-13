// The whole pitch, one entry per swipe. This is the file to edit for words, order and timing.
//
//   kind   which layout draws the beat (see js/slides.js)
//   vo     what the speaker says during this beat; the beat lasts as long as these words take
//   say    who says it (shown in the rehearsal captions and the review bar)
//   hold   extra seconds to stay after the words, or a fixed length when there are no words
//   in     how the beat arrives: "swipe" (default), "cut", "spray" or "brush" (paint strokes wipe the screen; used to open a section)
//   bottle where the carton sits: turn in degrees (0 = the RUNOFF front, 90 = its right side,
//          180 = the back), x = sideways shift as a fraction of the screen width (0 = centre),
//          size = its height as a fraction of the screen height. Viewers can also drag it to spin.
//   deliverable  which of the prompt's required pieces the beat shows (a small tag, top left)
//   widget motion that plays on the beat by itself, e.g. "label" for numbered callouts on the bottle
//   spots  with widget "label": which LABEL_SPOTS to call out, in order (default: all of them)
//   extra  shown after the pitch: not timed, and the run stops before it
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
  { id: "oldest", kind: "wall", in: "brush", say: "Matthew", vo: "Water is the oldest thing we share.",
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
    bottle: { turn: 0, x: 0, size: 1.01 } },
  { id: "name", kind: "wordmark", say: "Jesse", vo: "our reclaimed drinking water,", deliverable: "Title treatment",
    bottle: { turn: -20, x: 0.24, size: 0.96 } },
  { id: "chapter", kind: "stage", say: "Jesse", vo: "and the newest chapter in water's story.",
    text: "The newest chapter.",
    bottle: { turn: 25, x: 0.18, size: 0.98 } },

  // ── The bottle ──────────────────────────────────────────────
  { id: "museum", kind: "stage", in: "brush", say: "Jesse", vo: "Our campaign borrows from museum design.",
    text: "A museum you can drink.",
    bottle: { turn: -15, x: 0.18, size: 1.01 } },
  { id: "frame", kind: "stage", say: "Jesse", vo: "Every bottle works like a small gallery frame.",
    text: "Every bottle is a frame.", deliverable: "Label", widget: "label", spots: [0, 4],
    bottle: { turn: 0, x: 0.18, size: 1.08, edition: "a" } },
  { id: "history", kind: "stage", say: "Jesse", vo: "It holds an artwork from history, from Egyptian farmers on the Nile",
    text: "Collect the series.", deliverable: "Label", widget: "label", spots: [1, 2],
    bottle: { turn: 0, x: 0.18, size: 1.08, edition: "b" } },
  { id: "neighbors", kind: "stage", say: "Jesse", vo: "to Angelenos photographed in their own neighborhoods,",
    text: "From the Nile to your block.", deliverable: "Label", widget: "label", spots: [3, 4],
    bottle: { turn: 0, x: 0.18, size: 1.08, edition: "b" } },
  { id: "back", kind: "stage", say: "Jesse", vo: "and the back shows where that drop has been.",
    text: "The back: where it's been.", deliverable: "Label", widget: "label",
    bottle: { turn: 180, x: 0.18, size: 1.06 } },

  // ── The campaign ────────────────────────────────────────────
  { id: "poster", kind: "poster", in: "brush", say: "Thomas", vo: "Then Now posters,", hold: 0.6, deliverable: "Print ad",
    text: "Different generations. Same water." },
  { id: "tiktok", kind: "social", say: "Thomas", vo: "a TikTok and an Instagram series that follow one drop through art history,",
    deliverable: "Social ads × 2" },
  { id: "fountain", kind: "map", say: "Thomas", vo: "and gold frames around drinking fountains across LA",
    text: "Gold frames across LA.", deliverable: "Guerrilla" },
  { id: "line", kind: "wall", say: "Thomas", vo: "all carry one line:", text: "One line." },
  { id: "everydrop", kind: "spray", in: "spray", say: "Thomas", vo: "Every drop has been somewhere.", hold: 0.5,
    text: "Every drop has been somewhere." },

  // ── Trust ───────────────────────────────────────────────────
  { id: "trust", kind: "wall", in: "brush", say: "Beatrice", vo: "We know trust has to be earned, especially in communities that public agencies have let down.",
    text: "Trust is earned." },
  { id: "tests", kind: "qr", say: "Beatrice", vo: "So every bottle links to live test results,",
    text: "Scan it. See today's test.", deliverable: "Trust" },
  { id: "popup", kind: "mural", img: "la1930", say: "Beatrice", vo: "and local leaders host our pop-up Museum of Water.",
    text: "Pop-up Museum of Water", sub: "Hosted by neighbors, not agencies." },

  // ── Close ───────────────────────────────────────────────────
  { id: "close", kind: "close", in: "spray", say: "Brian", vo: "RUNOFF. You're already drinking a rerun.", hold: 0.8,
    text: "You're already drinking a rerun." },

  // ── After the pitch: not timed, the run stops before it ─────
  { id: "checklist", kind: "checklist", extra: true, text: "Everything the prompt asks for." },
];

// The guerrilla stops on the "fountain" beat's map. lat/lon place the pin; reaches = who that stop is for.
export const FRAME_STOPS = [
  { id: "macarthur", lat: 34.058, lon: -118.278, img: "assets/murals/fountain.jpg",
    title: "Drinking Fountain", place: "MacArthur Park, 2027", medium: "Water, about 4 billion years old",
    reaches: "Westlake families, in English and Spanish" },
  { id: "union", lat: 34.056, lon: -118.236, img: "assets/frames/metro.jpg",
    title: "Station Tap", place: "Union Station, 2027", medium: "Water, recently a cloud",
    reaches: "Everyone passing through on Metro" },
  { id: "frogtown", lat: 34.1, lon: -118.245, img: "assets/frames/river.jpg",
    title: "Puddle", place: "LA River, Frogtown, 2027", medium: "Water, once a T. rex's drink",
    reaches: "Ethan, 31, Silver Lake: design-led, climate-minded" },
  { id: "leimert", lat: 34.009, lon: -118.332, img: "assets/frames/splash.jpg",
    title: "Splash Pad", place: "Leimert Park, 2027", medium: "Water, last seen on the Nile",
    reaches: "Jayden, 19, South LA: films it for #FrameYourWater" },
  { id: "mariachi", lat: 34.047, lon: -118.219, img: "assets/frames/museum.jpg",
    title: "Pop-up Museum of Water", place: "Mariachi Plaza, Boyle Heights", medium: "Tasting station, today's test results",
    reaches: "Rosa, 44, Boyle Heights: hosted by neighbors, in Spanish" },
];

// Then/Now poster pairings: each neighborhood gets people who live there.
export const POSTER_PAIRS = [
  { place: "Leimert Park", then: "assets/murals/nile.jpg", thenCaption: "Shadoof farmers, the Nile, c. 1450 BC",
    now: "assets/frames/splash.jpg", nowCaption: "Splash pad, Leimert Park, today" },
  { place: "Boyle Heights", then: "assets/murals/la1930.jpg", thenCaption: "The LA River, 1931",
    now: "assets/frames/museum.jpg", nowCaption: "Mariachi Plaza, today" },
  { place: "MacArthur Park", then: "assets/murals/trex.jpg", thenCaption: "Rain on a T. rex, 65 million years ago",
    now: "assets/murals/fountain.jpg", nowCaption: "MacArthur Park fountain, today" },
];

// TikTok: one drop through art history, one caption per shot.
export const TIKTOK_SHOTS = [
  { img: "assets/murals/trex.jpg", caption: "65 million years ago: a T. rex drinks" },
  { img: "assets/murals/nile.jpg", caption: "1450 BC: farmers lift it from the Nile" },
  { img: "assets/social/wave.jpg", caption: "1831: a wave off Kanagawa" },
  { img: "assets/murals/la1930.jpg", caption: "1931: the LA River" },
  { img: "assets/frames/splash.jpg", caption: "Today: Leimert Park" },
];

// Instagram carousel "The Collection": five museum wall labels.
export const IG_SLIDES = [
  { img: "assets/murals/trex.jpg", collection: "The Natural World", label: "Rain on a T. rex, 65 million years ago" },
  { img: "assets/murals/nile.jpg", collection: "The Civilizations", label: "Shadoof farmers on the Nile, c. 1450 BC" },
  { img: "assets/social/wave.jpg", collection: "The Masters", label: "A wave off Kanagawa, after Hokusai, 1831" },
  { img: "assets/murals/la1930.jpg", collection: "The People", label: "The LA River, 1931" },
  { img: "assets/frames/splash.jpg", collection: "The Next Chapter", label: "The oldest thing we share. Cleaned for the next chapter." },
];

// The trust screen. SAMPLE values for the pitch: the real screen shows each day's plant results.
export const TEST_RESULTS = [
  { en: "Germs and viruses", es: "Gérmenes y virus", result: { en: "None found", es: "No se encontraron" } },
  { en: "Lead", es: "Plomo", result: { en: "Not detected", es: "No detectado" } },
  { en: "PFAS (forever chemicals)", es: "PFAS (químicos eternos)", result: { en: "Below state limits", es: "Bajo los límites estatales" } },
  { en: "Taste and smell", es: "Sabor y olor", result: { en: "Normal", es: "Normal" } },
];

// The label's callouts, as fractions of the turntable frame (front at turn 0, back at turn 180).
export const LABEL_SPOTS = {
  a: [
    { x: 0.5, y: 0.45, title: "Title treatment", text: "RUNOFF sprayed on like a tag: every bottle is a piece of street art." },
    { x: 0.4, y: 0.33, title: "The Natural World", text: "A T. rex skull: this drop fell as rain 65 million years ago." },
    { x: 0.68, y: 0.33, title: "The Civilizations", text: "A farmer pours from the Nile, 1450 BC." },
    { x: 0.34, y: 0.69, title: "The Next Chapter", text: "Palms and a drinking fountain: LA, today." },
    { x: 0.71, y: 0.75, title: "Torn wheatpaste", text: "The label is a street poster you can hold, on a clear bottle so the water shows." },
  ],
  b: [
    { x: 0.5, y: 0.48, title: "Title treatment", text: "RUNOFF sprayed on like a tag: every bottle is a piece of street art." },
    { x: 0.38, y: 0.345, title: "The Natural World", text: "A T. rex, 65 million years ago." },
    { x: 0.58, y: 0.33, title: "The Civilizations", text: "The pyramids and the Nile." },
    { x: 0.4, y: 0.65, title: "The People", text: "The LA River bridges, 1931." },
    { x: 0.63, y: 0.64, title: "The Next Chapter", text: "A kid at a neighborhood fountain, today." },
  ],
  back: [
    { x: 0.45, y: 0.36, title: "Where this drop has been", text: "Every back tells the same drop's story, in spray paint and marker." },
    { x: 0.32, y: 0.5, title: "Previously on…", text: "T. rex, the Nile, Kanagawa, the LA River, then you." },
    { x: 0.65, y: 0.66, title: "Today's test", text: "Scan for that day's water-quality results from the plant." },
    { x: 0.4, y: 0.735, title: "Made here", text: "Purified in LA, in a 100% recycled bottle you send back for the next season." },
  ],
};

export const MURALS = {
  trex: "assets/murals/trex.jpg",
  nile: "assets/murals/nile.jpg",
  la1930: "assets/murals/la1930.jpg",
  today: "assets/murals/today.jpg",
  fountain: "assets/murals/fountain.jpg",
  wall: "assets/murals/wall.jpg",
};

const wordCount = (s) => (s ? s.trim().split(/\s+/).length : 0);

export function beatSeconds(beat) {
  if (beat.extra) return 0;
  const spoken = wordCount(beat.vo) / WORDS_PER_SECOND;
  return Math.max(MIN_BEAT_SECONDS, spoken) + (beat.hold ?? 0);
}

export const TOTAL_SECONDS = BEATS.reduce((sum, b) => sum + beatSeconds(b), 0);
