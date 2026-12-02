// Hand-written service worker: offline support without a build plugin.
// Bump CACHE when this file's strategy changes; hashed /assets/* files are cached as they are requested.
const CACHE = "poe2c-v1";

self.addEventListener("install", (event) => {
    event.waitUntil(
        (async () => {
            const cache = await caches.open(CACHE);
            const response = await fetch("/", { cache: "reload" });
            await cache.put("/", response.clone());
            // Precache the hashed JS/CSS the shell page points to, so the first offline visit works.
            const html = await response.text();
            const assets = [...html.matchAll(/(?:src|href)="(\/assets\/[^"]+)"/g)].map((match) => match[1]);
            await cache.addAll([...assets, "/manifest.webmanifest", "/icons/icon-192.png"]);
        })(),
    );
});

self.addEventListener("activate", (event) => {
    event.waitUntil(
        (async () => {
            const names = await caches.keys();
            await Promise.all(names.filter((name) => name !== CACHE).map((name) => caches.delete(name)));
            await self.clients.claim();
        })(),
    );
});

self.addEventListener("message", (event) => {
    if (event.data === "SKIP_WAITING") self.skipWaiting();
});

self.addEventListener("fetch", (event) => {
    const { request } = event;
    if (request.method !== "GET" || new URL(request.url).origin !== self.location.origin) return;

    // Pages: network first so updates show up, cached shell when offline (the app is a SPA).
    if (request.mode === "navigate") {
        event.respondWith(
            (async () => {
                try {
                    const response = await fetch(request);
                    const cache = await caches.open(CACHE);
                    cache.put("/", response.clone());
                    return response;
                } catch {
                    return (await caches.match("/")) ?? Response.error();
                }
            })(),
        );
        return;
    }

    // Everything else: stale-while-revalidate.
    event.respondWith(
        (async () => {
            const cache = await caches.open(CACHE);
            const cached = await cache.match(request);
            const refresh = fetch(request)
                .then((response) => {
                    if (response.ok) cache.put(request, response.clone());
                    return response;
                })
                .catch(() => undefined);
            return cached ?? (await refresh) ?? Response.error();
        })(),
    );
});
