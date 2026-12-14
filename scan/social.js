// The Ads tab: the campaign's two social ads, dressed like the apps they run on.
// TikTok plays the team's ad film in a vertical screen (tap to pause, the button for sound); Instagram is the five-page carousel
// as a real post (swipe it). The appendix QR codes on the deck open straight to this tab.
import { IG_SLIDES } from "../js/beats.js";
import { T } from "./data.js";

const fromDeck = (path) => `../${path}`;
const ICON = {
  heart: '<path d="M12 20s-7-4.4-7-10a4 4 0 0 1 7-2.6A4 4 0 0 1 19 10c0 5.6-7 10-7 10z"/>',
  comment: '<path d="M4 11.5A7.5 7.5 0 1 1 8 18l-4 1.5 1.2-3.6A7.4 7.4 0 0 1 4 11.5z"/>',
  bookmark: '<path d="M7 4h10v16l-5-3.5L7 20z"/>',
  share: '<path d="M13 5l7 6-7 6v-3.5c-5 0-8 1.5-10 4.5 1-5 4-8.5 10-9z"/>',
  send: '<path d="M21 4L3 11l7 2.5L12.5 21z M10 13.5L21 4"/>',
  note: '<path d="M9 18V6l10-2v12"/><circle cx="6.5" cy="18" r="2.5"/><circle cx="16.5" cy="16" r="2.5"/>',
};
const icon = (name, cls = "") => `<svg class="${cls}" viewBox="0 0 24 24" aria-hidden="true">${ICON[name]}</svg>`;
const rail = (name, count) => `<span>${icon(name)}<b>${count}</b></span>`;

function tiktok() {
  return `
    <div class="tt" data-act="tt-pause">
      <video class="tt-video" src="../assets/tiktok/ad.mp4" poster="../assets/tiktok/ad-poster.jpg"
        muted loop playsinline autoplay preload="metadata" aria-label="RUNOFF TikTok ad: one bottle, back through time"></video>
      <p class="tt-top"><span>Following</span><b>For You</b></p>
      <button type="button" class="tt-unmute" data-act="tt-sound">🔇 Tap for sound</button>
      <div class="tt-rail">
        <span class="tt-avatar"><img src="../assets/brand/wordmark.webp" alt=""><i>+</i></span>
        ${rail("heart", "48.5K")}${rail("comment", "1,204")}${rail("bookmark", "3,911")}${rail("share", "2,067")}
      </div>
      <div class="tt-meta">
        <b>@drinkrunoff</b>
        <p>One bottle, back through time 💧 #everydrophasbeensomewhere #LA #reclaimedwater</p>
        <p class="tt-sound">${icon("note")}original sound · drinkrunoff</p>
      </div>
      <i class="tt-progress" aria-hidden="true"><b></b></i>
      <span class="tt-paused" aria-hidden="true">❚❚</span>
    </div>`;
}

function instagram() {
  const pages = IG_SLIDES.map((s, i) => `<img src="${fromDeck(s.img)}" alt="Carousel page ${i + 1}" loading="lazy">`).join("");
  const dots = IG_SLIDES.map((_, i) => `<i class="${i === 0 ? "on" : ""}"></i>`).join("");
  return `
    <article class="ig">
      <header class="ig-head">
        <span class="ig-avatar"><img src="../assets/brand/wordmark.webp" alt=""></span>
        <p><b>drinkrunoff</b><small>Sponsored</small></p><span class="ig-more">•••</span>
      </header>
      <div class="ig-media">
        <div class="ig-track">${pages}</div>
        <span class="ig-count">1/${IG_SLIDES.length}</span>
      </div>
      <div class="ig-actions">${icon("heart")}${icon("comment")}${icon("send")}<span class="ig-dots">${dots}</span>${icon("bookmark", "ig-save")}</div>
      <p class="ig-likes">12,847 likes</p>
      <p class="ig-cap"><b>drinkrunoff</b> Nature did it first. Swipe to see where your water's been 💧</p>
      <p class="ig-more-c">View all 312 comments</p>
      <p class="ig-when">2 days ago</p>
    </article>`;
}

export function socialView(t) {
  return `
    <section class="v-social">
      <h1>${t(T.socialTitle)}</h1>
      <p class="lede">${t(T.socialSub)}</p>
      <div class="seg" role="tablist">
        <button type="button" role="tab" class="on" aria-selected="true" data-act="plat" data-plat="tt">TikTok</button>
        <button type="button" role="tab" aria-selected="false" data-act="plat" data-plat="ig">Instagram</button>
      </div>
      <div class="plat" data-plat="tt">${tiktok()}</div>
      <div class="plat" data-plat="ig" hidden>${instagram()}</div>
    </section>`;
}

// Live behaviour once the tab is on screen: platform switch, TikTok pause, carousel counter and dots.
export function wireSocial(root) {
  const section = root.querySelector(".v-social");
  if (!section) return;
  const video = section.querySelector(".tt-video");
  section.addEventListener("click", (event) => {
    const target = event.target.closest("[data-act]");
    if (target?.dataset.act === "plat") {
      section.querySelectorAll(".seg button").forEach((b) => {
        const on = b === target;
        b.classList.toggle("on", on);
        b.setAttribute("aria-selected", String(on));
      });
      section.querySelectorAll(".plat").forEach((p) => { p.hidden = p.dataset.plat !== target.dataset.plat; });
      if (target.dataset.plat === "tt") video.play().catch(() => {}); else video.pause();
    }
    if (target?.dataset.act === "tt-sound") {
      video.muted = !video.muted;
      target.textContent = video.muted ? "🔇 Tap for sound" : "🔊 Sound on";
      if (video.paused) video.play().catch(() => {});
    } else if (target?.dataset.act === "tt-pause") {
      if (video.paused) video.play().catch(() => {}); else video.pause();
    }
  });
  const screen = section.querySelector(".tt");
  const bar = section.querySelector(".tt-progress b");
  video.addEventListener("play", () => screen.classList.remove("paused"));
  video.addEventListener("pause", () => screen.classList.add("paused"));
  video.addEventListener("timeupdate", () => {
    if (video.duration) bar.style.transform = `scaleX(${video.currentTime / video.duration})`;
  });
  const track = section.querySelector(".ig-track");
  const count = section.querySelector(".ig-count");
  const dots = [...section.querySelectorAll(".ig-dots i")];
  track.addEventListener("scroll", () => {
    const page = Math.round(track.scrollLeft / track.clientWidth);
    count.textContent = `${page + 1}/${dots.length}`;
    dots.forEach((d, i) => d.classList.toggle("on", i === page));
  }, { passive: true });
}
