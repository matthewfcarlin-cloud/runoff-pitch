// RUNOFF scan app. A bottle's QR code opens ?b=<edition>: the first scan plays that bottle's story,
// adds it to the collection, then lands in the app (Bottle, Water, Collection, Refill, Ads tabs).
import { BOTTLES, DEFAULT_BOTTLE, SERIES, T, bottleById } from "./data.js";
import { playStory } from "./story.js";
import { load, save, withLang, withScan, withSeen } from "./store.js";
import { LANGS, phoneLanguage } from "./lang/index.js";
import { langOptions, translator } from "./util.js";
import { bottleView, collectionView, refillView, waterView } from "./views.js";
import { socialView, wireSocial } from "./social.js";

const TABS = [
  { id: "bottle", label: T.tabBottle, view: bottleView,
    icon: '<path d="M10 3h4v3l2 2v12a1 1 0 0 1-1 1H9a1 1 0 0 1-1-1V8l2-2z"/>' },
  { id: "water", label: T.tabWater, view: waterView,
    icon: '<path d="M12 3s6 7 6 11a6 6 0 0 1-12 0c0-4 6-11 6-11z"/>' },
  { id: "collection", label: T.tabCollection, view: collectionView,
    icon: '<rect x="4" y="4" width="7" height="7" rx="1"/><rect x="13" y="4" width="7" height="7" rx="1"/><rect x="4" y="13" width="7" height="7" rx="1"/><rect x="13" y="13" width="7" height="7" rx="1"/>' },
  { id: "refill", label: T.tabRefill, view: refillView,
    icon: '<path d="M12 21s-7-6.2-7-11a7 7 0 0 1 14 0c0 4.8-7 11-7 11z"/><circle cx="12" cy="10" r="2.5"/>' },
  { id: "social", label: T.tabSocial, view: socialView, wire: wireSocial,
    icon: '<rect x="5" y="3" width="14" height="18" rx="3"/><path d="M10.5 9.5v5l4-2.5z"/>' },
];
const ROUTES = ["story", ...TABS.map((tab) => tab.id)];
const TOAST_MS = 3200;

const appEl = document.getElementById("app");
const viewEl = document.getElementById("view");
const tabsEl = document.getElementById("tabs");
const langEl = document.getElementById("lang");
const storyRoot = document.getElementById("story-root");
const toastEl = document.getElementById("toast");

let data = load();
const phoneLang = phoneLanguage();
const lang = () => (LANGS.some((l) => l.code === data.lang) ? data.lang : phoneLang);
const htmlLang = () => LANGS.find((l) => l.code === lang()).html;
const t = (pair) => translator(lang())(pair);

// Which bottle: the one just scanned, else the last one scanned here, else launch edition A.
const requested = new URLSearchParams(location.search).get("b");
const scanned = bottleById(requested);
const bottle = scanned ?? bottleById(data.last) ?? bottleById(DEFAULT_BOTTLE);
const isNewScan = Boolean(scanned) && !data.collection.includes(scanned.id);
if (scanned) commit(withScan(data, scanned.id));
if (requested && !scanned) setTimeout(() => toast(t(T.notFound)), 400);

let stopStory = null;

function commit(next) {
  data = next;
  save(data);
}

function toast(html) {
  toastEl.innerHTML = html;
  toastEl.classList.remove("show");
  void toastEl.offsetWidth;            // restart the slide-in when toasts come back to back
  toastEl.classList.add("show");
  clearTimeout(toast.timer);
  toast.timer = setTimeout(() => toastEl.classList.remove("show"), TOAST_MS);
}

const currentRoute = () => {
  const hash = location.hash.slice(1);
  if (ROUTES.includes(hash)) return hash;
  return scanned && !data.seen.includes(scanned.id) ? "story" : "bottle";
};

function render() {
  const route = currentRoute();
  document.documentElement.lang = htmlLang();
  stopStory?.();
  stopStory = null;
  if (route === "story") return showStory();
  storyRoot.hidden = true;
  appEl.hidden = false;
  const tab = TABS.find((x) => x.id === route);
  langEl.innerHTML = langOptions(LANGS, lang());
  langEl.setAttribute("aria-label", translator(lang())(T.language));
  tabsEl.innerHTML = TABS.map((x) => `
    <a href="#${x.id}" class="${x.id === route ? "on" : ""}" ${x.id === route ? 'aria-current="page"' : ""}>
      <svg viewBox="0 0 24 24" aria-hidden="true">${x.icon}</svg><span>${t(x.label)}</span></a>`).join("");
  viewEl.innerHTML = tab.view(t, { bottle, collection: new Set(data.collection) }) + footer(route);
  viewEl.dataset.route = route;
  tab.wire?.(viewEl);
  viewEl.scrollTo(0, 0);
}

function footer(route) {
  const standalone = matchMedia("(display-mode: standalone)").matches || navigator.standalone;
  const install = route === "collection" && !standalone ? `<p class="install">${t(T.install)}</p>` : "";
  return `${install}<p class="concept">${t(T.concept)}</p>`;
}

function showStory() {
  appEl.hidden = true;
  storyRoot.hidden = false;
  stopStory = playStory(storyRoot, {
    bottle,
    getT: () => t,
    langs: () => ({ list: LANGS, current: lang() }),
    onLang: (code) => { commit(withLang(data, code)); document.documentElement.lang = htmlLang(); },
    onDone: (target) => {
      commit(withSeen(data, bottle.id));
      location.replace(`#${target}`);
      if (isNewScan && !bottle.launch) {
        const have = SERIES.filter((s) => data.collection.includes(s.id)).length;
        setTimeout(() => toast(`${t(T.added)} · <b>${have}/${SERIES.length}</b>`), 500);
      }
    },
  });
}

async function share() {
  const url = `${location.origin}${location.pathname}?b=${bottle.id}`;
  try {
    if (navigator.share) return await navigator.share({ title: "RUNOFF", text: translator(lang())(T.finale), url });
    await navigator.clipboard.writeText(url);
    toast(t(T.copied));
  } catch (error) {
    if (error?.name !== "AbortError") console.warn("Sharing failed:", error);
  }
}

viewEl.addEventListener("click", (event) => {
  const act = event.target.closest("[data-act]")?.dataset.act;
  if (act === "story") location.hash = "story";
  if (act === "share") share();
});
langEl.addEventListener("change", () => {
  commit(withLang(data, langEl.value));
  render();
});
window.addEventListener("hashchange", render);

if ("serviceWorker" in navigator) {
  navigator.serviceWorker.register("sw.js").catch((error) => console.warn("Offline mode unavailable:", error));
}

// Every bottle id must have its art; fail loudly in development rather than show a broken card.
console.assert(BOTTLES.every((b) => b.img), "A bottle is missing its image");
render();
