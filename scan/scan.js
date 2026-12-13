// The page a RUNOFF bottle's QR code opens: the drop's history as a few full-screen cards,
// then today's water test and the series. Tap right for next, left for back; history cards move on by themselves.
import { EDITIONS, TEST_RESULTS } from "../js/beats.js";

const AUTO_MS = 5200;                 // how long a history card stays before moving on
const TAP_BACK_SHARE = 0.3;           // taps in the left 30% of the screen go back
const A = "../assets";

const STOPS = [
  { img: "murals/trex.jpg", pos: "62% 50%", year: { en: "65 million years ago", es: "Hace 65 millones de años" },
    line: { en: "It fell as rain on a T. rex.", es: "Cayó como lluvia sobre un T. rex." } },
  { img: "murals/nile.jpg", pos: "45% 50%", year: { en: "1450 BC", es: "1450 a. C." },
    line: { en: "A farmer poured it onto a field by the Nile.", es: "Un agricultor la vertió sobre un campo junto al Nilo." } },
  { img: "social/wave.jpg", pos: "40% 50%", year: { en: "1831", es: "1831" },
    line: { en: "It crashed off the coast of Kanagawa.", es: "Rompió frente a la costa de Kanagawa." } },
  { img: "murals/la1930.jpg", pos: "62% 50%", year: { en: "1931", es: "1931" },
    line: { en: "Kids swam in it in the LA River.", es: "Niños nadaron en ella en el río de LA." } },
  { img: "murals/today.jpg", pos: "70% 50%", year: { en: "Today", es: "Hoy" },
    line: { en: "Now it's in your hand.", es: "Ahora está en tu mano." } },
];

const T = {
  intro: { en: "This water has been everywhere.", es: "Esta agua ha estado en todas partes." },
  tap: { en: "Tap to see where", es: "Toca para ver dónde" },
  purified: { en: "Purified in LA.", es: "Purificada en LA." },
  purifiedSub: { en: "Every bottle links to that day's test.", es: "Cada botella enlaza a la prueba del día." },
  testTitle: { en: "Today's water test", es: "La prueba de agua de hoy" },
  passed: { en: "✓ Passed · 6:00 am", es: "✓ Aprobada · 6:00 am" },
  sample: { en: "Sample results for this pitch. Live results at launch.", es: "Resultados de muestra para esta presentación. En vivo en el lanzamiento." },
  collect: { en: "Collect all eight.", es: "Colecciona las ocho." },
  collectSub: { en: "One drop, eight eras. Swipe the shelf.", es: "Una gota, ocho épocas. Desliza." },
  end: { en: "Every drop has been somewhere.", es: "Cada gota ha estado en algún lugar." },
  back: { en: "The bottle is 100% recycled. Bring it back for the next one.", es: "La botella es 100% reciclada. Devuélvela para la siguiente." },
  share: { en: "Share", es: "Compartir" },
  again: { en: "Watch again", es: "Ver otra vez" },
  credit: { en: "A class concept by Group 4.", es: "Un concepto de clase del Grupo 4." },
  copied: { en: "Link copied", es: "Enlace copiado" },
};

const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[c]);

