/**
 * F2 bundle split — the GeoDetective (Loop) / Cold Trail lazy boundary
 * in game-app.tsx.
 *
 * LoopScreen and TrailScreen statically import LoopMap, which
 * value-imports maplibre-gl (~1.1 MB) plus its stylesheet. While
 * game-app imported the two screens statically, the whole map library
 * landed in the preloaded route chunk and every home visit paid for it.
 * The screens are play-intent only, so they load through React.lazy —
 * the SatelliteMap pattern — behind Suspense (SessionLoadingFallback:
 * a destination-named role="status" fallback; PR #203 panel replaced
 * the silent BootSplash here) and MapErrorBoundary (chunk failure →
 * reload-retry, never a white screen).
 *
 * game-app.tsx is a large component with no unit-render harness in this
 * repo, so — like the boot-wiring pin in src/map/capability.test.ts —
 * the wiring is pinned by reading the source. The runtime resume path
 * itself (tapping the GeoDetective card reopens the saved mystery
 * without re-dealing) is walked end-to-end by the Playwright specs
 * "reload mid-game lands on Home; tapping in resumes the open mystery
 * without re-dealing" in tests/e2e/geodetective.spec.ts and the boot
 * spec tests/e2e/geodetective-boot-home.desktop.spec.ts. B7 (owner
 * ruling, 2026-11-09): boot NEVER auto-opens from the saved
 * meridian.loop.open flag — the flag restores nothing on boot.
 */
import { describe, it } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const here = dirname(fileURLToPath(import.meta.url));
const gameAppSource = readFileSync(join(here, "../routes/-game-app.tsx"), "utf8");
// TD-06.20b: the GeoDetective tap-in (openGeoDetective) lives in the
// run-flow hook beside the composer now.
const runFlowSource = readFileSync(join(here, "../routes/-game-app/use-run-flow.ts"), "utf8");
// Step 7 (TD-06.7): openRun lives in use-run-controller.ts now.
const runControllerSource = readFileSync(join(here, "use-run-controller.ts"), "utf8");
// Step 14 (TD-06.10): the TrailScreen lazy factory and the leave
// wiring live in src/game/coldtrail/ColdTrailHost.tsx now.
const coldTrailHostSource = readFileSync(
  join(here, "../game/coldtrail/ColdTrailHost.tsx"),
  "utf8",
);
// Step 15 (TD-06.11): the LoopScreen lazy factory and the leave
// wiring live in src/game/loop/GeoDetectiveHost.tsx now.
const geoDetectiveHostSource = readFileSync(
  join(here, "../game/loop/GeoDetectiveHost.tsx"),
  "utf8",
);
// TD-06.15b: the SatelliteMap lazy factory lives in
// src/map/satellite-map-host.tsx now.
const satelliteMapHostSource = readFileSync(
  join(here, "../map/satellite-map-host.tsx"),
  "utf8",
);
// TD-06.16: the home screen (Choose) lives in choose.tsx now.
const chooseSource = readFileSync(join(here, "choose.tsx"), "utf8");
const shelfSource = readFileSync(join(here, "map-games-shelf.tsx"), "utf8");
// TD-06.14 (review finding 4 on #634): the SubjectPicker lazy
// factory lives in src/subjects/shared/SubjectsHost.tsx now.
const subjectsHostSource = readFileSync(
  join(here, "../subjects/shared/SubjectsHost.tsx"),
  "utf8",
);
// TD-06.18b: SessionLoadingFallback lives in
// src/routes/-game-app/-session-loading-fallback.tsx now.
const sessionLoadingFallbackSource = readFileSync(
  join(here, "../routes/-game-app/-session-loading-fallback.tsx"),
  "utf8",
);
// TD-06.19b: the notice elements (loadNotice, discardedNoticeEl, …)
// live in src/routes/-game-app/-shell-notices.tsx now.
const shellNoticesSource = readFileSync(
  join(here, "../routes/-game-app/-shell-notices.tsx"),
  "utf8",
);
// TD-06.19c: the five session branches live in the frame helper now
// (src/components/frame-sessions.tsx); the composer calls
// fillSessionFrame once after the boot gate, and the two registry
// screens render through their own screen modules.
const frameSessionsSource = readFileSync(
  join(here, "frame-sessions.tsx"),
  "utf8",
);
// TD-06.19d: the challenge menu, region lists, and Home live in
// src/components/frame-home.tsx. Cold Trail's persist-on-open and
// Home's age-settings boundary moved with that branch.
const frameHomeSource = readFileSync(join(here, "frame-home.tsx"), "utf8");
const loopScreenModuleSource = readFileSync(
  join(here, "../game/loop/screen-module.tsx"),
  "utf8",
);
const coldTrailScreenModuleSource = readFileSync(
  join(here, "../game/coldtrail/screen-module.tsx"),
  "utf8",
);
const chunkReloadNoticeSource = readFileSync(
  join(here, "use-chunk-reload-notice.ts"),
  "utf8",
);
const loopMapSource = readFileSync(
  join(here, "ui/LoopMap.tsx"),
  "utf8",
);

