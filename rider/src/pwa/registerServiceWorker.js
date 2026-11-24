import { toast } from "sonner";

/**
 * Registers /sw.js in production builds only (in dev it would cache Vite's modules and
 * fight hot reload). When a new version is waiting, offers a one-tap reload.
 */
export function registerServiceWorker() {
  if (!import.meta.env.PROD || !("serviceWorker" in navigator)) return;

  window.addEventListener("load", async () => {
    try {
      const reg = await navigator.serviceWorker.register("/sw.js");

      const offerUpdate = (worker) =>
        toast("A new version of the app is ready.", {
          duration: Infinity,
          action: { label: "Reload", onClick: () => worker.postMessage("SKIP_WAITING") },
        });

      if (reg.waiting && navigator.serviceWorker.controller) offerUpdate(reg.waiting);
      reg.addEventListener("updatefound", () => {
        const worker = reg.installing;
        worker?.addEventListener("statechange", () => {
          if (worker.state === "installed" && navigator.serviceWorker.controller) offerUpdate(worker);
        });
      });

      let reloading = false;
      navigator.serviceWorker.addEventListener("controllerchange", () => {
        if (reloading) return;
        reloading = true;
        window.location.reload();
      });

      // Riders keep the app open for hours; check for a new build every 30 minutes.
      setInterval(() => reg.update().catch(() => {}), 30 * 60 * 1000);
    } catch {
      // No service worker: the app still works online, it just isn't installable/offline-capable.
    }
  });
}
