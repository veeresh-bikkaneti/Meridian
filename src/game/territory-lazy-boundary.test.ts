/**
 * F2b bundle split — the countries-50m lazy boundary in territory.ts.
 *
 * While territory.ts statically imported `world-atlas/countries-50m.json`
 * (~206 KB brotli), Rolldown factored the payload into its own PRELOADED
 * chunk and every home visit paid for data whose earliest true need is
 * inside gameplay (scorePlace's region bonus at the first pin drop, the
 * reveal pin-compare, the GeoDetective / Cold Trail territory units).
 * The data now loads only via the dynamic `import()` inside
 * territory.ts's cached-promise loader, started by `preloadTerritory()`.
 *
 * The runtime behavior of the lazy load itself (no load at import,
 * fail-closed sync reads, load-once memoization) is covered by
 * territory.test.ts and reverse-geocode.test.ts. This file pins the
 * WIRING, in the repo's established source-pin style (cf.
 * game-app-lazy-boundary.test.ts): no static import may creep back, and
 * every gameplay entry point must start or await the preload.
 *
 * TD-06.17b (issue #621): the loader MODULE joins the data behind the
 * lazy boundary. The shell's three entry-graph files (use-shell-router,
 * use-run-controller, Choose) import `preloadTerritory` from
 * territory-preload.ts, a starter that dynamically imports
 * territory.ts; the lazy screens keep importing territory.ts directly.
 * The starter's runtime contract is executed in
 * territory-preload.test.ts.
 */