/** The source between two markers (both must exist). */
function segment(src: string, from: string, to: string): string {
  const start = src.indexOf(from);
  assert.ok(start >= 0, `segment start missing: ${from}`);
  const end = src.indexOf(to, start + from.length);
  assert.ok(end >= 0, `segment end missing: ${to}`);
  return src.slice(start, end);
}

describe("F2 lazy boundary — Loop/Trail are not eagerly imported", () => {
  it("game-app has no static import of either screen", () => {
    assert.ok(
      !/import\s*\{\s*LoopScreen\s*\}/.test(gameAppSource),
      "LoopScreen must not be statically imported (it drags MapLibre in)",
    );
    assert.ok(
      !/import\s*\{\s*TrailScreen\s*\}/.test(gameAppSource),
      "TrailScreen must not be statically imported (it drags MapLibre in)",
    );
  });

  it("both screens are declared via React.lazy over a dynamic import", () => {
    assert.ok(
      geoDetectiveHostSource.includes("const LoopScreen = lazy("),
      "LoopScreen must be a React.lazy component",
    );
    assert.ok(
      coldTrailHostSource.includes("const TrailScreen = lazy("),
      "TrailScreen must be a React.lazy component",
    );
    assert.ok(
      geoDetectiveHostSource.includes('import("@/game/loop/LoopScreen")'),
      "the Loop loader must dynamically import the LoopScreen module",
    );
    assert.ok(
      coldTrailHostSource.includes('import("@/game/coldtrail/TrailScreen")'),
      "the Trail loader must dynamically import the TrailScreen module",
    );
  });

  it("LoopMap still value-imports maplibre-gl (deferred, not removed)", () => {
    assert.ok(
      loopMapSource.includes('from "maplibre-gl"'),
      "LoopMap's MapLibre import is the payload this boundary defers",
    );
  });
});

