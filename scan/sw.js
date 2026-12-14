// Offline support for the scan app. The app shell is cached on install; pages and code are fetched fresh
// when online (falling back to the cache), images come from the cache first.
const VERSION = "runoff-scan-v5";   // bump on every release so phones drop the old cache
const SHELL = [
  "./", "./index.html", "./app.css", "./app.js", "./story.js", "./views.js", "./data.js", "./store.js", "./util.js", "./social.js",
  "./manifest.webmanifest", "./icons/icon-192.png",
  ...["index", "ko", "zh", "tl", "vi", "hy"].map((code) => `./lang/${code}.js`),
  "../js/beats.js", "../js/appendix-words.js", "../js/lamap.js",
  "../assets/brand/wordmark.webp", "../assets/bottle/front_a.jpg", "../assets/bottle/front_b.jpg",
  "../assets/murals/trex.jpg", "../assets/murals/nile.jpg", "../assets/social/wave.jpg",
  "../assets/murals/la1930.jpg", "../assets/murals/today.jpg",
  ...["iceage", "rome", "kanagawa", "la1938", "eastla1975", "la1994", "today", "future2050"].map((id) => `../assets/series/${id}.jpg`),
];

self.addEventListener("install", (event) => {
  event.waitUntil(caches.open(VERSION).then((cache) => cache.addAll(SHELL)).then(() => self.skipWaiting()));
});

self.addEventListener("activate", (event) => {
  event.waitUntil(caches.keys()
    .then((keys) => Promise.all(keys.filter((key) => key !== VERSION).map((key) => caches.delete(key))))
    .then(() => self.clients.claim()));
});

const isImage = (request) => request.destination === "image";

self.addEventListener("fetch", (event) => {
  const { request } = event;
  if (request.method !== "GET" || new URL(request.url).origin !== location.origin) return;
  // Video streams in byte ranges; let the browser fetch it directly rather than cache a partial reply.
  if (request.destination === "video" || request.headers.has("range")) return;
  event.respondWith(isImage(request) ? cacheFirst(request) : networkFirst(request));
});

async function cacheFirst(request) {
  const cached = await caches.match(request);
  if (cached) return cached;
  const response = await fetch(request);
  if (response.ok) (await caches.open(VERSION)).put(request, response.clone());
  return response;
}

// Pages are matched without their query, so ?b=rome works offline from the cached shell.
async function networkFirst(request) {
  try {
    const response = await fetch(request);
    if (response.ok) (await caches.open(VERSION)).put(request, response.clone());
    return response;
  } catch (error) {
    const cached = await caches.match(request, { ignoreSearch: request.mode === "navigate" });
    if (cached) return cached;
    throw error;
  }
}
