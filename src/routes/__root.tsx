import { BRAND } from "@/game/brand";
import { createRootRoute, HeadContent, Outlet, Scripts } from "@tanstack/react-router";
import { PreviewHostBridge } from "@/components/preview-host-bridge";
import { registerBrowserStorage } from "@/platform/storage/register";
import { getSessionStorageItem, setSessionStorageItem } from "@/platform/storage/browser-storage";
import { STORAGE_KEYS } from "@/platform/storage/keys";
import { registerServiceWorker, unregisterServiceWorker, type PwaUpdateHandle } from "@/lib/pwa";
import { isEnabled, loadFlags } from "@/lib/flags";
import { SHARE_DESCRIPTION, SHARE_TITLE, shareMetaTags, shareOrigin } from "@/lib/og/share-meta";
import { useEffect, useState } from "react";
import { cfBeaconScript } from "@/lib/web-analytics";
import appCss from "../styles.css?url";

const APP_NAME = BRAND.name;

// Feature-flag overrides load network-first in parallel with boot. The
// production load is memoized, so this kickoff and the PwaUpdateToast
// effect below share one fetch — it never blocks first paint and never
// rejects. The effect awaits the shared promise before reading the flag,
// so a remote kill decision wins the boot-time race deterministically.
void loadFlags();

// Storage wiring: the domain stores read their storage through
// slots that only the shell may fill (the age-profile slot and
// the game slot) — register the browser backends once, here at
// startup. Each backend resolves the browser's storage lazily
// per call, so this is inert on the server and in any
// environment where storage is blocked.
registerBrowserStorage();

/**
 * Non-blocking "update available" banner, in normal flow above the
 * page so it never overlaps hero text or cards. Appears only after the player has
 * been offered the update — tapping it activates the waiting service worker
 * and reloads once. Mid-game, the tap defers instead: the toast says the
 * update will install as soon as the game ends, and it fires at that
 * boundary. Dismissing leaves the current game untouched (and cancels a
 * deferral); the update applies on the next fresh load.
 */
function readUpdateDismissed(): boolean {
  return getSessionStorageItem(STORAGE_KEYS.pwaUpdateDismissed) === "1";
}

