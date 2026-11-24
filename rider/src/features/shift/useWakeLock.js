import { useEffect } from "react";

/**
 * Keeps the screen on while `enabled` (on shift), where the browser supports it.
 * The lock is dropped whenever the page is hidden, so it's re-acquired on return.
 */
export function useWakeLock(enabled) {
  useEffect(() => {
    if (!enabled || !("wakeLock" in navigator)) return undefined;
    let lock = null;
    let cancelled = false;

    const acquire = async () => {
      if (document.visibilityState !== "visible") return;
      try {
        lock = await navigator.wakeLock.request("screen");
        if (cancelled) lock.release().catch(() => {});
      } catch {
        // Battery saver or an unsupported context: the app still works, the screen just sleeps.
      }
    };

    acquire();
    document.addEventListener("visibilitychange", acquire);
    return () => {
      cancelled = true;
      document.removeEventListener("visibilitychange", acquire);
      lock?.release().catch(() => {});
    };
  }, [enabled]);
}
