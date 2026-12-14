// Everything the scan app says, and the bottles it knows about. English and Spanish are written here;
// the other languages (lang/*.js) are merged in, and anything a language lacks falls back to English.
// The deck's own data (test results, series, fountain stops) is imported so the two never drift apart.
import { EDITIONS, FRAME_STOPS, TEST_RESULTS } from "../js/beats.js";
import { others } from "./lang/index.js";

export { FRAME_STOPS };

export const ASSETS = "../assets";

// One entry per printed bottle. The QR on each bottle opens ?b=<id>.
// `year` sorts the bottle's own stop into the shared timeline; `stop` is what happened to the water then.
const STORIES = {
  iceage: { year: -20000, when: { en: "20,000 BC", es: "20.000 a. C." },
    stop: { en: "It ran off a glacier, past woolly mammoths.", es: "Bajó de un glaciar, junto a mamuts lanudos." } },
  rome: { year: 100, when: { en: "100 AD", es: "100 d. C." },
    stop: { en: "It ran down an aqueduct into a lion-head fountain in Rome.", es: "Bajó por un acueducto hasta una fuente con cabeza de león en Roma." } },
  kanagawa: { year: 1831, when: { en: "1831", es: "1831" },
    stop: { en: "It crashed off the coast of Kanagawa.", es: "Rompió frente a la costa de Kanagawa." } },
  la1938: { year: 1938, when: { en: "1938", es: "1938" },
    stop: { en: "It flooded the LA River, so the city poured the concrete channel.", es: "Inundó el río de LA, y la ciudad construyó el canal de concreto." } },
  eastla1975: { year: 1975, when: { en: "1975", es: "1975" },
    stop: { en: "A kid drank it from a park fountain in East LA.", es: "Un niño la tomó de una fuente en un parque del Este de LA." } },
  la1994: { year: 1994, when: { en: "1994", es: "1994" },
    stop: { en: "It sprayed from an open hydrant on a hot day in South LA.", es: "Salió de una toma de agua abierta en un día de calor en el Sur de LA." } },
  today: { year: 2026, when: { en: "Today", es: "Hoy" },
    stop: { en: "It came out of a fountain on your block.", es: "Salió de una fuente en tu cuadra." } },
  future2050: { year: 2050, when: { en: "2050", es: "2050" },
    stop: { en: "It'll fill a river clean enough to swim in.", es: "Llenará un río tan limpio que se podrá nadar." } },
};

const storyIn = (id) => {
  const s = STORIES[id];
  return { ...s, when: { ...s.when, ...others((d) => d.stories[id]?.when) }, stop: { ...s.stop, ...others((d) => d.stories[id]?.stop) } };
};

const STYLE_ES = { "Cave painting": "Pintura rupestre", Mosaic: "Mosaico", Woodblock: "Grabado en madera", "WPA poster": "Cartel WPA",
  "Community mural": "Mural comunitario", "Xerox flyer": "Volante fotocopiado", "Sticker bomb": "Calcomanías", Risograph: "Risografía" };

// The eight collectible editions, oldest first.
export const SERIES = EDITIONS.map((e) => ({
  id: e.img, img: `${ASSETS}/series/${e.img}.jpg`,
  name: { en: `${e.name} edition`, es: `Edición ${e.name}`, ...others((d) => d.edition.replace("{name}", d.names[e.name] ?? e.name)) },
  short: { en: e.name, es: e.name, ...others((d) => d.names[e.name]) },
  style: { en: e.style, es: STYLE_ES[e.style] ?? e.style, ...others((d) => d.styles[e.style]) }, label: e.year, ...storyIn(e.img),
}));

// The two launch editions: not part of the series of eight, and their story has no extra stop.
const LAUNCH = [
  { id: "a", img: `${ASSETS}/bottle/front_a.jpg`, name: { en: "Launch edition A", es: "Edición de lanzamiento A", ...others((d) => d.launch.replace("{x}", "A")) },
    style: { en: "Street art", es: "Arte urbano", ...others((d) => d.streetArt) }, label: "2026", launch: true },
  { id: "b", img: `${ASSETS}/bottle/front_b.jpg`, name: { en: "Launch edition B", es: "Edición de lanzamiento B", ...others((d) => d.launch.replace("{x}", "B")) },
    style: { en: "Street art", es: "Arte urbano", ...others((d) => d.streetArt) }, label: "2026", launch: true },
];

export const BOTTLES = [...LAUNCH, ...SERIES];
export const DEFAULT_BOTTLE = "a";
export const bottleById = (id) => BOTTLES.find((b) => b.id === id) ?? null;

// The timeline every bottle shares (the same five stops as the back label).
const BASE_HISTORY = [
  { id: "trex", year: -65e6, img: `${ASSETS}/murals/trex.jpg`, pos: "62% 50%",
    when: { en: "65 million years ago", es: "Hace 65 millones de años" },
    line: { en: "It fell as rain on a T. rex.", es: "Cayó como lluvia sobre un T. rex." } },
  { id: "nile", year: -1450, img: `${ASSETS}/murals/nile.jpg`, pos: "45% 50%",
    when: { en: "1450 BC", es: "1450 a. C." },
    line: { en: "A farmer poured it onto a field by the Nile.", es: "Un agricultor la vertió sobre un campo junto al Nilo." } },
  { id: "kanagawa", year: 1831, img: `${ASSETS}/social/wave.jpg`, pos: "40% 50%",
    when: { en: "1831", es: "1831" },
    line: { en: "It crashed off the coast of Kanagawa.", es: "Rompió frente a la costa de Kanagawa." } },
  { id: "river", year: 1931, img: `${ASSETS}/murals/la1930.jpg`, pos: "62% 50%",
    when: { en: "1931", es: "1931" },
    line: { en: "Kids swam in it in the LA River.", es: "Niños nadaron en ella en el río de LA." } },
  { id: "today", year: 2026, img: `${ASSETS}/murals/today.jpg`, pos: "70% 50%",
    when: { en: "Today", es: "Hoy" },
    line: { en: "Now it's in your hand.", es: "Ahora está en tu mano." } },
];

