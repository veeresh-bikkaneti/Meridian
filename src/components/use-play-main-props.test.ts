/**
 * use-play-main-props branches vs PlayLoaded (TD-06.16, B1).
 *
 * The composer's single `<main>` carries the active Play branch's class +
 * data attributes, derived by `usePlayMainProps` from `run` + the loaded
 * places. This test drives the REAL hook (bundled with esbuild, rendered
 * with react-test-renderer) and asserts its branch order matches
 * PlayLoaded's render order exactly:
 *
 *   Play (play.tsx): poolError -> ErrorScreen, !places -> "Loading
 *   places", else PlayLoaded. The hook maps both error/loading to the
 *   loading `<main>` (main rendered no `<main>` for pool-error, and the
 *   shell owns exactly one, so the loading `<main>` stands in).
 *   PlayLoaded (play-loaded.tsx:1742): review && index >= pool.length
 *   -> ReviewComplete.
 *   PlayLoaded (play-loaded.tsx:1753): challenge && (index >=
 *   pool.length || phase === "summary") -> ChallengeCompleteShell
 *   (verdict).
 *   Otherwise -> the map.
 *
 * So the hook's order is: loading (no places) -> review -> verdict ->
 * map, with review and verdict both before map. The tests below prove
 * each step: a review/challenge run with no places reads "loading"
 * (loading first); a review run past the end reads "review"; a
 * challenge run past the end, or in summary phase, reads "verdict";
 * a normal run mid-pool reads "map".
 */
