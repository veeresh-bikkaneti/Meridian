/**
 * SectionBackLink + SetEndScreen (PT-2): the shared "← <Section>"
 * way back and the shared end-of-set screen, rendered through
 * the esbuild + react-dom/server harness (no DOM infra in this
 * repo), plus each game screen rendered the same way so its
 * header contract is checked on what a player sees — the back
 * link's label and target, Cold Trail's End game, and the
 * shared end screen on /flags. The puzzle screen's end screen
 * is played to in subject-case-end-screen.test.ts.
 *
 * Removing the back link from any screen below, or pointing one
 * at Home instead of its section, fails its test here. A rename
 * or prop reorder that keeps the rendered screen the same
 * stays green.
 */
import { after, before, describe, it } from "node:test";
import assert from "node:assert/strict";
import { build, buildSync, type Plugin } from "esbuild";
import { existsSync, mkdtempSync, statSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { createRequire } from "node:module";

const here = dirname(fileURLToPath(import.meta.url));
const repoRoot = join(here, "..", "..", "..");

type Renderers = {
  backHash: () => string;
  backClick: () => string;
  endHash: () => string;
  endClick: () => string;
  sectionHref: (hash: string, base?: string) => string;
  isSectionShellPath: (pathname: string, base?: string) => boolean;
  sectionLinkClick: (hash: string) => (event: Record<string, unknown>) => void;
  MAP_GAMES_HASH: string;
  SUBJECTS_HASH: string;
};

function loadRenderers(): Renderers {
  const out = join(mkdtempSync(join(tmpdir(), "pt2-shell-")), "render.cjs");
  const result = buildSync({
    stdin: {
      contents: `
        import { createElement } from "react";
        import { renderToStaticMarkup } from "react-dom/server";
        import {
          MAP_GAMES_HASH,
          SUBJECTS_HASH,
          SectionBackLink,
          isSectionShellPath,
          sectionHref,
          sectionLinkClick,
        } from "./section-back-link.tsx";
        import { SetEndScreen } from "./set-end-screen.tsx";
        export { MAP_GAMES_HASH, SUBJECTS_HASH, isSectionShellPath, sectionHref, sectionLinkClick };
        export const backHash = () =>
          renderToStaticMarkup(createElement(SectionBackLink, {
            label: "Map Games", hash: "#map-games", testId: "back-x",
          }));
        export const backClick = () =>
          renderToStaticMarkup(createElement(SectionBackLink, {
            label: "All subjects", testId: "back-y", onClick: () => {},
          }));
        export const endHash = () =>
          renderToStaticMarkup(createElement(SetEndScreen, {
            title: "You finished the set!", resultLine: "All 4 flags found.",
            onPlayAgain: () => {}, backLabel: "Back to Map Games",
            backHash: "#map-games", testId: "end-x",
          }));
        export const endClick = () =>
          renderToStaticMarkup(createElement(SetEndScreen, {
            title: "You finished the set!", resultLine: "All 4 puzzles solved.",
            onPlayAgain: () => {}, backLabel: "Back to subjects",
            onBack: () => {}, testId: "end-y",
          }));
      `,
      resolveDir: here,
      loader: "tsx",
    },
    bundle: true,
    platform: "node",
    format: "cjs",
    define: {
      "import.meta.env": JSON.stringify({ BASE_URL: "/Meridian/" }),
    },
    write: false,
    outfile: out,
    logLevel: "silent",
  });
  assert.equal(result.errors.length, 0);
  writeFileSync(out, result.outputFiles[0]!.contents);
  return createRequire(import.meta.url)(out) as Renderers;
}

const render = loadRenderers();

describe("SectionBackLink render", () => {
  it("hash mode is a real link to the section hash, labelled with the section", () => {
    const html = render.backHash();
    assert.ok(
      html.includes('href="/Meridian/#map-games"'),
      "href carries the section hash under the Pages base",
    );
    assert.ok(html.includes("Map Games"), "the label names the section");
    assert.ok(
      html.includes('aria-label="Map Games"'),
      "the accessible name stays the section's when the label hides under 360px",
    );
    assert.ok(html.includes('data-testid="back-x"'), "the test id rides the link");
    assert.ok(html.includes("site-header-nav-link"), "the shared header-link face");
  });

  it("section hashes come from the screen-hash map, not literals", () => {
    assert.equal(render.MAP_GAMES_HASH, "#map-games");
    assert.equal(render.SUBJECTS_HASH, "#why-learn");
  });

  it("onClick mode is a button with the same face, no href", () => {
    const html = render.backClick();
    assert.ok(html.includes("<button"), "a button, not a link");
    assert.ok(!html.includes("href="), "no href to follow");
    assert.ok(html.includes("All subjects"), "the label names the section");
    assert.ok(html.includes('data-testid="back-y"'), "the test id rides the button");
  });
});

describe("section hash links stay under the build base", () => {
  it("builds hrefs from BASE_URL instead of the domain root", () => {
    assert.equal(render.sectionHref("#map-games", "/Meridian/"), "/Meridian/#map-games");
    assert.equal(render.sectionHref("#map-games", "/Meridian"), "/Meridian/#map-games");
    assert.equal(render.sectionHref("#map-games", "/"), "/#map-games");
  });

  it("recognises only the shell root for the build base", () => {
    assert.equal(render.isSectionShellPath("/Meridian/", "/Meridian/"), true);
    assert.equal(render.isSectionShellPath("/Meridian", "/Meridian/"), true);
    assert.equal(render.isSectionShellPath("/", "/Meridian/"), false);
    assert.equal(render.isSectionShellPath("/Meridian/flags", "/Meridian/"), false);
    assert.equal(render.isSectionShellPath("/", "/"), true);
  });

  it("intercepts clicks at the Pages shell root, not at the domain root", () => {
    const pushed: string[] = [];
    const dispatched: string[] = [];
    const g = globalThis as Record<string, unknown>;
    const oldWindow = g.window;
    const oldPopStateEvent = g.PopStateEvent;
    class FakePopStateEvent {
      type: string;
      constructor(type: string) {
        this.type = type;
      }
    }
    g.PopStateEvent = FakePopStateEvent;
    const clickAt = (pathname: string) => {
      let prevented = false;
      g.window = {
        location: { pathname },
        history: {
          pushState: (_state: unknown, _title: string, url: string) => pushed.push(url),
        },
        dispatchEvent: (event: { type: string }) => dispatched.push(event.type),
      };
      render.sectionLinkClick("#map-games")({
        defaultPrevented: false,
        button: 0,
        metaKey: false,
        ctrlKey: false,
        shiftKey: false,
        altKey: false,
        preventDefault: () => {
          prevented = true;
        },
      });
      return prevented;
    };
    try {
      assert.equal(clickAt("/Meridian/"), true, "Pages shell root navigates in-app");
      assert.deepEqual(pushed, ["#map-games"]);
      assert.deepEqual(dispatched, ["popstate"]);
      assert.equal(clickAt("/"), false, "domain root is not this build's shell");
      assert.deepEqual(pushed, ["#map-games"], "no second in-app navigation");
    } finally {
      g.window = oldWindow;
      g.PopStateEvent = oldPopStateEvent;
    }
  });
});

describe("SetEndScreen render", () => {
  it("hash back: result line, Play again, and a Back to Map Games link", () => {
    const html = render.endHash();
    assert.ok(html.includes("You finished the set!"), "the finish headline");
    assert.ok(html.includes("All 4 flags found."), "the result line");
    assert.ok(html.includes("Play again"), "the play-again choice");
    assert.ok(
      html.includes('href="/Meridian/#map-games"'),
      "back carries the section hash under the Pages base",
    );
    assert.ok(html.includes("Back to Map Games"), "the back choice names the section");
  });

  it("callback back: Play again and a Back to subjects button", () => {
    const html = render.endClick();
    assert.ok(html.includes("Play again"), "the play-again choice");
    assert.ok(html.includes("Back to subjects"), "the back choice names the section");
    assert.ok(!html.includes("href="), "the callback back is a button, not a link");
  });
});


// --- Whole screens, rendered -------------------------------------------
//
// The screens pull browser-only neighbours (the map, the router,
// the territory data, auto-animate) that say nothing about the
// header contract, so those are stubbed at bundle time — the
// loop-screen-animate.test.ts precedent. Everything else is the
// real screen: its real header, back link and end screen render
// to markup a player would see. Effects never run under
// renderToStaticMarkup, so no fetch or timer starts; the stored
// state each screen deals from is seeded through localStorage.

type ScreenRender = (name: string, props: Record<string, unknown>) => string;

const STUBS: Record<string, string> = {
  "@tanstack/react-router": `
    import { createElement } from "react";
    export function Link(props) { return createElement("a", { href: props.to }, props.children); }
    export function createFileRoute() { return (options) => options; }
    export function useRouter() { return null; }
    export function useNavigate() { return () => {}; }
    export function useRouterState() { return undefined; }
    export function useLocation() { return { pathname: "/", search: "", hash: "" }; }
  `,
  "@formkit/auto-animate": `
    export default function autoAnimate() { return { destroy() {} }; }
  `,
  loopMap: `
    export function LoopMap() { return null; }
    export function ringAnnouncement() { return ""; }
  `,
  territory: `
    export function unitForLoopTarget() { return "km"; }
  `,
  territoryPreload: `
    export function preloadTerritory() { return Promise.resolve(); }
    export function prefetchTerritoryData() {}
    export function prefetchTerritoryDataOnFocus() {}
  `,
  // Cold Trail with an empty deck: the fail-closed header.
  coldtrailCases: `
    export function coldtrailCaseCount() { return 0; }
    export function getColdtrailCase() { return null; }
  `,
};

function screenPlugin(emptyTrailDeck: boolean): Plugin {
  return {
    name: "screen-test-stubs",
    setup(bundle) {
      bundle.onResolve({ filter: /^@tanstack\/react-router$|^@formkit\/auto-animate$/ }, (args) => ({
        path: args.path,
        namespace: "stub",
      }));
      bundle.onResolve({ filter: /\/LoopMap$/ }, () => ({ path: "loopMap", namespace: "stub" }));
      bundle.onResolve({ filter: /^@\/game\/territory$/ }, () => ({
        path: "territory",
        namespace: "stub",
      }));
      bundle.onResolve({ filter: /^@\/game\/territory-preload$/ }, () => ({
        path: "territoryPreload",
        namespace: "stub",
      }));
      if (emptyTrailDeck) {
        bundle.onResolve({ filter: /^\.\/cases$/ }, (args) =>
          args.importer.endsWith("TrailScreen.tsx")
            ? { path: "coldtrailCases", namespace: "stub" }
            : null,
        );
      }
      bundle.onLoad({ filter: /.*/, namespace: "stub" }, (args) => ({
        contents: STUBS[args.path] ?? "",
        loader: "tsx",
        resolveDir: repoRoot,
      }));
      bundle.onResolve({ filter: /^@\// }, (args) => {
        const base = join(repoRoot, "src", args.path.slice(2));
        for (const candidate of [base, `${base}.ts`, `${base}.tsx`, join(base, "index.ts"), join(base, "index.tsx")]) {
          if (existsSync(candidate) && statSync(candidate).isFile()) return { path: candidate };
        }
        return { path: base };
      });
    },
  };
}

const screenBundles = new Map<boolean, Promise<ScreenRender>>();

function loadScreens(emptyTrailDeck = false): Promise<ScreenRender> {
  let pending = screenBundles.get(emptyTrailDeck);
  if (!pending) {
    pending = (async () => {
      const out = join(mkdtempSync(join(tmpdir(), "pt2-screens-")), "screens.cjs");
      const src = (rel: string) => JSON.stringify(join(repoRoot, rel));
      const result = await build({
        stdin: {
          contents: `
            import { createElement } from "react";
            import { renderToStaticMarkup } from "react-dom/server";
            import { LoopScreen } from ${src("src/game/loop/LoopScreen.tsx")};
            import { TrailScreen } from ${src("src/game/coldtrail/TrailScreen.tsx")};
            import SubjectPicker from ${src("src/subjects/shared/SubjectPicker.tsx")};
            import { SubjectCase } from ${src("src/subjects/shared/SubjectCase.tsx")};
            import { PickFlagScreen } from ${src("src/components/flags/pick-flag-screen.tsx")};
            import { Route } from ${src("src/routes/flags.tsx")};
            const SCREENS = {
              loop: LoopScreen,
              trail: TrailScreen,
              picker: SubjectPicker,
              puzzle: SubjectCase,
              flags: PickFlagScreen,
              flagsRoute: Route.component,
            };
            export const render = (name, props) =>
              renderToStaticMarkup(createElement(SCREENS[name], props));
          `,
          resolveDir: repoRoot,
          loader: "tsx",
        },
        bundle: true,
        platform: "node",
        format: "cjs",
        jsx: "automatic",
        define: {
          "import.meta.env": JSON.stringify({ BASE_URL: "/Meridian/" }),
        },
        loader: {
          ".css": "empty",
          ".png": "empty",
          ".jpg": "empty",
          ".jpeg": "empty",
          ".webp": "empty",
          ".gif": "empty",
          ".svg": "empty",
          ".mp3": "empty",
          ".mp4": "empty",
          ".webm": "empty",
          ".woff2": "empty",
        },
        plugins: [screenPlugin(emptyTrailDeck)],
        write: false,
        outfile: out,
        logLevel: "silent",
      });
      assert.equal(result.errors.length, 0);
      writeFileSync(out, result.outputFiles[0]!.contents);
      const loaded = createRequire(import.meta.url)(out) as { render: ScreenRender };
      return loaded.render;
    })();
    screenBundles.set(emptyTrailDeck, pending);
  }
  return pending;
}

// The browser globals the screens consult while dealing their
// first render: storage (seeded per test), the reduced-motion
// query, and the section-link click surface.
const stored = new Map<string, string>();

before(() => {
  const g = globalThis as Record<string, unknown>;
  g.localStorage = {
    getItem: (key: string) => stored.get(key) ?? null,
    setItem: (key: string, value: string) => stored.set(key, String(value)),
    removeItem: (key: string) => stored.delete(key),
  };
  g.window = {
    matchMedia: () => ({
      matches: false,
      addEventListener: () => {},
      removeEventListener: () => {},
    }),
    addEventListener: () => {},
    removeEventListener: () => {},
    location: { pathname: "/Meridian/", hash: "", search: "", href: "http://localhost/Meridian/" },
    history: { pushState: () => {} },
    dispatchEvent: () => {},
    scrollTo: () => {},
    setTimeout,
    clearTimeout,
  };
  g.PopStateEvent = class {
    type: string;
    constructor(type: string) {
      this.type = type;
    }
  };
});

after(() => {
  const g = globalThis as Record<string, unknown>;
  delete g.localStorage;
  delete g.window;
  delete g.PopStateEvent;
});

const noop = () => {};

describe("every game screen carries the shared back link in its header", () => {
  it("GeoDetective: the header back link is labelled Map Games and targets its hash", async () => {
    stored.clear();
    const html = (await loadScreens())("loop", {
      onLeave: noop,
      onDone: noop,
      onCelebrate: noop,
    });
    assert.ok(html.includes('data-testid="loop-back-to-map-games"'), "the back link renders");
    assert.ok(html.includes('aria-label="Map Games"'), "labelled with its section");
    assert.ok(html.includes('href="/Meridian/#map-games"'), "and targets the section hash");
  });

  it("Cold Trail: the header back link targets Map Games and End game sits beside it", async () => {
    stored.clear();
    const html = (await loadScreens())("trail", { onLeave: noop });
    assert.ok(html.includes('data-testid="coldtrail-back-to-map-games"'), "the back link renders");
    assert.ok(html.includes('aria-label="Map Games"'), "labelled with its section");
    assert.ok(html.includes('href="/Meridian/#map-games"'), "and targets the section hash");
    assert.ok(html.includes('data-testid="coldtrail-end-game-button"'), "the End game button");
    assert.ok(html.includes("End game"), "labelled like GeoDetective's");
  });

  it("Cold Trail fail-closed: even with no case to play, the header back link targets Map Games", async () => {
    stored.clear();
    const html = (await loadScreens(true))("trail", { onLeave: noop });
    assert.ok(html.includes("The case files"), "the fail-closed message renders");
    assert.ok(html.includes('data-testid="coldtrail-back-to-map-games"'), "the back link renders");
    assert.ok(html.includes('href="/Meridian/#map-games"'), "and targets the section hash");
  });

  it("/flags: the header back link targets Map Games, never Home", async () => {
    stored.clear();
    const html = (await loadScreens())("flagsRoute", {});
    assert.ok(html.includes('data-testid="flags-back-to-map-games"'), "the back link renders");
    assert.ok(html.includes('aria-label="Map Games"'), "labelled with its section");
    assert.ok(html.includes('href="/Meridian/#map-games"'), "and targets the section hash");
    assert.ok(!html.includes('href="/Meridian/#home"'), "the back target is the section, not Home");
  });

  it("subject picker: the header back link names All subjects and targets the section hash", async () => {
    stored.clear();
    const html = (await loadScreens())("picker", {
      group: "7-10",
      tier: "lite",
      onExit: noop,
    });
    assert.ok(html.includes('data-testid="picker-back-to-subjects"'), "the back link renders");
    assert.ok(html.includes('aria-label="All subjects"'), "labelled with its section");
    assert.ok(html.includes('href="/Meridian/#why-learn"'), "and targets the section hash");
  });

  it("puzzle screen: the header back control is labelled All subjects", async () => {
    stored.clear();
    const html = (await loadScreens())("puzzle", {
      title: "Math",
      subjectId: "math",
      group: "7-10",
      tier: "lite",
      onExit: noop,
      onSaveAndExit: noop,
      itemsForGroup: () => [
        {
          id: "math-test-1",
          group: "7-10",
          objective: "Count groups",
          standard: "UNVERIFIED",
          why: "Coins are counted in fives at the market stall.",
          buildsOn: [],
          useElsewhere: ["Counting coins"],
        },
      ],
      answerFor: () => ({
        prompt: "Forty coins are counted in 5s. How many groups of 5 is that?",
        choices: ["6", "8", "10"],
        correct: "8",
        derivation: "40 coins in 5s = 8 groups.",
      }),
    });
    assert.ok(html.includes('data-testid="case-back-to-subjects"'), "the back control renders");
    assert.ok(html.includes('aria-label="All subjects"'), "labelled with its section");
    assert.ok(html.includes("All subjects"), "and shows the label");
  });
});

describe("the end screen is shared by /flags and the puzzles", () => {
  it("/flags, set finished: the shared end screen offers Play again and Back to Map Games", async () => {
    stored.clear();
    // A stored finished set resumes on the end screen.
    stored.set(
      "meridian.pick-flag.v1",
      JSON.stringify({ queue: [], round: null, finished: 2, lastTargetKey: "jp" }),
    );
    const html = (await loadScreens())("flags", {
      entries: [
        { flagKey: "fr", land: "France", kind: "country" },
        { flagKey: "jp", land: "Japan", kind: "country" },
      ],
    });
    assert.ok(html.includes('data-testid="pick-flag-end"'), "the shared end screen renders");
    assert.ok(html.includes("You finished the set!"), "the finish headline");
    assert.ok(html.includes("You found all 2 flags in this set."), "the result line");
    assert.ok(html.includes("Play again"), "the play-again choice");
    assert.ok(html.includes("Back to Map Games"), "the back choice names the section");
    assert.ok(html.includes('href="/Meridian/#map-games"'), "and targets the section hash");
  });

  // The puzzle screen's shared end screen (Play again, Back to
  // subjects, never a wrap to puzzle 1) is played to end-to-end
  // in subject-case-end-screen.test.ts.
});
