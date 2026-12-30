/* ============================================================================
   SAHA YILDIZI — Service Worker (Çevrimdışı Çalışma & Hızlı Açılış)
   Güncelleme yaptığında CACHE_NAME sürümünü (v1 -> v2) artırman yeterli.
   ============================================================================ */

const CACHE_NAME = "saha-yildizi-v4";
const PRECACHE_ASSETS = [
  "./",
  "./index.html",
  "./styles.css",
  "./manifest.json",
  "./data/content.js",
  "./data/extra-content.js",
  "./data/question-bank.js",
  "./data/quiz-questions.json",
  "./js/storage.js",
  "./js/fx.js",
  "./js/jersey.js",
  "./js/quiz.js",
  "./js/spacing.js",
  "./js/fundamentals.js",
  "./js/extra-views.js",
  "./js/app.js",
  "./games/pentago.html",
  "./icons/icon.svg",
  "./icons/icon-192.png",
  "./icons/icon-512.png",
  "./icons/apple-touch-icon.png",
];

self.addEventListener("install", (event) => {
  event.waitUntil(
    caches.open(CACHE_NAME).then((cache) => cache.addAll(PRECACHE_ASSETS))
  );
  self.skipWaiting();
});

self.addEventListener("activate", (event) => {
  event.waitUntil(
    caches.keys().then((keys) =>
      Promise.all(
        keys
          .filter((key) => key !== CACHE_NAME)
          .map((oldKey) => caches.delete(oldKey))
      )
    )
  );
  self.clients.claim();
});

// Network-first stratejisi: güncelleme geldiğinde eski/uyumsuz HTML+JS karışmasını önler!
self.addEventListener("fetch", (event) => {
  if (event.request.method !== "GET") return;
  event.respondWith(
    fetch(event.request)
      .then((response) => {
        if (response && response.status === 200 && response.type === "basic") {
          const clone = response.clone();
          caches.open(CACHE_NAME).then((cache) => cache.put(event.request, clone));
        }
        return response;
      })
      .catch(() => caches.match(event.request).then((cached) => cached || caches.match("./index.html")))
  );
});