export const HISTORY = BASE_HISTORY.map((h) => ({ ...h,
  when: { ...h.when, ...others((d) => d.history[h.id]?.when) }, line: { ...h.line, ...others((d) => d.history[h.id]?.line) } }));

// How the water is cleaned: the standard advanced-treatment steps for drinking-water reuse.
const BASE_STEPS = [
  { en: "Microfiltration", es: "Microfiltración", note: { en: "Strains out bacteria and particles.", es: "Filtra bacterias y partículas." } },
  { en: "Reverse osmosis", es: "Ósmosis inversa", note: { en: "Pushes it through a membrane that stops salts and chemicals.", es: "La pasa por una membrana que detiene sales y químicos." } },
  { en: "UV light", es: "Luz UV", note: { en: "Breaks down anything left, viruses included.", es: "Destruye lo que quede, incluso virus." } },
  { en: "Tested every day", es: "Probada cada día", note: { en: "Results go public the same morning.", es: "Los resultados se publican esa misma mañana." } },
];

export const STEPS = BASE_STEPS.map((st, i) => ({
  name: { en: st.en, es: st.es, ...others((d) => d.steps[i]?.name) }, note: { ...st.note, ...others((d) => d.steps[i]?.note) } }));

// Today's test rows, from the deck's sample results.
export const TESTS = TEST_RESULTS.map((r, i) => ({
  name: { en: r.en, es: r.es, ...others((d) => d.tests[i]?.name) }, result: { ...r.result, ...others((d) => d.tests[i]?.result) } }));

const BASE_T = {
  skip: { en: "Skip", es: "Saltar" },
  language: { en: "Language", es: "Idioma" },
  holding: { en: "You're holding", es: "Tienes en la mano" },
  introLine: { en: "This water has been everywhere. Here's where yours has been.", es: "Esta agua ha estado en todas partes. Mira dónde ha estado la tuya." },
  tapHint: { en: "Tap to start", es: "Toca para empezar" },
  yourStop: { en: "On your bottle", es: "En tu botella" },
  finale: { en: "Every drop has been somewhere.", es: "Cada gota ha estado en algún lugar." },
  finaleSub: { en: "Purified in LA, and tested this morning.", es: "Purificada en LA, y probada esta mañana." },
  openApp: { en: "See today's test", es: "Ver la prueba de hoy" },
  added: { en: "Added to your collection", es: "Agregada a tu colección" },
  tabBottle: { en: "Bottle", es: "Botella" },
  tabWater: { en: "Water", es: "Agua" },
  tabCollection: { en: "Collection", es: "Colección" },
  tabRefill: { en: "Refill", es: "Rellenar" },
  tabSocial: { en: "Ads", es: "Anuncios" },
  socialTitle: { en: "Our ads", es: "Nuestros anuncios" },
  socialSub: { en: "The campaign's TikTok and Instagram ads, the way you'd see them in your feed.", es: "Los anuncios de TikTok e Instagram de la campaña, como los verías en tu feed." },
  replay: { en: "Replay the story", es: "Ver la historia otra vez" },
  share: { en: "Share", es: "Compartir" },
  copied: { en: "Link copied", es: "Enlace copiado" },
  backLabel: { en: "Where this drop has been", es: "Dónde ha estado esta gota" },
  launchNote: { en: "The first two RUNOFF bottles. The series of eight starts next season.", es: "Las dos primeras botellas RUNOFF. La serie de ocho empieza la próxima temporada." },
  testTitle: { en: "Today's water test", es: "La prueba de agua de hoy" },
  passed: { en: "Passed · 6:00 am", es: "Aprobada · 6:00 am" },
  sample: { en: "Sample results. At launch this reads the plant's live data.", es: "Resultados de muestra. En el lanzamiento se leerán los datos en vivo de la planta." },
  howClean: { en: "How it gets this clean", es: "Cómo queda tan limpia" },
  tours: { en: "The plant runs free tours. Come and taste it at the source.", es: "La planta ofrece visitas gratis. Ven a probarla en su origen." },
  collectedOf: { en: "of {total} collected", es: "de {total} coleccionadas" },
  locked: { en: "Find it on a shelf near you", es: "Búscala en una tienda cerca de ti" },
  newSeason: { en: "A new edition every season.", es: "Una edición nueva cada temporada." },
  refillTitle: { en: "Gold frames are refill spots", es: "Los marcos dorados son puntos para rellenar" },
  refillSub: { en: "Refill for free, and drop off empty bottles. Every bottle is 100% recycled.", es: "Rellena gratis y deja tus botellas vacías. Cada botella es 100% reciclada." },
  directions: { en: "Directions", es: "Cómo llegar" },
  install: { en: "Add to Home Screen to keep your collection.", es: "Agrégala a tu pantalla de inicio para guardar tu colección." },
  concept: { en: "RUNOFF is a class concept by Group 4.", es: "RUNOFF es un concepto de clase del Grupo 4." },
  notFound: { en: "We couldn't read that bottle's code. Try scanning it again.", es: "No pudimos leer el código de esa botella. Intenta escanearlo otra vez." },
};

export const T = Object.fromEntries(Object.entries(BASE_T).map(([key, pair]) => [key, { ...pair, ...others((d) => d.T[key]) }]));
