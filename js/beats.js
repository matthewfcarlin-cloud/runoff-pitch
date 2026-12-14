// The whole pitch, one entry per slide. This is the file to edit for words, order and timing.
//
//   kind   which layout draws the beat (see js/slides.js)
//   vo     what the speaker says during this beat; the beat lasts as long as these words take
//   say    who says it (shown in the rehearsal captions and the review bar)
//   hold   extra seconds to stay after the words, or a fixed length when there are no words
//   in     only in browsers without View Transitions: a quick dissolve (default), "spray" or "cut".
//          Everywhere else beats flow into each other (js/flow.js).
//   shot   the bottle photo to show (assets/bottle/<img>.jpg), x = sideways shift as a fraction of the
//          screen width (0 = centre), size = its height as a fraction of the screen height
//   deliverable  which of the prompt's required pieces the beat shows (listed on the checklist slide)
//   widget motion that plays on the beat by itself, e.g. "label" for numbered callouts on the bottle
//   spots  with widget "label": which of that photo's LABEL_SPOTS to call out, in order (default: all)
//   extra  shown after the pitch: not timed, and the run stops before it
//
// Speakers are placeholders until the group splits the script.

import { APPENDIX_BEATS } from "./appendix-words.js";

export const WORDS_PER_SECOND = 2.8;
export const MIN_BEAT_SECONDS = 1.3;

export const BEATS = [
  // ── Who we are ──────────────────────────────────────────────
  { id: "team", kind: "intro", say: "Beatrice", vo: "Hi everyone, we're Group 4:" },
  { id: "names", kind: "names", say: "Beatrice", vo: "Beatrice, Matthew, Jessy, Thomas, and Brian.",
    names: ["Beatrice", "Matthew", "Jessy", "Thomas", "Brian"] },

  // ── Water has been everywhere ───────────────────────────────
  { id: "oldest", kind: "wall", say: "Beatrice", vo: "Water is the oldest thing we share.",
    text: "Water is the oldest thing we share." },
  { id: "trex", kind: "mural", img: "trex", say: "Beatrice", vo: "The same water has moved through dinosaurs,",
    tag: "65 million years ago" },
  { id: "nile", kind: "mural", img: "nile", say: "Beatrice", vo: "ancient cities,",
    tag: "1450 BC" },
  { id: "la1930", kind: "mural", img: "la1930", say: "Beatrice", vo: "and every generation of Angelenos,",
    tag: "LA River, 1931" },
  { id: "today", kind: "mural", img: "today", still: true, say: "Beatrice", vo: "and it's still here.",
    tag: "Today" },

  // ── The wall becomes the bottle ─────────────────────────────
  { id: "wrap", kind: "stage", in: "cut", say: "Matthew", vo: "That's the idea behind RUNOFF,", hold: 0.4,
    shot: { img: "front_a", x: 0, size: 0.96 } },
  { id: "name", kind: "wordmark", say: "Matthew", vo: "our reclaimed drinking water", deliverable: "Title treatment",
    shot: { img: "threequarter", x: 0.24, size: 0.94 } },
  { id: "chapter", kind: "stage", say: "Matthew", vo: "and the newest chapter in water's story.",
    text: "The newest chapter.",
    shot: { img: "cap", x: 0.25, size: 0.92 } },

  // ── The bottle ──────────────────────────────────────────────
  { id: "museum", kind: "stage", say: "Matthew", vo: "We tell it the way LA tells its own stories: in spray paint, on its walls.",
    text: "LA tells its stories on walls.",
    shot: { img: "front_a", x: 0.2, size: 0.94 } },
  { id: "frame", kind: "stage", say: "Matthew", vo: "Every bottle is a piece of street art.",
    text: "Every bottle is street art.", deliverable: "Label", widget: "label", spots: [4, 0, 5],
    shot: { img: "front_a", x: 0.2, size: 0.98 } },
  { id: "history", kind: "series", say: "Jessy", vo: "It holds an artwork from history,",
    text: "Collect the series.", deliverable: "Label", hold: 1.2 },
  { id: "neighbors", kind: "stage", say: "Jessy", vo: "from Egyptian farmers on the Nile to Angelenos photographed in their own neighborhoods,",
    text: "From the Nile to your block.", deliverable: "Label", widget: "label", spots: [2, 3],
    shot: { img: "front_b", x: 0.2, size: 0.98 } },
  { id: "back", kind: "stage", say: "Jessy", vo: "and the back shows where that drop has been.",
    text: "The back: where it's been.", deliverable: "Label", widget: "label",
    spots: [1, 3, 4],
    shot: { img: "back", x: 0.2, size: 0.98 } },

  // ── The campaign ────────────────────────────────────────────
  { id: "poster", kind: "poster", say: "Brian", vo: "Then Now posters,", hold: 0.6, deliverable: "Print ad",
    text: "Different generations. Same water." },
  { id: "tiktok", kind: "social", say: "Brian", vo: "a TikTok that follows one drop through art history,",
    deliverable: "Social ads × 2" },
  { id: "fountain", kind: "map", say: "Brian", vo: "and gold frames around drinking fountains across LA",
    text: "Gold frames across LA.", deliverable: "Guerrilla" },
  { id: "line", kind: "wall", say: "Brian", vo: "all carry one line:", text: "One line." },
  { id: "everydrop", kind: "spray", in: "spray", say: "Brian", vo: "every drop has been somewhere.", hold: 0.5,
    text: "“Every drop has been somewhere.”" },

  // ── Trust ───────────────────────────────────────────────────
  { id: "trust", kind: "wall", say: "Thomas", vo: "We know trust has to be earned, especially in communities that public agencies have let down.",
    text: "Trust is earned." },
  { id: "tests", kind: "qr", say: "Thomas", vo: "So every bottle links to live test results,",
    text: "Scan it. See today's test.", deliverable: "Trust" },
  { id: "popup", kind: "mural", img: "la1930", say: "Thomas", vo: "and local leaders host our pop-up Museum of Water.",
    text: "Pop-up Museum of Water", sub: "Hosted by neighbors, not agencies." },

  // ── Close ───────────────────────────────────────────────────
  { id: "close", kind: "close", in: "spray", say: "All", vo: "RUNOFF, you're part of the history.", hold: 0.8,
    text: "You're part of the history." },

  // ── After the pitch: not timed, the run stops before it ─────
  ...APPENDIX_BEATS,                                      // js/appendix-words.js: sections 1 to 5
  { id: "spec", kind: "spec", extra: true, text: "Appendix: the bottle." },
  { id: "links", kind: "links", extra: true, text: "Take the whole thing with you." },
];