import { describe, it } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const here = dirname(fileURLToPath(import.meta.url));
const territorySource = readFileSync(join(here, "territory.ts"), "utf8");
const gameAppSource = readFileSync(
  join(here, "../routes/-game-app.tsx"),
  "utf8",
);
// TD-06.16: the territory prefetch + edition/case cards live in Choose now.
const chooseSource = readFileSync(
  join(here, "../components/choose.tsx"),
  "utf8",
);
const shelfSource = readFileSync(
  join(here, "../components/map-games-shelf.tsx"),
  "utf8",
);
// TD-06.15b: onReplay lives in PlayLoaded now.
const playLoadedSource = readFileSync(
  join(here, "../components/play-loaded.tsx"),
  "utf8",
);
// Step 7 (TD-06.7): openRun lives in use-run-controller.ts now.
const runControllerSource = readFileSync(
  join(here, "../components/use-run-controller.ts"),
  "utf8",
);
// Step 10 (TD-06.7): the boot effect (incl. the boot restore) lives in
// use-shell-router.ts now.
const routerSource = readFileSync(
  join(here, "../components/use-shell-router.ts"),
  "utf8",
);
const resultCardSource = readFileSync(
  join(here, "../components/result-card.tsx"),
  "utf8",
);
const loopScreenSource = readFileSync(join(here, "loop/LoopScreen.tsx"), "utf8");
const trailScreenSource = readFileSync(
  join(here, "coldtrail/TrailScreen.tsx"),
  "utf8",
);
const scoringSource = readFileSync(join(here, "scoring.ts"), "utf8");
// TD-06.17b: the entry-graph starter that dynamically imports territory.ts.
const territoryPreloadSource = readFileSync(
  join(here, "territory-preload.ts"),
  "utf8",
);
const reverseGeocodeSource = readFileSync(
  join(here, "reverse-geocode.ts"),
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

describe("F2b lazy boundary — territory.ts holds no static atlas import", () => {
  it("the TopoJSON loads only through a dynamic import", () => {
    assert.ok(
      !/^import\s+.*world-atlas\/countries-50m\.json/m.test(territorySource),
      "territory.ts must not statically import countries-50m.json (it re-enters the preloads)",
    );
    assert.ok(
      territorySource.includes('import("world-atlas/countries-50m.json"'),
      "the data must load via a dynamic import() inside territory.ts",
    );
  });

  it("the load is a cached-promise loader behind preloadTerritory", () => {
    assert.ok(
      territorySource.includes("export function preloadTerritory("),
      "preloadTerritory is the public entry point gameplay code awaits",
    );
    assert.ok(
      territorySource.includes("if (!loadPromise)"),
      "the load must be guarded by the cached promise (load-once)",
    );
  });
});

describe("F2b wiring — gameplay entry points start or await the preload", () => {
  it("Choose and the shelf import the shared intent prefetch", () => {
    // One shared helper (territory-preload.ts), used by both card
    // surfaces — no per-screen copies to drift apart.
    for (const [name, src] of [["Choose", chooseSource], ["shelf", shelfSource]] as const) {
      assert.ok(
        src.includes("prefetchTerritoryData,") &&
          src.includes("prefetchTerritoryDataOnFocus,") &&
          src.includes('from "@/game/territory-preload"'),
        `${name} must import the shared intent prefetch (via the entry-graph starter, TD-06.17b)`,
      );
      assert.ok(
        !src.includes("function prefetchTerritoryData"),
        `${name} must not carry its own prefetch copy`,
      );
    }
  });

  it("openRun awaits the preload alongside the places load", () => {
    const openRun = segment(runControllerSource, "const openRun = useCallback(", "const startReview");
    assert.ok(
      openRun.includes("preloadTerritory()"),
      "openRun must preload the territory data before a run commits",
    );
    assert.ok(
      openRun.includes("Promise.all"),
      "the preload must ride in parallel with the places load, not serialize after it",
    );
  });

  it("the edition cards prefetch the data on intent", () => {
    for (const hook of [
      "onPointerEnter={prefetchTerritoryData}",
      "onPointerDown={prefetchTerritoryData}",
      "onFocus={prefetchTerritoryDataOnFocus}",
    ]) {
      assert.ok(shelfSource.includes(hook), `missing edition-card prefetch wiring: ${hook}`);
    }
  });

  it("the Loop/Trail case cards warm the territory data on intent (Core F-4: data prefetch kept, component prefetch removed)", () => {
    // The cards no longer prefetch the screen COMPONENTS (a failed
    // import() is negatively cached for the document's life — see
    // game-app-lazy-boundary.test.ts), but their intent handlers still
    // fire prefetchTerritoryData, whose body is the territory preload.
    assert.ok(
      segment(
        territoryPreloadSource,
        "export function prefetchTerritoryData",
        "export function prefetchTerritoryDataOnFocus",
      ).includes("void preloadTerritory();"),
      "prefetchTerritoryData must start the territory load",
    );
    for (const marker of ["onClick={onLoop}", "onClick={onColdTrail}"]) {
      const button = segment(shelfSource, marker, "</button>");
      assert.ok(
        button.includes("onPointerEnter={prefetchTerritoryData}") &&
          button.includes("onPointerDown={prefetchTerritoryData}") &&
          button.includes("onFocus={prefetchTerritoryDataOnFocus}"),
        `case card at ${marker} must fire the territory prefetch on pointerenter/pointerdown/focus`,
      );
    }
  });

  it("the loader evicts a failed load so the next preload retries (retry-eviction branch)", () => {
    // Source pin: territory.test.ts runs against the real atlas file,
    // so no failing load can be driven at runtime without a test seam
    // in production code. The eviction assignment inside the loader's
    // catch is therefore pinned here — removing it (a poisoned cached
    // promise forever) fails this test.
    const loader = segment(territorySource, "function loadCountryFeatures", "export function preloadTerritory");
    assert.ok(loader.includes(".catch((err: unknown) => {"), "the loader must catch load failures");
    assert.ok(
      loader.includes("loadPromise = null;"),
      "a failed load must evict the cached promise so the next call retries",
    );
  });

  it("preloadTerritory swallows both outcomes (the never-rejects contract)", () => {
    // Awaiting gameplay entry points (openRun, boot restore, onReplay)
    // rely on this: preloadTerritory must resolve even when the load
    // fails. Pinned by shape — the two-branch then() that maps both
    // fulfillment and rejection to undefined.
    const preload = segment(territorySource, "export function preloadTerritory", "export function territoryLoadRuns");
    assert.ok(
      /loadCountryFeatures\([^)]*\)\.then\(/.test(preload),
      "preload must ride the shared loader (any timeout argument, #209)",
    );
    assert.equal(
      preload.split("() => undefined").length - 1,
      2,
      "both the fulfill and reject branches must map to undefined (never rejects)",
    );
  });

  it("the reveal card and the two play screens start the load on mount", () => {
    for (const [name, src] of [
      ["result-card", resultCardSource],
      ["LoopScreen", loopScreenSource],
      ["TrailScreen", trailScreenSource],
    ] as const) {
      assert.ok(
        src.includes("void preloadTerritory().then("),
        `${name} must start preloadTerritory on mount and re-render when it lands`,
      );
    }
  });
});

describe("TD-06.17b — the shell reaches the loader only through the starter", () => {
  it("the entry-graph files import the starter, never territory.ts itself", () => {
    // A static import of territory.ts from any of these puts the loader
    // chunk back in the first-load preload set (issue #621).
    for (const [name, src] of [
      ["use-shell-router", routerSource],
      ["use-run-controller", runControllerSource],
    ] as const) {
      assert.ok(
        src.includes('import { preloadTerritory } from "@/game/territory-preload"'),
        `${name} must import preloadTerritory from the starter`,
      );
    }
    // Choose reaches the starter through the shared intent-prefetch
    // helpers; the never-territory.ts rule below still binds it.
    for (const [name, src] of [["Choose", chooseSource]] as const) {
      assert.ok(
        src.includes('from "@/game/territory-preload"'),
        `${name} must import from the starter`,
      );
      assert.ok(
        !src.includes('from "@/game/territory"'),
        `${name} must not statically import territory.ts`,
      );
    }
  });

  it("the starter loads territory.ts through a cached dynamic import", () => {
    assert.ok(
      territoryPreloadSource.includes('import("./territory.ts")'),
      "the starter must reach territory.ts via a dynamic import()",
    );
    assert.ok(
      territoryPreloadSource.includes("if (!modulePromise)"),
      "the module import must be guarded by the cached promise (import-once)",
    );
    assert.ok(
      territoryPreloadSource.includes("mod.preloadTerritory(timeoutMs)"),
      "every starter call must delegate to the real preloadTerritory (timeout forwarded)",
    );
  });

  it("Play is composed into the shell bundle, so its preloads use the starter too", () => {
    // frame-sessions statically composes Play → play-loaded → result-card
    // into the routes chunk: a static territory import from any of them
    // re-enters the preload set through the back door.
    for (const [name, src] of [
      ["play-loaded", playLoadedSource],
      ["result-card", resultCardSource],
      ["LoopScreen", loopScreenSource],
      ["TrailScreen", trailScreenSource],
    ] as const) {
      assert.ok(
        src.includes('from "@/game/territory-preload"'),
        `${name} must start the territory load through the starter`,
      );
      assert.ok(
        !/import \{[^}]*preloadTerritory[^}]*\} from "@\/game\/territory"/.test(src),
        `${name} must not import preloadTerritory from territory.ts directly`,
      );
    }
  });

  it("the sync readers in scoring and reverse-geocode read through the starter", () => {
    // scorePlace and resolvePin read territoryAt synchronously; both
    // modules are reachable from the shell bundle, so the read must go
    // through the starter's fail-closed delegation, never a static
    // import of territory.ts.
    for (const [name, src] of [
      ["scoring", scoringSource],
      ["reverse-geocode", reverseGeocodeSource],
    ] as const) {
      assert.ok(
        src.includes('import { territoryAt } from "./territory-preload.ts"'),
        `${name} must import territoryAt from the starter`,
      );
      assert.ok(
        !src.includes('import { territoryAt } from "./territory.ts"'),
        `${name} must not statically import territory.ts`,
      );
    }
    assert.ok(
      territoryPreloadSource.includes("loadedModule.territoryAt(point)"),
      "the starter's reader must delegate to the loaded module",
    );
  });
});

