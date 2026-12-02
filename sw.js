const CACHE_NAME = "dilation-timer-v18";

// The shell must cache for the service worker to install; everything else is
// best-effort so a flaky connection can't abort the update.
const ESSENTIALS = [
  "./manifest.webmanifest",
  "./support_messages.json",
  "./transition_phrases.json",
  "./finish_phrases.json",
  "./favicon.ico",
  "./favicon-16x16.png",
  "./favicon-32x32.png"
];

self.addEventListener("install", (event) => {
  event.waitUntil((async () => {
    const cache = await caches.open(CACHE_NAME);
    await cache.add("./index.html");
    await Promise.all(
      ESSENTIALS.map((url) => cache.add(url).catch(() => {}))
    );
    await self.skipWaiting();
  })());
});

self.addEventListener("activate", (event) => {
  event.waitUntil(
    caches.keys()
      .then((keys) => Promise.all(keys.filter((k) => k !== CACHE_NAME).map((k) => caches.delete(k))))
      .then(() => self.clients.claim())
  );
});

async function fetchAndCache(request) {
  const response = await fetch(request);
  if (response && response.status === 200 && response.type === "basic") {
    const copy = response.clone();
    await caches.open(CACHE_NAME).then((cache) => cache.put(request, copy)).catch(() => {});
  }
  return response;
}

// Cache-first with a background update: cached launches work immediately even
// on a bad connection, and the next launch picks up any newer deploy.
self.addEventListener("fetch", (event) => {
  if (event.request.method !== "GET") return;
  const request = event.request;
  const network = fetchAndCache(request).catch(() => null);

  // Don't keep the worker alive forever on a stalled connection.
  event.waitUntil(Promise.race([
    network,
    new Promise((resolve) => setTimeout(resolve, 10000))
  ]).then(() => {}).catch(() => {}));

  event.respondWith((async () => {
    const cached = await caches.match(request);
    if (cached) return cached;

    // Navigations to "/" or "/index.html" should use the cached shell instead
    // of waiting on a slow network.
    if (request.mode === "navigate") {
      const shell = await caches.match("./index.html");
      if (shell) return shell;
    }

    return (await network) || Response.error();
  })());
});

self.addEventListener("notificationclick", (event) => {
  event.notification.close();
  event.waitUntil(
    self.clients.matchAll({ type: "window", includeUncontrolled: true }).then((clients) => {
      for (const client of clients) {
        if ("focus" in client) return client.focus();
      }
      if (self.clients.openWindow) return self.clients.openWindow("./");
    })
  );
});