describe("F2 lazy boundary — restore path crosses Suspense + error boundary", () => {
  it("boot never auto-opens GeoDetective from the saved loopOpen flag (B7)", () => {
    // The 368 rule (owner condition): a bare visit always lands on
    // Home — boot never reads the persisted open flag. The one
    // exception is the error screen's Try again: boot consumes its
    // one-shot session marker (consumeRetryScreen) and loopOpen
    // initialises open only when that marker names GeoDetective.
    assert.ok(
      gameAppSource.includes(
        'const [loopOpen, setLoopOpen] = useState<boolean>(() => bootRetryRef.current === "GeoDetective");',
      ),
      "loopOpen must initialize from the one-shot retry marker only, never from the persisted flag",
    );
    assert.ok(
      gameAppSource.includes("bootRetryRef.current = consumeRetryScreen();"),
      "boot must consume the one-shot retry marker before the open states initialise",
    );
    assert.ok(
      !gameAppSource.includes("useState<boolean>(() => readLoopOpen())"),
      "boot must not read the persisted open flag for its landing",
    );
    // The flag itself still exists: tap-in writes it, leave clears it —
    // only the boot restore is gone.
    assert.ok(
      runFlowSource.includes("writeLoopOpen(true);"),
      "tap-in must still record the open flag (TD-06.20b: in the run-flow hook's openGeoDetective)",
    );
  });

  it("the composer fills the session frame through fillSessionFrame, once, after the boot gate", () => {
    // TD-06.19c: the five session branches live in the helper; the
    // composer owns the frame, the discovery state, and the menu / Home
    // branches below the call.
    assert.equal(
      gameAppSource.split("fillSessionFrame(frame, sessionCtx)").length - 1,
      1,
      "the composer must call fillSessionFrame exactly once",
    );
    assert.ok(
      gameAppSource.indexOf("if (!ready) {") <
        gameAppSource.indexOf("fillSessionFrame(frame, sessionCtx)"),
      "the frame fill runs after the boot gate",
    );
    assert.ok(
      !gameAppSource.includes("<GeoDetectiveHost"),
      "the composer must not render GeoDetectiveHost directly",
    );
    assert.ok(
      !gameAppSource.includes("<ColdTrailHost"),
      "the composer must not render ColdTrailHost directly",
    );
    assert.ok(
      !gameAppSource.includes("<StartingView"),
      "the composer must not render StartingView directly",
    );
    assert.ok(
      !gameAppSource.includes("<Play\n"),
      "the composer must not render Play directly",
    );
    assert.ok(
      !gameAppSource.includes("<ClearedCelebrationDialog"),
      "the composer must not render ClearedCelebrationDialog directly",
    );
  });

  it("the loopOpen branch renders the GeoDetective host inside Suspense + MapErrorBoundary", () => {
    // TD-06.19c: the branch lives in the frame helper. The module
    // claims loopOpen and names its own card; the helper does not
    // hardcode the screen id.
    const branch = segment(
      frameSessionsSource,
      "const open = { loopOpen: ctx.loopOpen",
      "if (ctx.subjectsOpen) {",
    );
    assert.ok(
      loopScreenModuleSource.includes("wants: (state) => state.open?.loopOpen === true"),
      "GeoDetective must claim the loop flag itself",
    );
    assert.ok(
      loopScreenModuleSource.includes('surface: "GeoDetective"'),
      "the GeoDetective module must name its own error-card surface (#210)",
    );
    assert.ok(
      loopScreenModuleSource.includes('loadingLabel: "Loading GeoDetective…"'),
      "the GeoDetective module must name its own session fallback",
    );
    assert.ok(
      loopScreenModuleSource.includes('releaseFlag: "loopOpen"'),
      "leaving GeoDetective must release only the loop flag",
    );
    assert.ok(
      branch.includes("surface={face.surface}"),
      "the registry block's boundary must use the module's surface (#210)",
    );
    assert.ok(
      branch.includes("label={face.loadingLabel}"),
      "the registry block must show the module's session fallback while the chunk loads",
    );
    assert.ok(
      branch.includes("releaseOpenFlag[face.releaseFlag]"),
      "leave must use the module's release flag, not a screen-id ternary",
    );
    assert.ok(
      frameSessionsSource.includes("ctx.setLoopOpen(false);") && frameSessionsSource.includes("ctx.setMapGamesOpen(false);"),
      "the loop flag's closer must clear the shell's open state",
    );
    assert.ok(
      !branch.includes('screenId === "geodetective"'),
      "the helper must not hardcode the GeoDetective screen id",
    );
    assert.ok(
      loopScreenModuleSource.includes("<GeoDetectiveHost"),
      "the GeoDetective module must render GeoDetectiveHost",
    );
    assert.ok(
      geoDetectiveHostSource.includes("<LoopScreen"),
      "the host must render LoopScreen",
    );
    // Step 15 (TD-06.11): the leave wiring is split — the host
    // clears the persisted flag, then the shell callback it was
    // handed clears the open state.
    assert.ok(
      geoDetectiveHostSource.includes("writeLoopOpen(false);"),
      "leaving GeoDetective must clear the persisted flag (host leave wiring)",
    );
    // Boundary outside Suspense, mirroring the SatelliteMap render site.
    assert.ok(
      branch.indexOf("<MapErrorBoundary") < branch.indexOf("<Suspense"),
      "the error boundary wraps the Suspense boundary (SatelliteMap order)",
    );
  });

  it("the coldTrailOpen branch renders the Cold Trail host inside Suspense + MapErrorBoundary", () => {
    // TD-06.19c: same registry block as the loop branch. Cold Trail
    // names its own card and claims only its own flag.
    const branch = segment(
      frameSessionsSource,
      "const open = { loopOpen: ctx.loopOpen",
      "if (ctx.subjectsOpen) {",
    );
    assert.ok(
      coldTrailScreenModuleSource.includes("wants: (state) => state.open?.coldTrailOpen === true"),
      "Cold Trail must claim the cold-trail flag itself",
    );
    assert.ok(
      coldTrailScreenModuleSource.includes('surface: "Cold Trail"'),
      "the Cold Trail module must name its own error-card surface (#210)",
    );
    assert.ok(
      coldTrailScreenModuleSource.includes('loadingLabel: "Loading Cold Trail…"'),
      "the Cold Trail module must name its own session fallback",
    );
    assert.ok(
      coldTrailScreenModuleSource.includes('releaseFlag: "coldTrailOpen"'),
      "leaving Cold Trail must release only the cold-trail flag",
    );
    assert.ok(
      frameSessionsSource.includes("ctx.setColdTrailOpen(false);"),
      "the cold-trail flag's closer must clear the shell's open state",
    );
    assert.ok(
      branch.includes("surface={face.surface}"),
      "Cold Trail uses the same module-owned surface slot",
    );
    assert.ok(
      coldTrailScreenModuleSource.includes("<ColdTrailHost"),
      "the Cold Trail module must render ColdTrailHost",
    );
    assert.ok(
      coldTrailHostSource.includes("<TrailScreen"),
      "the host must render TrailScreen",
    );
  });

  it("BootSplash survives ONLY at the boot !ready gate (PR #203 panel)", () => {
    assert.ok(
      !gameAppSource.includes("fallback={<BootSplash />}"),
      "no Suspense boundary may fall back to the silent boot splash in-session",
    );
    assert.ok(
      !frameSessionsSource.includes("fallback={<BootSplash />}"),
      "the frame helper's Suspense boundaries must not fall back to the silent boot splash either",
    );
    // TD-06.19d: BootSplash survives only at the !ready gate. Screen
    // discovery no longer holds the splash — a slow or failed
    // descriptor chunk must not block Home.
    const bootGate = gameAppSource.slice(
      gameAppSource.indexOf("if (!ready) {"),
      gameAppSource.indexOf("return <BootSplash />;", gameAppSource.indexOf("if (!ready) {")),
    );
    assert.ok(
      gameAppSource.includes("if (!ready) {") &&
        gameAppSource.includes("return <BootSplash />;"),
      "the boot !ready gate keeps the BootSplash",
    );
    assert.ok(
      !bootGate.includes("screens === null") &&
        !gameAppSource.includes("if (!ready || screens === null)"),
      "the boot gate must not wait on screen discovery",
    );
    // Phase 0 slice 1: `export type Drop` moved verbatim to
    // src/game/shell-helpers.ts, so the segment ended at the next
    // declaration after the fallback (ModelAvailability). TD-06.18b:
    // SessionLoadingFallback itself moved verbatim to
    // src/routes/-game-app/-session-loading-fallback.tsx, a file that
    // holds only the component, so the whole file is the segment.
    // What the pin checks — the fallback's role="status" + spinner —
    // is unchanged; the <Suspense fallback={...}> call sites are
    // pinned in the frame helper (registry + subjects branches) and
    // the composer (Home age settings).
    const fallback = sessionLoadingFallbackSource;
    assert.ok(fallback.includes('role="status"'), "the session fallback must announce");
    assert.ok(
      fallback.includes("meridian-spinner"),
      "the session fallback reuses the existing spinner styling",
    );
  });

  it("coldTrailOpen follows the 368 rule: flag written on tap-in/leave, boot restore only via the retry marker", () => {
    // Supersedes the PR #203 reload-restore pin: under the 368 rule
    // (owner condition) a bare visit always lands on Home, so boot
    // must NOT initialise from the persisted flag. The only boot
    // restore is the error screen's Try again — the one-shot session
    // marker consumed next to loopOpen — and coldTrailOpen
    // initialises open only when that marker names Cold Trail.
    assert.ok(
      gameAppSource.includes(
        'const [coldTrailOpen, setColdTrailOpen] = useState<boolean>(() => bootRetryRef.current === "Cold Trail");',
      ),
      "coldTrailOpen must initialize from the one-shot retry marker only, never from the persisted flag",
    );
    assert.ok(
      !gameAppSource.includes("useState<boolean>(() => readColdTrailOpen())"),
      "boot must not read the persisted Cold Trail flag for its landing (368 rule)",
    );
    assert.ok(
      frameHomeSource.includes("writeColdTrailOpen(true);") && frameHomeSource.includes("ctx.setColdTrailOpen(true);"),
      "opening Cold Trail must persist the flag",
    );
    // Step 14 (TD-06.10): the leave wiring is split — the host
    // clears the persisted flag, then the shell callback it was
    // handed clears the open state.
    assert.ok(
      coldTrailHostSource.includes("writeColdTrailOpen(false);"),
      "leaving Cold Trail must clear the persisted flag (host leave wiring)",
    );
    assert.ok(
      frameSessionsSource.includes("ctx.setColdTrailOpen(false);") &&
        frameSessionsSource.includes("onLeave={() => release(ctx, false)}") &&
        frameSessionsSource.includes(
          "ctx.landHomeFocusRef.current = true;\n              release(ctx, true);",
        ),
      "leave clears the shelf flag too; Done keeps it and arms the focus landing",
    );
  });
});

