/**
 * Registers the service worker (production only) and reports when a new version is waiting.
 * `onUpdate` receives a function that switches to the new version and reloads the page.
 */
export const registerServiceWorker = (onUpdate: (applyUpdate: () => void) => void) => {
    if (!import.meta.env.PROD || !("serviceWorker" in navigator)) return;

    let reloading = false;
    navigator.serviceWorker.addEventListener("controllerchange", () => {
        if (reloading) return;
        reloading = true;
        window.location.reload();
    });

    window.addEventListener("load", () => {
        navigator.serviceWorker
            .register("/sw.js")
            .then((registration) => {
                const notify = (worker: ServiceWorker) => onUpdate(() => worker.postMessage({ type: "SKIP_WAITING" }));

                // The very first install has no controller yet, so it is not an "update".
                if (registration.waiting && navigator.serviceWorker.controller) notify(registration.waiting);

                registration.addEventListener("updatefound", () => {
                    const worker = registration.installing;
                    worker?.addEventListener("statechange", () => {
                        if (worker.state === "installed" && navigator.serviceWorker.controller) notify(worker);
                    });
                });
            })
            .catch(() => {
                // Offline support is optional; the app works without it.
            });
    });
};