describe("Core F-2 — every run start crosses an AWAITED territory preload", () => {
  it("boot restore: an aim-phase restored run commits only after the preload lands", () => {
    // The F-2 shape this catches: `void preloadTerritory()` followed by
    // an immediate commit(restored) — a restored aim run whose first
    // pin drop scored against the fail-closed default.
    const restore = segment(
      routerSource,
      "if (isResumable(resumable, today)) {",
      "// Non-aim restore",
    );
    assert.ok(
      restore.includes('restored.phase === "aim"'),
      "the boot restore must branch on the aim phase",
    );
    assert.ok(
      restore.includes("void preloadTerritory().then(() => {"),
      "the aim-phase commit must be deferred behind the preload promise",
    );
    assert.ok(
      restore.indexOf("void preloadTerritory().then(() => {") < restore.indexOf("commit(restored)"),
      "the deferred commit must sit behind the preload, never ahead of it",
    );
  });

  it("onReplay: the Play-again commit awaits the preload (async funnel like openRun)", () => {
    const replay = segment(playLoadedSource, "async function onReplay()", "// Review sessions replay");
    assert.ok(
      replay.includes("await preloadTerritory();"),
      "onReplay must await the territory preload",
    );
    assert.ok(
      replay.indexOf("await preloadTerritory();") < replay.indexOf("onRun(freshRun)"),
      "the await must precede the replayed run's commit",
    );
  });
});