// The guerrilla stops on the "fountain" beat's map. lat/lon place the pin; reaches = who that stop is for.
export const FRAME_STOPS = [
  { id: "macarthur", lat: 34.058, lon: -118.278, img: "assets/murals/fountain.jpg",
    title: "Drinking Fountain", place: "MacArthur Park, 2027", medium: "Water, about 4 billion years old",
    reaches: "Westlake families, in whatever language they speak at home" },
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
    reaches: "Rosa, 44, Boyle Heights: hosted by neighbors, in her own language" },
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

// TikTok: frames from the team's video, one bottle travelling back through time.
export const TIKTOK_SHOTS = [
  { img: "assets/tiktok/tt1.jpg", caption: "Tonight: LA" },
  { img: "assets/tiktok/tt2.jpg", caption: "1950s: down the boulevard" },
  { img: "assets/tiktok/tt3.jpg", caption: "1849: panning for gold" },
  { img: "assets/tiktok/tt4.jpg", caption: "65 million years ago" },
  { img: "assets/tiktok/tt5.jpg", caption: "Before all of it: the first rain" },
];

// Instagram carousel: the team's five-page Canva post (the text is in the art).
export const IG_SLIDES = [1, 2, 3, 4, 5].map((n) => ({ img: `assets/instagram/ig${n}.jpg` }));

// The trust screen. SAMPLE values for the pitch: the real screen shows each day's plant results.
export const TEST_RESULTS = [
  { en: "Germs and viruses", es: "Gérmenes y virus", result: { en: "None found", es: "No se encontraron" } },
  { en: "Lead", es: "Plomo", result: { en: "Not detected", es: "No detectado" } },
  { en: "PFAS (forever chemicals)", es: "PFAS (químicos eternos)", result: { en: "Below state limits", es: "Bajo los límites estatales" } },
  { en: "Taste and smell", es: "Sabor y olor", result: { en: "Normal", es: "Normal" } },
];

