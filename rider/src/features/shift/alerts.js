import { toast } from "sonner";

let audioCtx = null;

/**
 * Call from a user gesture (the "Go online" tap): unlocks audio and asks for notification
 * permission, both of which browsers only allow in response to a tap.
 */
export function primeAlerts() {
  try {
    const Ctx = window.AudioContext || window.webkitAudioContext;
    if (Ctx && !audioCtx) audioCtx = new Ctx();
    audioCtx?.resume?.();
  } catch {
    audioCtx = null;
  }
  if ("Notification" in window && Notification.permission === "default") {
    Notification.requestPermission().catch(() => {});
  }
}

function chime() {
  if (!audioCtx) return;
  const now = audioCtx.currentTime;
  [0, 0.22, 0.44].forEach((offset, i) => {
    const osc = audioCtx.createOscillator();
    const gain = audioCtx.createGain();
    osc.type = "sine";
    osc.frequency.value = i === 2 ? 1046 : 880;
    gain.gain.setValueAtTime(0.0001, now + offset);
    gain.gain.exponentialRampToValueAtTime(0.35, now + offset + 0.02);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + offset + 0.18);
    osc.connect(gain).connect(audioCtx.destination);
    osc.start(now + offset);
    osc.stop(now + offset + 0.2);
  });
}

/** Sound, vibration, an in-app toast, and a system notification when the app is in the background. */
export async function alertNewJob(job) {
  const title = "New delivery assigned";
  const body = job?.restaurantName ? `Pick up from ${job.restaurantName}` : "Open the app for details";

  chime();
  navigator.vibrate?.([300, 120, 300, 120, 600]);
  toast.success(title, { description: body, duration: 8_000 });

  if (document.visibilityState === "visible") return;
  if (!("Notification" in window) || Notification.permission !== "granted") return;
  try {
    const reg = await navigator.serviceWorker?.getRegistration();
    const options = { body, icon: "/icon-192.png", badge: "/icon-192.png", tag: "new-job", renotify: true, data: { url: "/delivery" } };
    if (reg) await reg.showNotification(title, options);
    else new Notification(title, options);
  } catch {
    // Notifications are a nice-to-have; the toast and polling still surface the job.
  }
}

/** A new order is up for grabs: same alert, different words. */
export function alertNewOpenOrder(order) {
  chime();
  navigator.vibrate?.([200, 100, 200]);
  toast("New order available", {
    description: order?.restaurantName ? `${order.restaurantName}. Tap Accept to take it.` : "Tap Accept to take it.",
    duration: 6_000,
  });
}
