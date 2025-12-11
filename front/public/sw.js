const CACHE_NAME = "grok-cache-v1";

const ASSETS = [
  "/",
  "/index.html",
];

// INSTALL SERVICE WORKER
self.addEventListener("install", (event) => {
  console.log("SW: Installed");
  event.waitUntil(
    caches.open(CACHE_NAME).then((cache) => {
      return cache.addAll(ASSETS);
    })
  );
});

// ACTIVATE SERVICE WORKER
self.addEventListener("activate", (event) => {
  console.log("SW: Activated");
  event.waitUntil(
    caches.keys().then((keys) =>
      Promise.all(
        keys.map((key) => key !== CACHE_NAME && caches.delete(key))
      )
    )
  );
});

// FETCH INTERCEPT
self.addEventListener("fetch", (event) => {
  if (event.request.method !== "GET") return;

  event.respondWith(
    caches.match(event.request).then((cachedResponse) => {
      if (cachedResponse) return cachedResponse;

      return fetch(event.request)
        .then((networkResponse) => {
          return caches.open(CACHE_NAME).then((cache) => {
            cache.put(event.request, networkResponse.clone());
            return networkResponse;
          });
        })
        .catch(() => {
          if (event.request.destination === "image") {
            return new Response(
              "<h1 style='color:white;padding:20px'>Offline: Image not available</h1>",
              { headers: { "Content-Type": "text/html" } }
            );
          }
        });
    })
  );
});
