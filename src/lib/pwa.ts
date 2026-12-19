/**
 * PWA service-worker registration with background update polling.
 *
 * Update policy (Veeresh's requirement): when a new service worker finishes
 * installing it sits in the "waiting" state — it NEVER activates itself and
 * the page NEVER reloads on its own. The app shows a non-blocking
 * "Update available" toast; only when the player taps it do we send
 * SKIP_WAITING and reload once the new worker takes control. Active game
 * states are never interrupted by an update: if a game is in flight
 * when the player taps (update-gate.ts holds a claim), the update is
 * deferred and fires when the game reaches a safe boundary instead.
 *
 * Registration is production-only: a service worker would fight Vite HMR
 * and the dev/preview middleware in development.
 */

import { isUpdateBlocked, subscribeUpdateBlock } from "./update-gate.ts";

export interface PwaUpdateHandle {
  /**
   * Ask the waiting worker to activate, then reload when it takes
   * control. Returns true when SKIP_WAITING was posted now; returns
   * false when the update was deferred because a game is in flight
   * (see update-gate.ts) — it then fires on its own when the last
   * in-flight claim is released.
   */
  applyUpdate: () => boolean;
  /** Cancel a deferred update (the toast's "Later" after a deferral). */
  cancelDeferredUpdate: () => void;
  /** True while an update is armed to fire when the game ends. */
  isUpdateDeferred: () => boolean;
  /** Subscribe to deferred-state flips (toast re-render). */
  subscribe: (listener: () => void) => () => void;
  /** Stop polling (unmount). */
  dispose: () => void;
}

const POLL_INTERVAL_MS = 60 * 60 * 1000; // hourly background check
const VISIBILITY_THROTTLE_MS = 5 * 60 * 1000; // at most one check per 5 min on tab focus

function viteEnv(): { PROD?: boolean; BASE_URL?: string } {
  const env = (import.meta as unknown as { env?: { PROD?: boolean; BASE_URL?: string } }).env;
  return env ?? {};
}

function swUrl(baseUrl: string | undefined): string {
  const base = baseUrl ?? "/";
  const normalized = base.endsWith("/") ? base : `${base}/`;
  return `${normalized}sw.js`;
}

/**
 * Kill-switch cleanup: unregister any live service-worker registration so a
 * remotely-killed PWA feature actually stops being service-worker-driven.
 *
 * Resolves `true` when a registration existed and was unregistered, `false`
 * when there was nothing to remove (or SW is unavailable / not production /
 * the call failed — never throws). There is NO reload: the current page
 * keeps its controller until the next navigation (per the no-forced-reload
 * policy); subsequent boots are SW-free.
 *
 * `testEnv` is the same test seam as `registerServiceWorker` (under
 * `node --test`, `import.meta.env` is undefined, so unit tests inject
 * `{ PROD: true }` here). Production callers omit it.
 */
export async function unregisterServiceWorker(testEnv?: {
  PROD?: boolean;
}): Promise<boolean> {
  if (typeof window === "undefined") return false;
  const env = testEnv ?? viteEnv();
  if (!env.PROD) return false;
  if (!("serviceWorker" in navigator)) return false;
  try {
    const registration = await navigator.serviceWorker.getRegistration();
    if (!registration) return false;
    return await registration.unregister();
  } catch {
    return false; // never break the app from a kill-switch path
  }
}

/**
 * Register the service worker and poll for updates in the background.
 * Resolves with a handle once a waiting worker exists, or null when service
 * workers are unavailable / registration is skipped (dev, insecure context).
 *
 * `testEnv` is a test seam: under `node --test`, `import.meta.env` is
 * undefined, so unit tests inject `{ PROD: true, BASE_URL: ... }` here.
 * Production callers omit it.
 */