describe("Core F-4 — no component prefetch; territory-data prefetch kept", () => {
  // The F2 component prefetches were REMOVED on purpose: a failed
  // dynamic import() is negatively cached by the browser for the life
  // of the document (see map-error-boundary.tsx), so a transient
  // hover-time failure guaranteed the click itself failed into the
  // error card. Swallowing the rejection in the helper could not help —
  // the module map itself was poisoned. The territory-DATA prefetch
  // stays: its loader evicts a failed load and retries, and a miss
  // degrades fail-closed, never to an error card.
  it("the component-prefetch helpers and their loader calls are gone", () => {
    assert.ok(
      !gameAppSource.includes("prefetchLoopScreen"),
      "prefetchLoopScreen must not exist (negative module caching, Core F-4)",
    );
    assert.ok(
      !gameAppSource.includes("prefetchTrailScreen"),
      "prefetchTrailScreen must not exist (negative module caching, Core F-4)",
    );
    assert.ok(
      !gameAppSource.includes("void loadLoopScreen().catch"),
      "no fire-and-forget component import may remain for Loop",
    );
    assert.ok(
      !gameAppSource.includes("void loadTrailScreen().catch"),
      "no fire-and-forget component import may remain for Trail",
    );
    assert.ok(
      !coldTrailHostSource.includes("void loadTrailScreen().catch"),
      "no fire-and-forget component import may remain for Trail (host)",
    );
    assert.ok(
      !geoDetectiveHostSource.includes("void loadLoopScreen().catch"),
      "no fire-and-forget component import may remain for Loop (host)",
    );
  });

  it("the shelf case-card buttons fire the territory-data prefetch on hover, focus, and pointerdown", () => {
    const loopButton = segment(shelfSource, "onClick={onLoop}", "</button>");
    const trailButton = segment(shelfSource, "onClick={onColdTrail}", "</button>");
    for (const [name, button] of [
      ["GeoDetective", loopButton],
      ["Cold Trail", trailButton],
    ] as const) {
      for (const hook of [
        "onPointerEnter={prefetchTerritoryData}",
        "onPointerDown={prefetchTerritoryData}",
        "onFocus={prefetchTerritoryDataOnFocus}",
      ]) {
        assert.ok(button.includes(hook), `${name} case card missing territory prefetch wiring: ${hook}`);
      }
    }
  });
});