describe("Core F-3 — GeoDetective tap names are re-resolved at pick time", () => {
  it("LoopScreen imports unlabeledSpotEntry for the re-resolution", () => {
    assert.ok(
      loopScreenSource.includes(
        'import { displayLoopName, fetchLoopIndex, isDuplicateGuess, unlabeledSpotEntry } from "./evaluate";',
      ),
      "LoopScreen must import unlabeledSpotEntry from evaluate",
    );
  });

  it("onPick re-resolves tap entries before the duplicate check and the submit", () => {
    // The F-3 shape this catches: the entry LoopMap built at tap time
    // (possibly named "open water" pre-load) flowing straight into
    // buildLoopGuess. Tap entries are discriminated by their "tap:" id
    // — the same discrimination evaluate.test.ts uses.
    const onPick = segment(loopScreenSource, "const onPick = (entry: LoopNameEntry)", "const progressed: LoopPuzzleState");
    assert.ok(
      onPick.includes('entry.id.startsWith("tap:")'),
      "onPick must discriminate tap entries by their tap: id",
    );
    assert.ok(
      onPick.includes("unlabeledSpotEntry(entry.lon, entry.lat)"),
      "onPick must re-resolve the tap entry from its coordinates at pick time",
    );
    assert.ok(
      onPick.indexOf("unlabeledSpotEntry(entry.lon, entry.lat)") < onPick.indexOf("isDuplicateGuess("),
      "the re-resolution must happen before the duplicate check (same id, fresh name)",
    );
  });

  it("the confirm sheet re-derives tap entries at render (no frozen snapshot)", () => {
    // PR #203 panel, Eng BLOCK: onPick's re-resolution fixed the RECORDED
    // name, but the PlaceSheet still rendered the frozen `selected`
    // snapshot — a pre-load land tap showed "Open Water" in the sheet
    // while the guess recorded under the correct name. The sheet's entry
    // must be re-derived from the selected coordinates for tap: ids.
    const sheet = segment(
      loopScreenSource,
      "{selected && !finished ? (",
      "<section aria-label=\"Clues\"",
    );
    assert.ok(
      sheet.includes('selected.id.startsWith("tap:")'),
      "the sheet render must discriminate tap entries by their tap: id",
    );
    assert.ok(
      sheet.includes("unlabeledSpotEntry(selected.lon, selected.lat)"),
      "the sheet entry must be re-derived from the selected coordinates at render",
    );
    assert.ok(
      !sheet.includes("entry={selected}"),
      "the sheet must not render the frozen selected snapshot directly",
    );
  });
});

