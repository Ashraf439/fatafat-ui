/* Fatafat Rider service worker. Generated at build time from this template (see vite.config.js):
 *   __VERSION__  changes with every build, so browsers notice a new worker and offer the update.
 *   __PRECACHE__ every built JS/CSS/font file plus the app shell, so the whole app (including screens
 *                that load on demand, like the delivery map) works after the first visit, even offline.
 * - Navigations are network-first and fall back to the cached index.html.
 * - Hashed build assets (/assets/*) are cache-first: their names change on every build.
 * - API calls, WebSocket traffic and map tiles are never cached: delivery data must be live.
 */
const CACHE = "rider-__VERSION__";
const SHELL = ["/", "/index.html", "/manifest.webmanifest", "/favicon.svg", "/icon-192.png", "/icon-512.png"];
const PRECACHE = [...SHELL, ...__PRECACHE__];

self.addEventListener("install", (event) => {
  event.waitUntil(caches.open(CACHE).then((cache) => cache.addAll(PRECACHE)));
});

self.addEventListener("activate", (event) => {
  event.waitUntil(
    caches
      .keys()
      .then((keys) => Promise.all(keys.filter((k) => k !== CACHE).map((k) => caches.delete(k))))
      .then(() => self.clients.claim()),
  );
});

// The page posts this when the user accepts the "new version" prompt.
self.addEventListener("message", (event) => {
  if (event.data === "SKIP_WAITING") self.skipWaiting();
});

self.addEventListener("fetch", (event) => {
  const { request } = event;
  if (request.method !== "GET") return;
  const url = new URL(request.url);
  if (url.origin !== self.location.origin) return; // API, tiles, fonts: straight to network

  if (request.mode === "navigate") {
    event.respondWith(
      fetch(request)
        .then((res) => {
          // Only a good page may replace the cached shell; a 502 from a proxy must not.
          if (res.ok) {
            const copy = res.clone();
            caches.open(CACHE).then((cache) => cache.put("/index.html", copy));
          }
          return res;
        })
        .catch(() => caches.match("/index.html", { ignoreVary: true })),
    );
    return;
  }

  if (url.pathname.startsWith("/assets/") || SHELL.includes(url.pathname)) {
    event.respondWith(
      // ignoreVary: a server may send "Vary: Origin", and module scripts are requested with an
      // Origin header the precache request didn't have; without this, lazy screens miss the cache
      // and fail offline. These files are content-hashed, so the variant never matters.
      caches.match(request, { ignoreVary: true }).then(
        (hit) =>
          hit ||
          fetch(request).then((res) => {
            if (res.ok) {
              const copy = res.clone();
              caches.open(CACHE).then((cache) => cache.put(request, copy));
            }
            return res;
          }),
      ),
    );
  }
});

// Tapping a "new delivery" notification brings the app to the front.
self.addEventListener("notificationclick", (event) => {
  event.notification.close();
  const target = event.notification.data?.url || "/";
  event.waitUntil(
    self.clients.matchAll({ type: "window", includeUncontrolled: true }).then((clients) => {
      for (const client of clients) {
        if ("focus" in client) {
          client.navigate(target).catch(() => {});
          return client.focus();
        }
      }
      return self.clients.openWindow(target);
    }),
  );
});
