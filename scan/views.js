// The app's four tabs. Each takes the translator, the app state and the current bottle, and returns HTML.
import { mapSvg, STOPS } from "../js/lamap.js";
import { HISTORY, SERIES, STEPS, T, TEST_RESULTS } from "./data.js";
import { esc } from "./util.js";

// The deck's placards date each frame ("MacArthur Park, 2027"); in the app only the place matters.
const placeName = (s) => s.place.replace(/,\s*\d{4}$/, "");
// A bottle's era in the reader's language ("20.000 a. C."), or its launch year.
const era = (t, b) => (b.when ? t(b.when) : esc(b.label));
const directionsUrl = (s) => `https://www.google.com/maps/dir/?api=1&destination=${s.lat},${s.lon}`;

export function bottleView(t, { bottle }) {
  return `
    <section class="v-bottle">
      <figure class="hero"><img src="${bottle.img}" alt="${t(bottle.name)}"></figure>
      <p class="eyebrow">${era(t, bottle)} · ${t(bottle.style)}</p>
      <h1>${t(bottle.name)}</h1>
      ${bottle.stop ? `<p class="lede">${t(bottle.stop)}</p>` : `<p class="lede">${t(T.launchNote)}</p>`}
      <div class="row">
        <button type="button" class="btn" data-act="story">${t(T.replay)}</button>
        <button type="button" class="btn ghost" data-act="share">${t(T.share)}</button>
      </div>
      <h2 class="section">${t(T.backLabel)}</h2>
      <ol class="timeline">${HISTORY.map((h) => `
        <li><b>${t(h.when)}</b><span>${t(h.line)}</span></li>`).join("")}</ol>
    </section>`;
}

export function waterView(t, { lang }) {
  return `
    <section class="v-water">
      <h1>${t(T.testTitle)}</h1>
      <div class="test-card">
        <p class="pass"><span class="dot" aria-hidden="true"></span>${t(T.passed)}</p>
        <ul>${TEST_RESULTS.map((r, i) => `
          <li style="--i:${i}"><span>${esc(r[lang])}</span><b>${esc(r.result[lang])}</b></li>`).join("")}</ul>
      </div>
      <p class="fine">${t(T.sample)}</p>
      <h2 class="section">${t(T.howClean)}</h2>
      <ol class="steps">${STEPS.map((s, i) => `
        <li style="--i:${i}"><b>${esc(s[lang])}</b><span>${t(s.note)}</span></li>`).join("")}</ol>
      <p class="note">${t(T.tours)}</p>
    </section>`;
}

export function collectionView(t, { collection, bottle }) {
  const have = SERIES.filter((s) => collection.has(s.id)).length;
  return `
    <section class="v-collection">
      <h1>${have} <small>${t(T.of)} ${SERIES.length} ${t(T.collected)}</small></h1>
      <div class="meter" style="--p:${have / SERIES.length}" role="progressbar" aria-valuemin="0"
        aria-valuemax="${SERIES.length}" aria-valuenow="${have}"><span></span></div>
      <p class="lede">${t(T.newSeason)}</p>
      <ul class="grid">${SERIES.map((s, i) => {
        const owned = collection.has(s.id);
        return `
        <li class="${owned ? "owned" : "locked"}${s.id === bottle.id ? " current" : ""}" style="--i:${i}">
          <img src="${s.img}" alt="${owned ? t(s.name) : ""}" loading="lazy">
          <b>${era(t, s)}</b><span>${owned ? t(s.short) : t(T.locked)}</span>
        </li>`;
      }).join("")}</ul>
    </section>`;
}

export function refillView(t) {
  return `
    <section class="v-refill">
      <h1>${t(T.refillTitle)}</h1>
      <p class="lede">${t(T.refillSub)}</p>
      <div class="map">${mapSvg()}
        ${STOPS.map((s) => `<span class="pin" style="left:${s.x.toFixed(1)}%;top:${s.y.toFixed(1)}%;--i:${s.n}">${s.n}</span>`).join("")}
      </div>
      <ol class="places">${STOPS.map((s) => `
        <li><span class="n">${s.n}</span>
          <div><b>${esc(s.title)}</b><span>${esc(placeName(s))}</span></div>
          <a class="btn small" href="${directionsUrl(s)}" target="_blank" rel="noopener">${t(T.directions)}</a></li>`).join("")}</ol>
    </section>`;
}