import { describe, it, after } from "node:test";
import assert from "node:assert/strict";
import { buildSync } from "esbuild";
import { mkdtempSync, rmSync, writeFileSync, readFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { dirname, join } from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";
import { createRequire } from "node:module";
import { createElement, type ReactNode } from "react";
import TestRenderer, { act } from "react-test-renderer";

const here = dirname(fileURLToPath(import.meta.url));
const req = createRequire(import.meta.url);

/* ---------------- bundle the hook + probe ---------------- */

type HookResult = {
  playMainProps: Record<string, unknown> | null;
  setPlayPlacesState: (s: { key: string; places: unknown[] | null }) => void;
  verdictSettled: boolean;
  verdictSettledByGesture: boolean;
  settleVerdict: () => void;
  settleVerdictByGesture: () => void;
};

type HookModule = {
  create: typeof TestRenderer.create;
  act: typeof act;
  createElement: typeof createElement;
  Probe: (p: { run: unknown }) => ReactNode;
  captured: () => HookResult | null;
  placesLoadKey: (edition: string, regionId: string, choice: string) => string;
  CHALLENGE_REGION_ID: string;
  REVIEW_DECK_REGION_ID: string;
};

let bundleDir: string | null = null;

const loadHook = (() => {
  let modPromise: Promise<HookModule> | null = null;
  return (): Promise<HookModule> => {
    if (modPromise) return modPromise;
    modPromise = (async () => {
      bundleDir = mkdtempSync(join(tmpdir(), "play-main-props-test-"));
      const entry = join(bundleDir, "entry.tsx");
      writeFileSync(
        entry,
        [
          `import { usePlayMainProps } from ${JSON.stringify(join(here, "use-play-main-props.ts"))};`,
          `export { placesLoadKey } from ${JSON.stringify(join(here, "..", "game", "places-load-key.ts"))};`,
          `export { CHALLENGE_REGION_ID } from ${JSON.stringify(join(here, "..", "game", "challenge.ts"))};`,
          `export { REVIEW_DECK_REGION_ID } from ${JSON.stringify(join(here, "..", "game", "review-deck.ts"))};`,
          'export { createElement } from "react";',
          'export { create, act } from "react-test-renderer";',
          `import { createElement as ce } from "react";`,
          "let capturedResult = null;",
          "export function Probe({ run }) { capturedResult = usePlayMainProps(run); return ce('span', null, 'probe'); }",
          "export function captured() { return capturedResult; }",
        ].join("\n"),
      );
      const outfile = join(bundleDir, "bundle.mjs");
      buildSync({
        entryPoints: [entry],
        bundle: true,
        platform: "node",
        format: "esm",
        outfile,
        banner: { js: "import { createRequire } from 'node:module'; const require = createRequire(import.meta.url);" },
        alias: {
          react: dirname(req.resolve("react/package.json")),
          "react-dom": dirname(req.resolve("react-dom/package.json")),
          "react-test-renderer": dirname(req.resolve("react-test-renderer/package.json")),
          scheduler: dirname(req.resolve("scheduler/package.json")),
          // The hook imports "@/game/..." — resolve "@" to src.
          "@": join(here, ".."),
        },
        loader: { ".css": "empty" },
        logLevel: "silent",
      });
      return (await import(pathToFileURL(outfile).href)) as HookModule;
    })();
    return modPromise;
  };
})();

after(() => {
  if (bundleDir) rmSync(bundleDir, { recursive: true, force: true });
});

/* ---------------- test data ---------------- */

// Minimal valid Run (only the fields the hook reads are load-bearing,
// but the type requires the full shape).
function makeRun(overrides: Record<string, unknown>): Record<string, unknown> {
  return {
    edition: "country",
    regionId: "united-states",
    regionName: "United States",
    dateKey: "2026-11-28",
    difficultyChoice: "medium",
    index: 0,
    hits: 0,
    phase: "aim",
    streak: 0,
    bestStreak: 0,
    results: [],
    seed: 1,
    poolIds: ["a", "b", "c"],
    prevLastId: null,
    ...overrides,
  };
}

function makePlace(id: string): Record<string, unknown> {
  return {
    id,
    edition: "country",
    regionId: "united-states",
    name: `Place ${id}`,
    lon: 0,
    lat: 0,
    story: "story",
    sourceLabel: "label",
    sourceHref: "https://example.com",
    difficulty: 1,
  };
}

const LOADING_CLASS =
  "mode-screen mx-auto flex min-h-dvh w-full max-w-(--page-narrow) flex-col justify-center px-5 py-8";
const REVIEW_VERDICT_CLASS =
  "mx-auto flex min-h-dvh w-full max-w-(--page-narrow) flex-col px-5 pt-2 pb-8";
const MAP_CLASS = "relative h-dvh bg-bg";

async function renderHook(mod: HookModule, run: Record<string, unknown> | null) {
  let renderer: TestRenderer.ReactTestRenderer;
  mod.act(() => {
    renderer = mod.create(mod.createElement(mod.Probe, { run }));
  });
  return renderer!;
}

describe("usePlayMainProps branches (TD-06.16)", () => {
  it("run null -> playMainProps null", async () => {
    const mod = await loadHook();
    const renderer = await renderHook(mod, null);
    assert.equal(mod.captured()?.playMainProps, null);
    renderer.unmount();
  });

  it("loading: run set, no places -> loading <main> props", async () => {
    const mod = await loadHook();
    const renderer = await renderHook(mod, makeRun({}));
    const props = mod.captured()?.playMainProps as Record<string, unknown> | null;
    assert.ok(props, "playMainProps present");
    assert.equal(props.className, LOADING_CLASS);
    renderer.unmount();
  });

  it("loading: a key mismatch reads as loading, never the stale branch", async () => {
    const mod = await loadHook();
    const renderer = await renderHook(mod, makeRun({}));
    // Set places under the WRONG key: the hook must still read loading.
    mod.act(() => {
      mod.captured()?.setPlayPlacesState({ key: "wrong-key", places: [makePlace("a")] });
    });
    const props = mod.captured()?.playMainProps as Record<string, unknown> | null;
    assert.ok(props, "playMainProps present");
    assert.equal(props.className, LOADING_CLASS);
    renderer.unmount();
  });

  it("map: normal run, places set, index inside the pool -> map <main> props", async () => {
    const mod = await loadHook();
    const renderer = await renderHook(mod, makeRun({ index: 0 }));
    const key = mod.placesLoadKey("country", "united-states", "medium");
    mod.act(() => {
      mod.captured()?.setPlayPlacesState({
        key,
        places: [makePlace("a"), makePlace("b"), makePlace("c")],
      });
    });
    const props = mod.captured()?.playMainProps as Record<string, unknown> | null;
    assert.ok(props, "playMainProps present");
    assert.equal(props.className, MAP_CLASS);
    renderer.unmount();
  });

  it("review: review run past the end -> review <main> props, no data-verdict-settled", async () => {
    const mod = await loadHook();
    const renderer = await renderHook(mod, 
      makeRun({ regionId: mod.REVIEW_DECK_REGION_ID, index: 3, poolIds: ["a", "b", "c"] }),
    );
    const key = mod.placesLoadKey("country", mod.REVIEW_DECK_REGION_ID, "medium");
    mod.act(() => {
      mod.captured()?.setPlayPlacesState({
        key,
        places: [makePlace("a"), makePlace("b"), makePlace("c")],
      });
    });
    const props = mod.captured()?.playMainProps as Record<string, unknown> | null;
    assert.ok(props, "playMainProps present");
    assert.equal(props.className, REVIEW_VERDICT_CLASS);
    assert.equal("data-verdict-settled" in props, false);
    renderer.unmount();
  });

  it("review: a review run with no places reads loading (loading first)", async () => {
    const mod = await loadHook();
    const renderer = await renderHook(mod, 
      makeRun({ regionId: mod.REVIEW_DECK_REGION_ID, index: 3, poolIds: ["a", "b", "c"] }),
    );
    const props = mod.captured()?.playMainProps as Record<string, unknown> | null;
    assert.ok(props, "playMainProps present");
    assert.equal(props.className, LOADING_CLASS);
    renderer.unmount();
  });

  it("verdict: challenge run past the end -> verdict <main> props + data-verdict-settled", async () => {
    const mod = await loadHook();
    const renderer = await renderHook(mod, 
      makeRun({
        regionId: mod.CHALLENGE_REGION_ID,
        index: 3,
        poolIds: ["a", "b", "c"],
        challengeWinner: { senderMask: 0, senderScore: 0, bestScore: 0, senderAttempts: 0 },
      }),
    );
    const key = `${mod.CHALLENGE_REGION_ID}:a,b,c`;
    mod.act(() => {
      mod.captured()?.setPlayPlacesState({
        key,
        places: [makePlace("a"), makePlace("b"), makePlace("c")],
      });
    });
    const props = mod.captured()?.playMainProps as Record<string, unknown> | null;
    assert.ok(props, "playMainProps present");
    assert.equal(props.className, REVIEW_VERDICT_CLASS);
    assert.equal(props["data-verdict-settled"], false);
    assert.equal(typeof props.onClick, "function");
    assert.equal(typeof props.onKeyDown, "function");
    renderer.unmount();
  });

  it("verdict: challenge run in summary phase -> verdict even mid-pool", async () => {
    const mod = await loadHook();
    const renderer = await renderHook(mod, 
      makeRun({
        regionId: mod.CHALLENGE_REGION_ID,
        index: 1,
        phase: "summary",
        poolIds: ["a", "b", "c"],
        challengeWinner: { senderMask: 0, senderScore: 0, bestScore: 0, senderAttempts: 0 },
      }),
    );
    const key = `${mod.CHALLENGE_REGION_ID}:a,b,c`;
    mod.act(() => {
      mod.captured()?.setPlayPlacesState({
        key,
        places: [makePlace("a"), makePlace("b"), makePlace("c")],
      });
    });
    const props = mod.captured()?.playMainProps as Record<string, unknown> | null;
    assert.ok(props, "playMainProps present");
    assert.equal(props.className, REVIEW_VERDICT_CLASS);
    assert.equal(props["data-verdict-settled"], false);
    renderer.unmount();
  });

  it("verdict: no winner block -> data-verdict-settled absent, no settle handlers", async () => {
    const mod = await loadHook();
    const renderer = await renderHook(mod, 
      makeRun({ regionId: mod.CHALLENGE_REGION_ID, index: 3, poolIds: ["a", "b", "c"] }),
    );
    const key = `${mod.CHALLENGE_REGION_ID}:a,b,c`;
    mod.act(() => {
      mod.captured()?.setPlayPlacesState({
        key,
        places: [makePlace("a"), makePlace("b"), makePlace("c")],
      });
    });
    const props = mod.captured()?.playMainProps as Record<string, unknown> | null;
    assert.ok(props, "playMainProps present");
    assert.equal(props.className, REVIEW_VERDICT_CLASS);
    // No winner block: the hook sets the verdict props to undefined
    // (React omits them from the DOM), so the <main> carries no
    // data-verdict-settled attribute and no settle handlers.
    assert.equal(props["data-verdict-settled"], undefined);
    assert.equal(props.onClick, undefined);
    assert.equal(props.onKeyDown, undefined);
    renderer.unmount();
  });

  it("verdict: settleVerdict flips data-verdict-settled to true", async () => {
    const mod = await loadHook();
    const renderer = await renderHook(mod, 
      makeRun({
        regionId: mod.CHALLENGE_REGION_ID,
        index: 3,
        poolIds: ["a", "b", "c"],
        challengeWinner: { senderMask: 0, senderScore: 0, bestScore: 0, senderAttempts: 0 },
      }),
    );
    const key = `${mod.CHALLENGE_REGION_ID}:a,b,c`;
    mod.act(() => {
      mod.captured()?.setPlayPlacesState({
        key,
        places: [makePlace("a"), makePlace("b"), makePlace("c")],
      });
    });
    assert.equal(
      (mod.captured()?.playMainProps as Record<string, unknown>)["data-verdict-settled"],
      false,
    );
    mod.act(() => {
      mod.captured()?.settleVerdict();
    });
    assert.equal(
      (mod.captured()?.playMainProps as Record<string, unknown>)["data-verdict-settled"],
      true,
    );
    assert.equal(mod.captured()?.verdictSettled, true);
    renderer.unmount();
  });

  it("verdict: leaving the verdict branch resets the settle flags", async () => {
    const mod = await loadHook();
    const renderer = await renderHook(mod, 
      makeRun({
        regionId: mod.CHALLENGE_REGION_ID,
        index: 3,
        poolIds: ["a", "b", "c"],
        challengeWinner: { senderMask: 0, senderScore: 0, bestScore: 0, senderAttempts: 0 },
      }),
    );
    const key = `${mod.CHALLENGE_REGION_ID}:a,b,c`;
    mod.act(() => {
      mod.captured()?.setPlayPlacesState({
        key,
        places: [makePlace("a"), makePlace("b"), makePlace("c")],
      });
    });
    mod.act(() => {
      mod.captured()?.settleVerdictByGesture();
    });
    assert.equal(mod.captured()?.verdictSettled, true);
    assert.equal(mod.captured()?.verdictSettledByGesture, true);
    // Re-render as a normal map run: the verdict branch deactivates,
    // so the effect resets both flags.
    mod.act(() => {
      renderer.update(mod.createElement(mod.Probe, { run: makeRun({ index: 0 }) }));
    });
    const key2 = mod.placesLoadKey("country", "united-states", "medium");
    mod.act(() => {
      mod.captured()?.setPlayPlacesState({
        key: key2,
        places: [makePlace("a"), makePlace("b"), makePlace("c")],
      });
    });
    assert.equal(mod.captured()?.verdictSettled, false);
    assert.equal(mod.captured()?.verdictSettledByGesture, false);
    renderer.unmount();
  });
});

/* ---------------- PlayLoaded source pin (TD-06.16, polish) ---------------- */

describe("PlayLoaded source pin (TD-06.16)", () => {
  // The hook's branch order is only correct while PlayLoaded renders
  // in the same order. Pin the test to PlayLoaded's source so a
  // reorder (or a renamed branch) fails here instead of silently
  // drifting the composer's `<main>` away from the screen it wraps.
  const playLoadedSource = readFileSync(join(here, "play-loaded.tsx"), "utf8");
  const hookSource = readFileSync(join(here, "use-play-main-props.ts"), "utf8");

  it("review branch: condition + ReviewComplete, before the verdict branch", () => {
    const reviewAt = playLoadedSource.indexOf("if (review && run.index >= pool.length)");
    assert.ok(reviewAt >= 0, "PlayLoaded still has the review condition");
    assert.ok(
      playLoadedSource.includes("<ReviewComplete"),
      "PlayLoaded's review branch still renders ReviewComplete",
    );
    const verdictAt = playLoadedSource.indexOf(
      'if (challenge && (run.index >= pool.length || run.phase === "summary"))',
    );
    assert.ok(verdictAt >= 0, "PlayLoaded still has the verdict condition");
    assert.ok(
      reviewAt < verdictAt,
      "review is checked before verdict in PlayLoaded (the hook's order depends on it)",
    );
  });

  it("verdict branch: condition + ChallengeCompleteShell", () => {
    assert.ok(
      playLoadedSource.includes(
        'if (challenge && (run.index >= pool.length || run.phase === "summary"))',
      ),
      "PlayLoaded still has the verdict condition",
    );
    assert.ok(
      playLoadedSource.includes("<ChallengeCompleteShell"),
      "PlayLoaded's verdict branch still renders ChallengeCompleteShell",
    );
  });

  it("branch flags derive from isReviewRun / isChallengeRun", () => {
    assert.ok(
      playLoadedSource.includes("const review = isReviewRun(run)"),
      "PlayLoaded still derives review from isReviewRun",
    );
    assert.ok(
      playLoadedSource.includes("const challenge = isChallengeRun(run)"),
      "PlayLoaded still derives challenge from isChallengeRun",
    );
  });

  it("hook still carries the three <main> class strings", () => {
    assert.ok(
      hookSource.includes(LOADING_CLASS),
      "the hook still carries the loading <main> class",
    );
    assert.ok(
      hookSource.includes(REVIEW_VERDICT_CLASS),
      "the hook still carries the review/verdict <main> class",
    );
    assert.ok(hookSource.includes(MAP_CLASS), "the hook still carries the map <main> class");
  });
});