function PwaUpdateToast() {
  const [handle, setHandle] = useState<PwaUpdateHandle | null>(null);
  // "Later" lasts the whole session: the dismissal is kept in
  // session storage, so route changes and full reloads to other
  // pages (/kanban, /board) do not bring the banner back. A new
  // session may offer the update again.
  const [dismissed, setDismissed] = useState(readUpdateDismissed);
  const [deferred, setDeferred] = useState(false);

  // Follow the handle's deferred state: it flips when the player taps
  // "Update now" mid-game and again when the deferral fires or is
  // cancelled.
  useEffect(() => {
    if (!handle) return;
    setDeferred(handle.isUpdateDeferred());
    return handle.subscribe(() => setDeferred(handle.isUpdateDeferred()));
  }, [handle]);

  useEffect(() => {
    let active = true;
    let current: PwaUpdateHandle | null = null;
    // Kill-switch: await the shared flags load BEFORE reading the flag, so
    // a remote off wins the boot-time race deterministically (a synchronous
    // read here would always see the baked-in default while the fetch is in
    // flight). The ~1.5s timeout bounds the delay; first paint is
    // unaffected — the effect runs post-commit and only SW registration
    // defers on a hanging network.
    loadFlags().then(() => {
      if (!active) return;
      if (!isEnabled("pwaUpdateToast")) {
        // Make the kill-switch real: unregister any live registration so
        // the app actually becomes SW-free. No reload — the current page
        // keeps its controller until the next navigation (no-forced-reload
        // policy); subsequent boots have no service worker at all.
        void unregisterServiceWorker();
        return;
      }
      registerServiceWorker().then((result) => {
        if (!active) {
          result?.handle.dispose();
          return;
        }
        if (result) {
          current = result.handle;
          setHandle(result.handle);
        }
      });
    });
    return () => {
      active = false;
      current?.dispose();
    };
  }, []);

  if (!handle || dismissed) return null;
  const dismiss = () => {
    // "Later" also cancels an armed deferral: the update then applies
    // on the next fresh load, as before.
    handle.cancelDeferredUpdate();
    setSessionStorageItem(STORAGE_KEYS.pwaUpdateDismissed, "1");
    setDismissed(true);
    // The toast unmounts, which would drop a keyboard user's focus to
    // <body>. Hand focus to the main landmark instead (no-op if absent).
    requestAnimationFrame(() => {
      const main = document.querySelector("main");
      if (main instanceof HTMLElement) {
        if (!main.hasAttribute("tabindex")) main.setAttribute("tabindex", "-1");
        main.focus({ preventScroll: true });
      }
    });
  };
  return (
    <div
      className="relative z-[1] mx-4 mt-4 flex max-w-md items-center justify-between gap-3 rounded-xl border border-line bg-surface p-4 text-sm text-fg shadow-lg sm:mx-auto"
      data-testid="pwa-update-banner"
    >
      <p role="status">
        {deferred
          ? "This update will install as soon as this game ends."
          : "A new version is ready to install."}
      </p>
      <div className="flex shrink-0 items-center gap-2">
        <button
          type="button"
          className="min-h-11 rounded-full px-3 py-1.5 text-sm text-muted hover:text-fg"
          onClick={dismiss}
        >
          Later
        </button>
        {deferred ? (
          <button
            type="button"
            disabled
            className="min-h-11 rounded-full bg-accent px-4 py-1.5 text-sm font-medium text-accent-fg opacity-60"
          >
            After this game
          </button>
        ) : (
          <button
            type="button"
            className="min-h-11 rounded-full bg-accent px-4 py-1.5 text-sm font-medium text-accent-fg"
            onClick={() => handle.applyUpdate()}
          >
            Update now
          </button>
        )}
      </div>
    </div>
  );
}

/**
 * Site analytics — Cloudflare Web Analytics only, cookieless, optional.
 *
 * COPPA decision (owner, 2026-10-21): Google Analytics and Microsoft
 * Clarity were removed entirely; see src/lib/web-analytics.ts for the
 * rationale. The beacon renders only when VITE_CF_BEACON_TOKEN is set at
 * build time — unset/invalid → nothing renders (fail-closed). Privacy
 * page: src/routes/privacy.tsx.
 */
function AnalyticsTags() {
  const beacon = cfBeaconScript(import.meta.env.VITE_CF_BEACON_TOKEN);
  return beacon ? <script {...beacon} /> : null;
}

export const Route = createRootRoute({
  head: () => ({
    meta: [
      { charSet: "utf-8" },
      { name: "viewport", content: "width=device-width, initial-scale=1" },
      { title: APP_NAME },
      { name: "description", content: SHARE_DESCRIPTION },
      { name: "theme-color", content: "#101211" },
      ...shareMetaTags({
        title: SHARE_TITLE,
        description: SHARE_DESCRIPTION,
        origin: shareOrigin(import.meta.env.BASE_URL),
      }),
    ],
    links: [
      { rel: "icon", type: "image/svg+xml", href: `${import.meta.env.BASE_URL}favicon.svg` },
      { rel: "stylesheet", href: appCss },
      // Static PWA manifest (public/manifest.webmanifest). The dev-only
      // /__grok/manifest.webmanifest is middleware-served and 404s on the
      // static Pages build — never point at it here.
      { rel: "manifest", href: `${import.meta.env.BASE_URL}manifest.webmanifest` },
      { rel: "apple-touch-icon", href: `${import.meta.env.BASE_URL}icons/icon-192.png` },
    ],
  }),
  component: () => (
    <html lang="en" suppressHydrationWarning>
      <head>
        <HeadContent />
        <AnalyticsTags />
      </head>
      <body>
        <PreviewHostBridge />
        <PwaUpdateToast />
        <Outlet />
        <Scripts />
      </body>
    </html>
  ),
});