describe("#209 — every gameplay chunk load is timeout-bounded", () => {
  // A hung import never settles, so an unbounded lazy()/await spins
  // its fallback forever. The race in src/lib/chunk-timeout.ts (unit
  // tested there) must wrap: the three lazy factories and openRun's
  // places+territory await. Removing any wrap reopens the hang.
  it("the lazy factories for Loop, Trail, and the satellite map race withChunkTimeout", () => {
    assert.ok(
      chooseSource.includes('withChunkTimeout(import("./home-globe"), "the home globe")'),
      "the home globe's lazy load must be timeout-bounded too — a hang lands on its chunk fallback (#209)",
    );
    assert.ok(
      geoDetectiveHostSource.includes('withChunkTimeout(loadLoopScreen(), "GeoDetective screen")'),
      "LoopScreen's lazy load must be timeout-bounded (#209)",
    );
    assert.ok(
      coldTrailHostSource.includes('withChunkTimeout(loadTrailScreen(), "Cold Trail screen")'),
      "TrailScreen's lazy load must be timeout-bounded (#209)",
    );
    assert.ok(
      satelliteMapHostSource.includes('withChunkTimeout(import("@/map/satellite-map"), "Satellite map")'),
      "the satellite map's lazy load must be timeout-bounded (#209)",
    );
    // TD-06.19c: the host chunks themselves are now dynamic imports
    // (screen.load inside the frame helper). That factory is a new
    // gameplay chunk load and has to take the same race — the inner
    // Loop/Trail wraps do not cover a hung host import.
    assert.ok(
      frameSessionsSource.includes("withChunkTimeout(screen.load(), `${screen.id} host`)"),
      "the registry host chunk must be timeout-bounded (#209)",
    );
  });

  it("openRun races its places+territory await, so a hang lands in the existing start-error catch", () => {
    const openRun = segment(runControllerSource, "const openRun = useCallback(", "const startReview = useCallback(");
    assert.ok(
      openRun.includes("await withChunkTimeout("),
      "openRun's chunk await must be timeout-bounded (#209)",
    );
    assert.ok(
      openRun.indexOf("await withChunkTimeout(") < openRun.indexOf("commit(next);"),
      "the bounded await must precede the run commit",
    );
  });
});

