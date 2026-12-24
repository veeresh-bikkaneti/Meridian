/**
 * Meridian service worker — static GitHub Pages build.
 *
 * Design (per Veeresh's requirement): background update polling with a
 * user-approved activation, NEVER an aggressive cache clear or forced
 * reload. Active game states survive until the player taps "Update".
 *
 * VERSION carries the build id, stamped in by scripts/fingerprint-sw.mjs
 * (postbuild:pages) — never edit the __BUILD_ID__ placeholder by hand.
 * Browsers detect SW updates by byte-comparing this file, so a fresh
 * VERSION per deploy is what makes the update toast fire at all. It also
 * versions the cache names, so each deploy gets clean caches.
 *
 * Strategy:
 * - install: precache the app shell + offline page under a VERSIONED cache.
 *   No skipWaiting here — the new worker waits until the user approves.
 * - activate: delete only caches from older VERSIONS, then claim clients
 *   (claiming does not reload pages).
 * - fetch:
 *   - navigations → cache-first from THIS version's shell cache, each
 *     route under its OWN URL, so a waiting update cannot leak in
 *     through a reload/navigation before the player taps "Update"
 *     (owner, 2026-12-22) and a deep link never receives the Home
 *     document (prod serves a different document per route). Every
 *     known route document is precached at install, so even a route
 *     first visited after a new deploy lands serves the running
 *     version until the tap (rock review, 2026-12-24). Network only
 *     on a shell-cache miss (unknown route, a route whose precache
 *     failed, or after a chunk 404 evicted the pinned documents —
 *     see the static-asset handler); offline, a miss falls back to
 *     the cached Home shell (main's behavior), and to offline.html
 *     only when no shell is cached.
 *     Platform ceiling: if every tab closes, the browser activates the
 *     waiting worker itself on next open — no page code can prevent
 *     that lifecycle step; the tap gate covers every in-session path.
 *   - <BASE>flags.json → network-first with a small versioned cache,
 *     fall back to the cached flags only when the network fails. A remote
 *     kill decision must propagate immediately — never serve a stale
 *     flags.json when the network works, even for clients whose SW update
 *     is still waiting (see note below).
 *   - same-origin static assets (JS/CSS/images/data chunks, home-page comet
 *     TTS audio, __grok PWA assets, loop edition data) → cache-first,
 *     populating the cache on network hits (stale-while-revalidate would
 *     also work; cache-first keeps chunk URLs — which are content-hashed —
 *     stable and fast).
 *     Loop clue data (<BASE>loop/, ~13 MB total) is cache-first at
 *     RUNTIME only — the whole deck is deliberately NOT precached at install
 *     (too big for a background install, especially on the older devices
 *     this game targets). Only loop/manifest.json (60 bytes) is precached
 *     so resume + search always work offline; clues and loop/names.v2.json
 *     (5.2 MB) populate the cache on first online use and are then fully
 *     playable offline.
 *   - <BASE>videos/ (the Why Learn montage film + poster, and the
 *     journal manifests + caption files that also live under videos/)
 *     → network-first with a cache fallback in the versioned asset
 *     cache. The URLs are unhashed and re-cuts ship by replacing the
 *     files in place, so cache-first would pin returning users to a
 *     stale film; network-first serves the fresh cut online. Only full
 *     200 responses are cached: the poster (a plain GET) is therefore
 *     reliably available offline, while the film — normally fetched
 *     with range requests and answered 206 — is cached only if a
 *     browser fetches it whole, so offline film replay is NOT
 *     guaranteed by this branch. How a media element handles a stored
 *     200 answering a range request is browser-dependent and is
 *     unverified in a real browser. (Before this branch, videos were
 *     the one picker asset class with no SW handling at all — QA/UI-UX
 *     council, 2026-11-16.)
 *   - everything else (map tiles, cross-origin) → pass through untouched
 *   - same-origin non-asset, non-flags requests (build-meta.json, API-ish)
 *     → network only. Note: service workers deployed BEFORE this rule
 *     handle flags.json with this network-default fallback, so a remote
 *     kill decision still reaches old clients whenever they are online —
 *     they just lose the offline-cache fallback until their SW updates.
 * - message { type: "SKIP_WAITING" } → self.skipWaiting(), sent only from
 *   the in-app "Update available" toast after the user taps it.
 */

const VERSION = "meridian-__BUILD_ID__";
const SHELL_CACHE = `meridian-shell-${VERSION}`;
const ASSET_CACHE = `meridian-assets-${VERSION}`;
const FLAGS_CACHE = `meridian-flags-${VERSION}`;
// BASE is derived from where this file is served, never hardcoded: the
// same sw.js ships in the GitHub Pages build (served at /Meridian/sw.js →
// BASE "/Meridian/") and the Cloudflare Workers build (served at /sw.js →
// BASE "/"). Registration (src/lib/pwa.ts) already uses BASE_URL for the
// script URL and scope, so this always equals the app's base path.
// A hardcoded "/Meridian/" here meant the Cloudflare build precached
// 404s and never cached its own assets (review finding P1-4, 2026-10-21).
const BASE = new URL("./", self.location.href).pathname;
const OFFLINE_URL = `${BASE}offline.html`;
const START_URL = BASE;
const FLAGS_URL = `${BASE}flags.json`;