// The label's gallery labels, per photo in assets/bottle: x, y = the feature, as fractions of the photo;
// title / meta / text = a museum wall label (name, date or medium, one line).
// List a beat's spots top to bottom so the leader lines don't cross.
export const LABEL_SPOTS = {
  front_a: [
    { x: 0.5, y: 0.47, title: "RUNOFF", meta: "Spray paint on recycled plastic", text: "Our name, tagged like a wall. Every bottle is street art." },
    { x: 0.38, y: 0.28, title: "Rain on a T. rex", meta: "65 million years ago", text: "The oldest stop on this drop's trip." },
    { x: 0.67, y: 0.29, title: "Farmer on the Nile", meta: "Egypt, 1450 BC", text: "The same water, poured onto a field by hand." },
    { x: 0.31, y: 0.73, title: "Palms and a fountain", meta: "Los Angeles, today", text: "The newest chapter: your neighborhood." },
    { x: 0.55, y: 0.15, title: "The wave breaks the frame", meta: "After Hokusai, 1831", text: "It rises out of the art and onto the cap." },
    { x: 0.745, y: 0.6, title: "A gold frame", meta: "Gold foil, printed on", text: "The same frames we hang around LA's fountains." },
  ],
  front_b: [
    { x: 0.59, y: 0.28, title: "The pyramids", meta: "Giza, about 2500 BC", text: "The same water flooded the Nile valley." },
    { x: 0.45, y: 0.35, title: "The Nile", meta: "Egypt, 1450 BC", text: "Farmers lifted it onto their fields by hand." },
    { x: 0.56, y: 0.62, title: "The LA River", meta: "Los Angeles, 1931", text: "The bridges our grandparents crossed." },
    { x: 0.32, y: 0.72, title: "A neighborhood fountain", meta: "Your block, today", text: "A kid drinking on his own street." },
    { x: 0.55, y: 0.15, title: "The wave breaks the frame", meta: "After Hokusai, 1831", text: "It rises out of the art and onto the cap." },
  ],
  back: [
    { x: 0.5, y: 0.27, title: "Where this drop has been", meta: "Spray paint and marker", text: "Every back tells the same drop's story." },
    { x: 0.67, y: 0.385, title: "Rain on a T. rex", meta: "Stop 1 · 65 million years ago", text: "Where the timeline starts." },
    { x: 0.6, y: 0.545, title: "A wave off Kanagawa", meta: "Stop 3 · 1831", text: "The wave from the cap, back in Japan." },
    { x: 0.6, y: 0.7, title: "Today: you", meta: "Last stop", text: "Whoever is holding the bottle." },
    { x: 0.43, y: 0.785, title: "Today's water test", meta: "Scan the QR code", text: "That day's results from the plant." },
    { x: 0.5, y: 0.83, title: "Made here", meta: "Purified in LA", text: "In a 100% recycled bottle." },
  ],
};

// The series: one edition per stop in the drop's history, oldest first (assets/series/<img>.jpg).
export const EDITIONS = [
  { img: "iceage", year: "20,000 BC", name: "Ice Age", style: "Cave painting" },
  { img: "rome", year: "100 AD", name: "Rome", style: "Mosaic" },
  { img: "kanagawa", year: "1831", name: "Kanagawa", style: "Woodblock" },
  { img: "la1938", year: "1938", name: "LA River", style: "WPA poster" },
  { img: "eastla1975", year: "1975", name: "East LA", style: "Community mural" },
  { img: "la1994", year: "1994", name: "South LA", style: "Xerox flyer" },
  { img: "today", year: "Today", name: "Your block", style: "Sticker bomb" },
  { img: "future2050", year: "2050", name: "LA, next", style: "Risograph" },
];

// The appendix spec sheet: what the bottle is made of and how it is printed.
export const BOTTLE_SHOTS = [
  { img: "front_a", label: "Edition A" },
  { img: "front_b", label: "Edition B" },
  { img: "back", label: "Back" },
  { img: "side", label: "Side" },
  { img: "cap", label: "Cap" },
];
export const BOTTLE_SPEC = [
  ["Size", "About 400 ml. 8.5 × 13 × 4 cm, slim enough for a back pocket."],
  ["Body", "Clear PET, 100% recycled, blow-moulded with soft rounded edges so the water shows."],
  ["Front", "Street-art label printed straight on the plastic, inside a gold hot-foil frame."],
  ["Breaking the frame", "The frame's top bar opens round the cap; the wave rises out of the art and onto it."],
  ["Cap", "Navy ribbed screw cap, printed with the wave so the art runs from label to cap."],
  ["Back", "\"Where this drop has been\" timeline, a QR code to the day's water test, purified in LA."],
  ["Editions", "A and B on the main slides, plus a series of eight, one per era: cave painting, Roman mosaic, woodblock, WPA poster, East LA mural, 90s xerox flyer, sticker bomb, 2050 risograph."],
  ["Colours", "Navy #153B59 · Teal #168C91 · Sun #F1C94B · Cream #F3EFE5 · gold foil"],
];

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