describe("#211 item 1 — the focus-triggered prefetch is Save-Data gated", () => {
  it("the focus variant exists, checks Save-Data first, and every card focus uses it", () => {
    const focusFn = segment(
      territoryPreloadSource,
      "export function prefetchTerritoryDataOnFocus",
      "/** Helper: substitute the module importer",
    );
    assert.ok(
      focusFn.includes("connection?.saveData"),
      "the focus prefetch must return early under Save-Data (#211 item 1)",
    );
    assert.ok(
      focusFn.includes("prefetchTerritoryData();"),
      "without Save-Data the focus prefetch still warms the territory data",
    );
    assert.ok(
      territoryPreloadSource.includes("connection?.saveData"),
      "the gate must read navigator.connection.saveData (home-globe precedent)",
    );
    assert.ok(
      !chooseSource.includes("onFocus={prefetchTerritoryData}") && !shelfSource.includes("onFocus={prefetchTerritoryData}"),
      "no card may wire focus to the UNGATED prefetch (#211 item 1)",
    );
  });
});

describe("#211 item 3 — territoryAt caller pin: scoring reads territory only after the awaited preload", () => {
  // The invariant: `territoryAt` unloaded ⇒ no region bonus (fail
  // closed). Today that holds by CONVENTION at the call sites —
  // openRun / the boot restore / the summary replay await
  // preloadTerritory() before any commit that can score. This pin
  // makes the convention a test: a future caller that scores ahead of
  // the preload — or a scorer that starts the load itself — fails
  // here instead of shipping a silent bonus-0 (or worse, a false +15
  // from a half-loaded read).
  it("scoring.ts never starts the load and never awaits — it only reads territoryAt synchronously", () => {
    // Code only: scoring.ts's header comment NAMES the contract
    // ("until preloadTerritory() has landed") — strip comments so the
    // pin judges the executable source, not the documentation.
    const scoringCode = scoringSource.replace(/\/\*[\s\S]*?\*\//g, "");
    assert.ok(
      !scoringCode.includes("preloadTerritory"),
      "scoring.ts must not import/call preloadTerritory — entry points own the await (#211 item 3)",
    );
    assert.ok(
      scoringCode.includes("import { territoryAt }"),
      "scoring.ts must import territoryAt (and, per the check above, nothing load-related)",
    );
    assert.ok(
      scoringSource.includes("territoryAt("),
      "control: scoring.ts does read territoryAt (the pin is about ordering, not absence)",
    );
  });

  it("in game-app, every preloadTerritory() await sits before the commit that follows it (no scoring ahead of the data)", () => {
    // openRun: the awaited pair lands before commit(next).
    const openRun = segment(runControllerSource, "const openRun = useCallback(", "const startReview");
    const openAwait = openRun.indexOf("preloadTerritory()");
    const openCommit = openRun.indexOf("commit(next);");
    assert.ok(openAwait >= 0 && openCommit > openAwait, "openRun must await the preload before committing the run");
    assert.ok(
      !openRun.slice(0, openAwait).includes("scorePlace("),
      "openRun must not score before the awaited preload (#211 item 3)",
    );
    // Boot restore (aim phase): the preload .then carries the commit.
    const restore = segment(routerSource, 'if (restored.phase === "aim")', "// Non-aim restore");
    assert.ok(
      restore.includes("void preloadTerritory().then(() => {"),
      "the aim-phase restore must defer its commit on the preload (#211 item 3)",
    );
    assert.ok(
      restore.indexOf("preloadTerritory()") < restore.indexOf("commit(restored);"),
      "the restore commit must sit inside/after the preload continuation",
    );
  });
});