const SHELL_URLS = [START_URL, OFFLINE_URL, `${BASE}manifest.webmanifest`];

// Every known route document (src/routes/*.tsx minus the root/index,
// which START_URL covers), precached at install into THIS version's
// shell cache. Without this, only Home was pinned: the first load of
// any other route while an update waited fetched the NEW deploy's
// document before the player tapped "Update" (rock review,
// 2026-12-24). Keep in step with src/routes/ — a route missing here
// reopens that leak for its first visit. Each is added individually
// and fail-soft, so one route failing to precache never blocks the
// shell or the other routes; that route then falls back to network
// online / the cached Home shell offline, as before.
const ROUTE_URLS = [
  "board",
  "contact",
  "credits",
  "flags",
  "kanban",
  "privacy",
].map((route) => `${BASE}${route}`);

// Tiny loop bootstrap files precached at install so resume + search work
// offline even before the loop screen is ever opened. Deliberately NOT the
// whole <BASE>loop/ deck: clues (~1.5 MB) and names.v2.json (5.2 MB) are
// runtime-cached on first online use instead (see the strategy note above).
const LOOP_PRECACHE_URLS = [`${BASE}loop/manifest.json`];
// Storyteller home handoff (H1): runtime-cache preferred over install
// precache for oldest devices. Install-precache ONLY the idle pose +
// greet-01 mp3; the pointing pose + greet-02…06 mp3s lazy-load via the
// runtime cache-first static-asset handler below (isStaticAsset covers
// <BASE>audio/, <BASE>images/ and <BASE>assets/).
// Each asset is added individually so one missing file (e.g. greet-01.mp3
// before the TruthTeller voice lands) never blocks the others.
const STORYTELLER_H1_PRECACHE_URLS = [
  `${BASE}images/storyteller/storyteller.jpg`,
  `${BASE}audio/storyteller/greet-01.mp3`,
];

self.addEventListener("install", (event) => {
  event.waitUntil(
    caches
      .open(SHELL_CACHE)
      .then((cache) =>
        cache
          .addAll(SHELL_URLS)
          .catch(() => {
            // A failed precache must never block installation; runtime
            // caching still covers the shell on first visit.
          })
          .then(() =>
            Promise.allSettled(
              ROUTE_URLS.map((url) => cache.add(url).catch(() => {})),
            ),
          ),
      )
      .then(() => caches.open(ASSET_CACHE))
      .then((cache) => cache.addAll(LOOP_PRECACHE_URLS))
      .catch(() => {
        // Same fail-soft rule: a missing manifest at install time must not
        // block the worker; the runtime cache-first handler covers it.
      }),
  );
  // Best-effort: the storyteller H1 assets land in the versioned asset
  // cache so the home greeting works offline. A failure here must never
  // block installation — and one missing asset must not block the others.
  event.waitUntil(
    caches.open(ASSET_CACHE).then((cache) =>
      Promise.allSettled(
        STORYTELLER_H1_PRECACHE_URLS.map((url) =>
          cache.add(url).catch(() => {}),
        ),
      ),
    ),
  );
});

self.addEventListener("activate", (event) => {
  event.waitUntil(
    caches
      .keys()
      .then((keys) =>
        Promise.all(
          keys
            .filter(
              (k) =>
                k.startsWith("meridian-shell-") ||
                k.startsWith("meridian-assets-") ||
                k.startsWith("meridian-flags-"),
            )
            .filter(
              (k) =>
                k !== SHELL_CACHE && k !== ASSET_CACHE && k !== FLAGS_CACHE,
            )
            .map((k) => caches.delete(k)),
        ),
      )
      .then(() => self.clients.claim()),
  );
});

self.addEventListener("message", (event) => {
  if (event.data && event.data.type === "SKIP_WAITING") {
    self.skipWaiting();
  }
});

function isSameOrigin(url) {
  return new URL(url).origin === self.location.origin;
}

function isStaticAsset(pathname) {
  return (
    pathname.startsWith(`${BASE}assets/`) ||
    pathname.startsWith(`${BASE}icons/`) ||
    // Home-page comet greeting TTS (synthesized SFX needs no caching —
    // only this TTS audio is a real file).
    pathname.startsWith(`${BASE}audio/`) ||
    // Storyteller H1 poses + storyteller-assets.json manifest: runtime
    // cache-first (lazy-load; only the idle pose is install-precached).
    pathname.startsWith(`${BASE}images/`) ||
    // __grok PWA install-page assets.
    pathname.startsWith(`${BASE}__grok/`) ||
    // Loop edition data: runtime cache-first only (see install — the deck
    // itself is never precached; clues/names.v2.json populate on first use).
    // NOTE: fetchJson uses `cache: "no-store"`; that does NOT bypass the
    // service worker — the fetch event still fires, caches.match() still
    // hits, and the network response is still cached. Verified by the
    // offline Playwright spec (tests/e2e/offline-content.spec.ts).
    pathname.startsWith(`${BASE}loop/`) ||
    pathname === `${BASE}favicon.svg` ||
    pathname === `${BASE}manifest.webmanifest` ||
    pathname.startsWith(`${BASE}data/`)
  );
}

