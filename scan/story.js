// The story a scan opens with: who you're holding, where the drop has been (with this bottle's own era
// sorted into the timeline), then a hand-off into the app. Tap right for next, left for back,
// press and hold to pause, like the stories people already know.
import { HISTORY, T } from "./data.js";
import { langOptions } from "./util.js";

const AUTO_MS = 5200;
const TAP_BACK_SHARE = 0.3;
const HOLD_MS = 220;                    // a press longer than this pauses instead of tapping

// The cards for one bottle. Its own stop replaces a shared stop from the same year, or slots in by date.
export function storyCards(bottle) {
  const mine = bottle.stop ? { kind: "mine", year: bottle.year } : null;
  const history = HISTORY.filter((h) => !mine || h.year !== mine.year).map((h) => ({ kind: "stop", year: h.year, stop: h }));
  const stops = (mine ? [...history, mine] : history).sort((a, b) => a.year - b.year);
  return [{ kind: "intro" }, ...stops, { kind: "finale" }];
}

const render = {
  intro: (_, bottle, t) => `
    <div class="s-intro">
      <img class="s-bottle" src="${bottle.img}" alt="">
      <p class="eyebrow">${t(T.holding)}</p>
      <h1>${t(bottle.name)}</h1>
      <p class="lede">${t(T.introLine)}</p>
      <p class="hint">${t(T.tapHint)} →</p>
    </div>`,
  stop: ({ stop }, _, t) => `
    <figure class="s-stop">
      <img src="${stop.img}" style="object-position:${stop.pos}" alt="">
      <figcaption><span class="when">${t(stop.when)}</span><h2>${t(stop.line)}</h2></figcaption>
    </figure>`,
  mine: (_, bottle, t) => `
    <figure class="s-stop s-mine">
      <img class="s-bottle" src="${bottle.img}" alt="${t(bottle.name)}">
      <figcaption><span class="when">${t(bottle.when)}</span><span class="tag">${t(T.yourStop)}</span><h2>${t(bottle.stop)}</h2></figcaption>
    </figure>`,
  finale: (_, bottle, t) => `
    <div class="s-finale">
      <img class="mark" src="../assets/brand/wordmark.webp" alt="RUNOFF">
      <h2>${t(T.finale)}</h2>
      <p class="lede">${t(T.finaleSub)}</p>
      <button type="button" class="btn" data-act="water">${t(T.openApp)}</button>
    </div>`,
};

// Plays the story into `root`. getT() returns the current translator, so a language switch can refresh().
// Calls onDone(target) with "bottle" (finished or skipped) or "water".
export function playStory(root, { bottle, getT, langs, onLang, onDone }) {
  const cards = storyCards(bottle);
  let index = 0;
  let timer = 0;
  let startedAt = 0;
  let remaining = AUTO_MS;
  let pressAt = 0;
  let paused = false;

  root.innerHTML = `
    <section class="story" aria-roledescription="story">
      <ol class="bars" aria-hidden="true">${cards.map(() => "<li></li>").join("")}</ol>
      <div class="s-top"><label class="chip lang-pick"><span class="sr">Language</span><select class="lang"></select></label>
        <button type="button" class="chip skip" data-act="skip"></button></div>
      <div class="card" aria-live="polite"></div>
    </section>`;
  const storyEl = root.firstElementChild;
  const cardEl = storyEl.querySelector(".card");
  const bars = [...storyEl.querySelectorAll(".bars li")];
  const t = (pair) => getT()(pair);

  const isTimed = (card) => card.kind === "stop" || card.kind === "mine";

  function arm(ms) {
    clearTimeout(timer);
    startedAt = performance.now();
    remaining = ms;
    if (isTimed(cards[index])) timer = setTimeout(() => go(index + 1), ms);
  }

  function go(next) {
    if (next >= cards.length) return finish("bottle");
    index = Math.max(next, 0);
    const card = cards[index];
    storyEl.dataset.kind = card.kind;
    paintCard();
    bars.forEach((bar, i) => { bar.className = i < index ? "done" : i === index ? (isTimed(card) ? "now timed" : "now") : ""; });
    storyEl.style.setProperty("--ms", `${AUTO_MS}ms`);
    setPaused(false);
    arm(AUTO_MS);
    preload(cards[index + 1]);
  }

  function paintCard() {
    cardEl.innerHTML = render[cards[index].kind](cards[index], bottle, t);
    storyEl.querySelector(".skip").innerHTML = t(T.skip);
    const { list, current } = langs();
    const picker = storyEl.querySelector(".lang");
    picker.innerHTML = langOptions(list, current);
    picker.setAttribute("aria-label", t(T.language));
  }

  function preload(card) {
    const src = card?.kind === "stop" ? card.stop.img : null;
    if (src) new Image().src = src;
  }

  function setPaused(on) {
    if (on === paused) return;
    paused = on;
    storyEl.classList.toggle("paused", on);
    if (on) {
      clearTimeout(timer);
      remaining -= performance.now() - startedAt;
    } else if (isTimed(cards[index])) {
      arm(Math.max(remaining, 0));
    }
  }

  function finish(target) {
    clearTimeout(timer);
    cleanup();
    onDone(target);
  }

  const onDown = (event) => {
    if (event.target.closest("button, label")) return;
    pressAt = performance.now();
    setTimeout(() => { if (pressAt) setPaused(true); }, HOLD_MS);
  };
  const onUp = (event) => {
    if (!pressAt) return;
    const held = performance.now() - pressAt > HOLD_MS;
    pressAt = 0;
    if (held) return setPaused(false);
    if (event.target.closest("button, label")) return;
    go(index + (event.clientX < window.innerWidth * TAP_BACK_SHARE ? -1 : 1));
  };
  const onCancel = () => { pressAt = 0; setPaused(false); };
  const onClick = (event) => {
    const act = event.target.closest("[data-act]")?.dataset.act;
    if (act === "skip") finish("bottle");
    if (act === "water") finish("water");
  };
  const onLangChange = (event) => {
    if (!event.target.matches(".lang")) return;
    onLang(event.target.value);
    paintCard();
  };
  const onKey = (event) => {
    if (event.target.closest?.("select")) return;
    if (event.key === "ArrowRight" || event.key === " ") go(index + 1);
    if (event.key === "ArrowLeft") go(index - 1);
    if (event.key === "Escape") finish("bottle");
  };
  const onHide = () => { if (document.hidden) setPaused(true); };

  storyEl.addEventListener("pointerdown", onDown);
  storyEl.addEventListener("pointerup", onUp);
  storyEl.addEventListener("pointercancel", onCancel);
  storyEl.addEventListener("click", onClick);
  storyEl.addEventListener("change", onLangChange);
  document.addEventListener("keydown", onKey);
  document.addEventListener("visibilitychange", onHide);
  function cleanup() {
    document.removeEventListener("keydown", onKey);
    document.removeEventListener("visibilitychange", onHide);
  }

  go(0);
  return () => { clearTimeout(timer); cleanup(); };
}