export async function registerServiceWorker(testEnv?: {
  PROD?: boolean;
  BASE_URL?: string;
}): Promise<{
  waiting: ServiceWorker;
  handle: PwaUpdateHandle;
} | null> {
  if (typeof window === "undefined") return null;
  const env = testEnv ?? viteEnv();
  if (!env.PROD) return null;
  if (!("serviceWorker" in navigator)) return null;

  let registration: ServiceWorkerRegistration;
  try {
    registration = await navigator.serviceWorker.register(swUrl(env.BASE_URL), {
      scope: env.BASE_URL ?? "/",
      // Update checks must never be answered from the HTTP cache: a cached
      // sw.js byte-compares equal to the running worker, so no waiting
      // worker ever appears and the update pill never shows (FW-09.21).
      updateViaCache: "none",
    });
  } catch {
    return null; // e.g. Pages preview without the file — never break the app
  }

  let waiting: ServiceWorker | null = registration.waiting;
  let disposed = false;
  let notified = false;
  let reloaded = false;
  let updateRequested = false;
  let lastVisibilityCheck = 0;
  let notifyWaiting: ((w: ServiceWorker) => void) | null = null;

  const notify = (w: ServiceWorker) => {
    waiting = w;
    if (notified || disposed) return;
    notified = true;
    notifyWaiting?.(w);
  };

  const track = (w: ServiceWorker | null) => {
    if (!w) return;
    if (w.state === "installed" && navigator.serviceWorker.controller) {
      notify(w);
      return;
    }
    w.addEventListener("statechange", () => {
      if (
        w.state === "installed" &&
        navigator.serviceWorker.controller &&
        !disposed
      ) {
        notify(w);
      }
    });
  };

  track(registration.waiting);
  // A worker may already be installing when register() resolves (the
  // browser's navigation check started it): no updatefound fires for it,
  // so track it directly or its installed state is never noticed.
  track(registration.installing);
  registration.addEventListener("updatefound", () => track(registration.installing));

  const poll = () => {
    if (disposed) return;
    registration.update().catch(() => {});
  };
  const pollTimer = window.setInterval(poll, POLL_INTERVAL_MS);
  // Check once at boot (FW-09.21): without this, discovery waited for the
  // hourly interval, a visibility flip, or the browser's own
  // 24h-throttled navigation check — in a normal session the update pill
  // simply never appeared. The boot check also starts the visibility
  // throttle clock so a quick tab flip does not double-check.
  lastVisibilityCheck = Date.now();
  poll();

  const onVisibility = () => {
    if (document.visibilityState !== "visible" || disposed) return;
    const now = Date.now();
    if (now - lastVisibilityCheck < VISIBILITY_THROTTLE_MS) return;
    lastVisibilityCheck = now;
    poll();
  };
  document.addEventListener("visibilitychange", onVisibility);

  // The new worker takes control after SKIP_WAITING — reload exactly once so
  // the player gets the fresh shell. The reload is gated on updateRequested:
  // controllerchange also fires for the first-install claim (null -> worker)
  // and when another tab activates an update — neither may bounce this page.
  // A reload loop would need the new bundle to immediately find *another*
  // waiting worker, which cannot happen from a single update.
  const onControllerChange = () => {
    if (reloaded || disposed || !updateRequested) return;
    reloaded = true;
    window.location.reload();
  };
  navigator.serviceWorker.addEventListener("controllerchange", onControllerChange);

  // Deferred update (mid-game gate): when the player taps "Update now"
  // while a game is in flight, applyUpdate arms `deferred` instead of
  // posting SKIP_WAITING — a reload there would eject the player from
  // the live case. The gate subscription below fires the update the
  // moment the last in-flight claim is released (the game ended or
  // the player left it), which is the safe boundary.
  let deferred = false;
  const deferredListeners = new Set<() => void>();
  const setDeferred = (next: boolean) => {
    if (deferred === next) return;
    deferred = next;
    for (const listener of [...deferredListeners]) listener();
  };
  const postSkipWaiting = () => {
    const w = waiting;
    if (!w) return;
    // The player chose to update — mark it so the controllerchange that
    // follows activation reloads this page exactly once.
    updateRequested = true;
    // Ask politely; the worker activates on its own terms, then
    // controllerchange fires and we reload once.
    w.postMessage({ type: "SKIP_WAITING" });
  };
  const unsubscribeGate = subscribeUpdateBlock(() => {
    if (disposed || !deferred || isUpdateBlocked()) return;
    setDeferred(false);
    postSkipWaiting();
  });

  const handle: PwaUpdateHandle = {
    applyUpdate: () => {
      if (!waiting) return false;
      if (isUpdateBlocked()) {
        setDeferred(true);
        return false;
      }
      postSkipWaiting();
      return true;
    },
    cancelDeferredUpdate: () => setDeferred(false),
    isUpdateDeferred: () => deferred,
    subscribe: (listener) => {
      deferredListeners.add(listener);
      return () => {
        deferredListeners.delete(listener);
      };
    },
    dispose: () => {
      disposed = true;
      deferred = false;
      deferredListeners.clear();
      unsubscribeGate();
      window.clearInterval(pollTimer);
      document.removeEventListener("visibilitychange", onVisibility);
      navigator.serviceWorker.removeEventListener(
        "controllerchange",
        onControllerChange,
      );
    },
  };

  if (waiting) {
    return { waiting, handle };
  }
  // Otherwise resolve when the first waiting worker appears.
  return new Promise((resolve) => {
    notifyWaiting = (w) => resolve({ waiting: w, handle });
  });
}