self.addEventListener("fetch", (event) => {
  const { request } = event;
  if (request.method !== "GET") return;
  const url = new URL(request.url);
  if (!isSameOrigin(request.url)) return; // map tiles etc.: untouched

  // Navigations: cache-first from this version's shell cache, keyed by
  // the route's own pathname. The old network-first rule leaked a new
  // deploy's shell into any reload or navigation while its worker was
  // still waiting for the player's tap (owner, 2026-12-22: "pwa update
  // pill doesnt wait until user clicks"). Serving only this version's
  // cached document keeps the running version pinned until
  // SKIP_WAITING activates the waiting worker, whose own shell cache
  // then serves the post-tap reload. Keying by pathname (not the start
  // URL) matters because prod serves a different document per route:
  // answering /privacy or /detective with the cached Home document
  // shows the wrong page. The query string is not part of the key —
  // the document for a route does not change with it.
  // Network is touched only on a miss for that route: an unknown
  // route, a route whose install precache failed, or after the
  // static-asset handler evicted the pinned documents because a
  // hashed chunk 404'd (chunk-recovery's reload must reach the
  // current shell). A fresh network document is cached under its own
  // pathname so later navigations to that route pin to it again.
  // Offline, a miss serves the cached Home shell — the app boots and
  // the client router can still render — matching main's fallback;
  // offline.html is only for when no shell is cached at all.
  if (request.mode === "navigate") {
    const routeKey = url.pathname;
    event.respondWith(
      caches
        .open(SHELL_CACHE)
        .then((cache) => cache.match(routeKey))
        .then(
          (cached) =>
            cached ||
            fetch(request)
              .then((res) => {
                // Only cache successful responses — a 404 document must
                // never become the pinned copy for its route.
                if (res.ok) {
                  const copy = res.clone();
                  caches
                    .open(SHELL_CACHE)
                    .then((c) => c.put(routeKey, copy));
                }
                return res;
              })
              .catch(() =>
                caches
                  .match(START_URL)
                  .then((shell) => shell || caches.match(OFFLINE_URL)),
              ),
        ),
    );
    return;
  }

  // Feature flags: network-first. A remote kill decision must reach
  // clients immediately — never serve a stale cached flags.json when the
  // network works. Fall back to the last-known flags only when the network
  // fails (offline), and the page itself falls back to its baked-in
  // defaults when even that is absent. The response is cached on success
  // so the offline fallback exists.
  if (url.pathname === FLAGS_URL) {
    event.respondWith(
      fetch(request)
        .then((res) => {
          if (res.ok) {
            const copy = res.clone();
            caches.open(FLAGS_CACHE).then((c) => c.put(FLAGS_URL, copy));
          }
          return res;
        })
        .catch(() => caches.match(FLAGS_URL)),
    );
    return;
  }

  // Videos (the montage film + poster): network-first with a cache
  // fallback — see the strategy note at the top of this file. Only full
  // 200 responses are cached (a 206 range response must never be stored).
  if (url.pathname.startsWith(`${BASE}videos/`)) {
    event.respondWith(
      fetch(request)
        .then((res) => {
          if (res.status === 200) {
            const copy = res.clone();
            caches.open(ASSET_CACHE).then((c) => c.put(request, copy));
          }
          return res;
        })
        .catch(() => caches.match(request)),
    );
    return;
  }

  // Versioned static assets: cache-first (content-hashed URLs are immutable).
  if (isStaticAsset(url.pathname)) {
    event.respondWith(
      caches.match(request).then(
        (cached) =>
          cached ||
          fetch(request).then((res) => {
            if (res.ok) {
              const copy = res.clone();
              caches.open(ASSET_CACHE).then((c) => c.put(request, copy));
            } else if (
              res.status === 404 &&
              url.pathname.startsWith(`${BASE}assets/`)
            ) {
              // A hashed chunk a cached document references is gone (a
              // deploy rotated it): evict every pinned route document
              // (the offline page and manifest stay) so
              // chunk-recovery's reload misses the shell cache and
              // fetches the current document from the network. Without
              // this, cache-first navigations would reload the same
              // stale document forever — on deep links too, not just
              // Home, now that each route pins under its own URL.
              caches
                .open(SHELL_CACHE)
                .then((c) =>
                  c
                    .keys()
                    .then((keys) =>
                      Promise.all(
                        keys
                          .filter((req) => {
                            const path = new URL(req.url).pathname;
                            return (
                              path !== OFFLINE_URL &&
                              path !== `${BASE}manifest.webmanifest`
                            );
                          })
                          .map((req) => c.delete(req)),
                      ),
                    ),
                )
                .catch(() => {});
            }
            return res;
          }),
      ),
    );
  }
  // Same-origin non-asset requests (build-meta.json, API-ish): network only.
});
