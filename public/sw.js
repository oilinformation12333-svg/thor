// sw.js - Service Worker for Thor: Realms Odyssey
const CACHE_NAME = "thor-realms-v1";
const ASSETS = [
  "/",
  "/index.html"
];

self.addEventListener("install", (event) => {
  event.waitUntil(
    caches.open(CACHE_NAME).then((cache) => {
      return cache.addAll(ASSETS).catch(() => {});
    })
  );
});

self.addEventListener("fetch", (event) => {
  event.respondWith(
    caches.match(event.request).then((cachedResponse) => {
      // Return cached asset or retrieve via network if not present
      return cachedResponse || fetch(event.request).catch(() => {
        // Fallback or empty response if network is completely off
      });
    })
  );
});