describe("arena Phase 2 (PR #532): boundary-less hosts and notice timing", () => {
  it("F4: AgeAskGate renders inside MapErrorBoundary", () => {
    assert.ok(
      gameAppSource.includes('<MapErrorBoundary surface="Age picker">'),
      "the age-ask gate must show the standard card on a chunk failure, not unmount the app",
    );
  });

  it("F4: every AgeProfileSettings render site renders inside MapErrorBoundary", () => {
    // TD-06.19d: both sites live in frame helpers — subjects in
    // frame-sessions, Home in frame-home. The composer no longer
    // mounts either.
    const sites =
      frameHomeSource.split('<MapErrorBoundary surface="Age settings">').length - 1 +
      frameSessionsSource.split('<MapErrorBoundary surface="Age settings">').length - 1;
    assert.equal(sites, 2, "both settings sites (subjects branch and Home) are wrapped");
    assert.equal(
      gameAppSource.split('<MapErrorBoundary surface="Age settings">').length - 1,
      0,
      "the composer does not mount Age settings itself",
    );
  });

  it("F4: JournalPlayer is wrapped in its fail-closed local boundary, so Home survives its chunk failure", () => {
    assert.ok(chooseSource.includes("<JournalBoundary>"), "the journal player must fail closed in place");
    assert.ok(chooseSource.includes("</JournalBoundary>"), "the journal boundary must close around the player");
  });

  it("F4: GlobeChunkFallback marks itself so the recovery handler stands down", () => {
    // The fallback lives in its own tiny module so choose.tsx can
    // import it statically without pulling home-globe.tsx into the
    // entry bundle (Map Games umbrella entry gate).
    const homeGlobeSource = readFileSync(join(here, "globe-chunk-fallback.tsx"), "utf8");
    assert.ok(
      homeGlobeSource.includes('data-chunk-fallback="globe"'),
      "the globe's graceful fallback must carry data-chunk-fallback",
    );
  });

  it("F7d: the chunk-reload notice is consumed at the ready point, not in the mount effect", () => {
    // TD-06.5: the consume lives in the useChunkReloadNotice hook now;
    // game-app calls the hook's consume at the same ready point, and the
    // hook module holds the one chunk-recovery consume.
    const readyEffect = segment(gameAppSource, "if (ready && !readySignaledRef.current) {", "}, [ready, consumeChunkReloadNoticeOnce]);");
    assert.ok(
      readyEffect.includes("consumeChunkReloadNoticeOnce()"),
      "consume must ride the __meridian_ready signal so a mount-then-stall page keeps its notice for the watchdog",
    );
    assert.equal(
      gameAppSource.split("consumeChunkReloadNoticeOnce()").length - 1,
      1,
      "exactly one consume site in game-app",
    );
    assert.equal(
      chunkReloadNoticeSource.split("consumeChunkReloadNotice()").length - 1,
      1,
      "exactly one chunk-recovery consume site, inside the hook",
    );
  });

  it("F8: the menu loadNotice card offers a reload button beside the message", () => {
    // TD-06.19b: loadNotice is built in the shell-notices module now;
    // the card body segment is read from there.
    // TD-06.19c (#649 nit 3): the label pin is the Button's own
    // content, not any mention — the segment also carries an F8
    // comment naming "Try again", which the old loose pin accepted
    // even with the button deleted.
    const notice = segment(shellNoticesSource, "const loadNotice = startError ? (", "const discardedNoticeEl");
    assert.ok(/>\s*Try again\s*<\/Button>/.test(notice), "the non-stale menu card must not be button-less");
    assert.ok(notice.includes("window.location.reload()"), "the menu card's button is a plain reload, like the in-run variant");
  });
});

