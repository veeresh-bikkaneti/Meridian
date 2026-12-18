/**
 * Screen hashes (item 8, invariants INV3/INV5).
 *
 * Each in-app screen in game-app.tsx gets its own hash, pushed with
 * `history.pushState` when the screen changes, so the browser Back
 * button returns to the previous screen instead of leaving the site
 * (game-app historically only called `replaceState`, so Back exited).
 * A shared link carrying one of these hashes opens the screen it
 * names. Hashes are fragments, never sent to a server, and the map
 * below is the whole contract — screens not listed (the admin-1
 * drill-down, which needs a country id the hash does not carry)
 * keep today's behaviour and push nothing. A quiz run in progress
 * is `globe` whatever its edition (Expeditions, Review, challenge):
 * it pushes `#play`, so Back pops to the screen that opened it
 * (the Map Games shelf, Home, a region list) instead of leaving
 * the URL naming that screen while the run stays mounted. `#play`
 * is not a deep link — a fresh visit carrying it has no run to
 * show and lands on Home (use-shell-router).
 *
 * Keys are game-app's `inAppScreen` values. `#c=…` friend-challenge
 * fragments are handled at boot before this map is ever consulted,
 * and home section fragments (`#home-about`, …) are deliberately
 * unmapped: they are scroll targets on Home, not screens.
 */
const SCREEN_TO_HASH: Readonly<Record<string, string>> = {
  home: "#home",
  globe: "#play",
  geodetective: "#geodetective",
  coldtrail: "#coldtrail",
  subjects: "#why-learn",
  mapgames: "#map-games",
  "menu:countries": "#list/countries",
  "menu:states": "#list/states",
};

const HASH_TO_SCREEN: Readonly<Record<string, string>> = Object.fromEntries(
  Object.entries(SCREEN_TO_HASH).map(([screen, hash]) => [hash, screen]),
);

/** The hash for an in-app screen, or null when the screen has none. */
export function hashForScreen(screen: string): string | null {
  return SCREEN_TO_HASH[screen] ?? null;
}

/** Home section fragments (#home-journal, #home-about, #home-map-games,
 * #home-grownups) are scroll targets on Home, not screens. The shell
 * must never push #home over one: that erased the destination of every
 * JOURNAL / ABOUT / JOIN click from a non-Home page (owner bug
 * 2026-12-18 — hash landed, page stayed at the top, pill stayed lit). */
export function isHomeSectionHash(hash: string): boolean {
  return /^#home-[a-z][a-z-]*$/.test(hash);
}

/** The in-app screen a hash names, or null when it names none. */
export function screenForHash(hash: string): string | null {
  if (!hash.startsWith("#")) return null;
  return HASH_TO_SCREEN[hash] ?? null;
}

/** What a popstate (Back / Forward) should do, decided purely so the
 * run-exit rule is unit-tested, not only e2e-covered. */
export type PopstateAction =
  | { kind: "ignore" }
  | { kind: "rewrite"; hash: string }
  | { kind: "show"; screen: string; exitRun: boolean };

export function popstateAction(
  hash: string,
  hasRun: boolean,
  currentScreen: string,
): PopstateAction {
  const target = screenForHash(hash);
  if (target === null) {
    // Back from #play onto a hash-less entry (the phantom entry the
    // seeding usually prevents): the run must not stay mounted over
    // a URL that names nothing — exit it and land on Home, rewriting
    // the entry so URL and screen agree. Other unmapped fragments
    // (#c=…, home sections) are not screens; leave them alone.
    if (hash === "" && hasRun) {
      return { kind: "show", screen: "home", exitRun: true };
    }
    return { kind: "ignore" };
  }
  if (target === "globe") {
    // Forward onto a run entry whose run already ended: no run to
    // show, so rewrite the entry to the screen actually showing. A
    // live run already owns the screen; nothing to do.
    if (hasRun) return { kind: "ignore" };
    const current = hashForScreen(currentScreen);
    return current === null
      ? { kind: "ignore" }
      : { kind: "rewrite", hash: current };
  }
  // Back out of a run pops to the screen that opened it: exit the
  // run first, then show the popped-to screen.
  return { kind: "show", screen: target, exitRun: hasRun };
}