const CARDS = [
  { kind: "intro", render: (t) => `
    <div class="intro">
      <img class="bottle" src="${A}/bottle/front_a.jpg" alt="The RUNOFF bottle">
      <h1>${t(T.intro)}</h1>
      <p class="hint">${t(T.tap)} →</p>
    </div>` },
  ...STOPS.map((s) => ({ kind: "stop", auto: true, render: (t) => `
    <figure class="stop">
      <img src="${A}/${s.img}" style="object-position:${s.pos}" alt="">
      <figcaption><span class="year">${t(s.year)}</span><h2>${t(s.line)}</h2></figcaption>
    </figure>` })),
  { kind: "test", render: (t, lang) => `
    <div class="test">
      <h2>${t(T.purified)}</h2><p class="sub">${t(T.purifiedSub)}</p>
      <div class="card">
        <p class="t-title">${t(T.testTitle)}</p><p class="t-pass">${t(T.passed)}</p>
        <ul>${TEST_RESULTS.map((r, i) => `<li style="--i:${i}"><span>${esc(r[lang])}</span><b>${esc(r.result[lang])}</b></li>`).join("")}</ul>
      </div>
      <p class="fine">${t(T.sample)}</p>
    </div>` },
  { kind: "series", render: (t) => `
    <div class="series">
      <h2>${t(T.collect)}</h2><p class="sub">${t(T.collectSub)}</p>
      <ol class="shelf" data-scroll>${EDITIONS.map((e, i) => `
        <li style="--i:${i}"><img src="${A}/series/${e.img}.jpg" alt="RUNOFF ${esc(e.name)} edition" loading="lazy">
          <b>${esc(e.year)}</b><span>${esc(e.name)}</span></li>`).join("")}</ol>
    </div>` },
  { kind: "end", render: (t) => `
    <div class="end">
      <img class="mark" src="${A}/brand/wordmark.webp" alt="RUNOFF">
      <h2>${t(T.end)}</h2>
      <p class="sub">${t(T.back)}</p>
      <div class="actions"><button type="button" data-act="share">${t(T.share)}</button>
        <button type="button" class="ghost" data-act="again">${t(T.again)}</button></div>
      <p class="fine">${t(T.credit)}</p>
    </div>` },
];

const storyEl = document.getElementById("story");
const barsEl = document.getElementById("bars");
const langEl = document.getElementById("lang");

let index = 0;
let lang = (navigator.language || "en").toLowerCase().startsWith("es") ? "es" : "en";
let timer = 0;

const t = (pair) => esc(pair[lang]);

function show(i) {
  index = Math.min(Math.max(i, 0), CARDS.length - 1);
  const card = CARDS[index];
  storyEl.className = `k-${card.kind}`;
  storyEl.innerHTML = card.render(t, lang);
  paintBars(card);
  clearTimeout(timer);
  if (card.auto) timer = setTimeout(() => show(index + 1), AUTO_MS);
  preload(index + 1);
}

function paintBars(card) {
  barsEl.innerHTML = CARDS.map((_, i) =>
    `<li class="${i < index ? "done" : i === index ? `now${card.auto ? " timed" : ""}` : ""}" style="--ms:${AUTO_MS}ms"></li>`).join("");
}

function preload(i) {
  const next = CARDS[i];
  if (!next || next.kind !== "stop") return;
  const src = /src="([^"]+)"/.exec(next.render(t, lang))?.[1];
  if (src) new Image().src = src;
}

function setLang(next) {
  lang = next;
  document.documentElement.lang = lang;
  langEl.textContent = lang === "en" ? "ES" : "EN";
  langEl.setAttribute("aria-label", lang === "en" ? "Español" : "English");
  show(index);
}

async function share() {
  const data = { title: "RUNOFF", text: T.end[lang], url: location.href.split("#")[0] };
  try {
    if (navigator.share) return await navigator.share(data);
    await navigator.clipboard.writeText(data.url);
    const btn = storyEl.querySelector('[data-act="share"]');
    if (btn) btn.textContent = T.copied[lang];
  } catch (error) {
    if (error?.name !== "AbortError") console.warn("Sharing failed:", error);
  }
}

storyEl.addEventListener("click", (event) => {
  const act = event.target.closest("[data-act]")?.dataset.act;
  if (act === "share") return share();
  if (act === "again") return show(0);
  if (event.target.closest("[data-scroll]")) return;   // swiping the shelf shouldn't change card
  const goBack = event.clientX < window.innerWidth * TAP_BACK_SHARE;
  show(index + (goBack ? -1 : 1));
});
document.addEventListener("keydown", (event) => {
  if (event.key === "ArrowRight" || event.key === " ") show(index + 1);
  if (event.key === "ArrowLeft") show(index - 1);
});
langEl.addEventListener("click", () => setLang(lang === "en" ? "es" : "en"));

setLang(lang);