describe("TD-06.14 — SubjectsHost keeps SubjectPicker lazy", () => {
  // Review finding 4 on #634: nothing pinned that the picker still
  // loads lazily. A static import would drag the whole subjects
  // chunk (cases + media) into the preloaded route chunk and every
  // home visit would pay for it. The picker is why-learn-card intent
  // only, so it loads through React.lazy behind the composer's
  // Suspense + MapErrorBoundary.
  it("SubjectsHost has no static import of SubjectPicker", () => {
    // G3 (PR B): the alias path is the same violation as the
    // relative path — a static import by either spelling drags the
    // subjects chunk into the preloaded route chunk.
    // TD-06.16 (owner-ruling follow-up): ANY specifier ending in
    // SubjectPicker is the same violation — "../shared/SubjectPicker",
    // "@/subjects/SubjectPicker", "./deep/nested/SubjectPicker", or a
    // bare "SubjectPicker" all statically pull the chunk in. The
    // specifier pattern is (optional path prefix ending in "/") +
    // "SubjectPicker", so no path spelling escapes it. A dynamic
    // import() is not a static import (no `from`, no whitespace
    // after `import`), so the lazy loader below still passes.
    // TD-06.16 (polish): the specifier may also end in
    // "SubjectPicker.tsx" — the ".tsx" suffix is the same module,
    // so the pattern allows an optional ".tsx" before the quote.
    assert.ok(
      !/import\s+[^(\n]*from\s+["'](?:[^"']*\/)?SubjectPicker(?:\.tsx)?["']/.test(subjectsHostSource),
      "SubjectPicker must not be statically imported (it drags the subjects chunk in)",
    );
    assert.ok(
      !/import\s+["'](?:[^"']*\/)?SubjectPicker(?:\.tsx)?["']/.test(subjectsHostSource),
      "SubjectPicker must not be side-effect imported either",
    );
  });

  it("SubjectPicker is not re-exported, by any path ending in SubjectPicker", () => {
    // S1 (review finding on #636): a re-export is the same violation
    // as a static import — `export … from "./SubjectPicker"` (or the
    // aliased spelling) statically pulls the subjects chunk into the
    // preloaded route chunk, so the guard fails on both. A type-only
    // re-export (`export type { … } from …`) is erased at compile
    // time and stays allowed.
    // TD-06.16 (owner-ruling follow-up): the specifier is generalized
    // to ANY path ending in SubjectPicker — `export * from
    // "../shared/SubjectPicker"` and every other spelling fail too.
    // TD-06.16 (polish): the specifier may also end in
    // "SubjectPicker.tsx" — the ".tsx" suffix is the same module.
    assert.ok(
      !/export\s+(?:\{[^}]*\}|\*(?:\s+as\s+\w+)?)\s+from\s+["'](?:[^"']*\/)?SubjectPicker(?:\.tsx)?["']/.test(subjectsHostSource),
      "SubjectPicker must not be re-exported (a re-export statically pulls the subjects chunk in)",
    );
  });

  it("SubjectPicker loads only through a dynamic import() inside React.lazy", () => {
    assert.ok(
      subjectsHostSource.includes('import("./SubjectPicker")'),
      "the picker loader must dynamically import the SubjectPicker module",
    );
    assert.ok(
      subjectsHostSource.includes("const SubjectPickerScreen = lazy("),
      "SubjectPicker must be a React.lazy component",
    );
    assert.ok(
      subjectsHostSource.includes('withChunkTimeout(loadSubjectPicker(), "Subject picker screen")'),
      "the picker load must be timeout-bounded (#209)",
    );
  });
});
