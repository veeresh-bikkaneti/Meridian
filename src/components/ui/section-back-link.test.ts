/**
 * SectionBackLink + SetEndScreen (PT-2): the shared "← <Section>"
 * way back and the shared end-of-set screen, rendered through
 * the esbuild + react-dom/server harness (no DOM infra in this
 * repo), plus the per-screen wiring pins — there is no DOM test
 * infra, so, the case-navigation precedent, the screens' header
 * contracts are pinned in their sources and the Playwright
 * screenshots prove the behaviour against the built artifact.
 *
 * Removing the back link from any screen below, or pointing one
 * at Home instead of its section, fails its pin here.
 */
import { describe, it } from "node:test";
import assert from "node:assert/strict";
import { buildSync } from "esbuild";
import { mkdtempSync, readFileSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { createRequire } from "node:module";

const here = dirname(fileURLToPath(import.meta.url));
const read = (rel: string) => readFileSync(join(here, rel), "utf8");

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

describe("every game screen carries the shared back link in its header (AC-1)", () => {
  it("GeoDetective: back slot links to Map Games, inside the header block only", () => {
    const loop = read("../../game/loop/LoopScreen.tsx");
    assert.ok(
      loop.includes('back: <SectionBackLink label="Map Games" hash={MAP_GAMES_HASH}'),
      "the header block carries the Map Games back link",
    );
  });

  it("Cold Trail: back slot links to Map Games and the end-game slot carries End game (AC-2)", () => {
    const trail = read("../../game/coldtrail/TrailScreen.tsx");
    assert.equal(
      trail.split(
        '<SectionBackLink label="Map Games" hash={MAP_GAMES_HASH} testId="coldtrail-back-to-map-games" />',
      ).length - 1,
      2,
      "both the fail-closed and main Cold Trail headers carry the Map Games back link",
    );
    assert.ok(trail.includes("endGame:"), "the end-game slot is filled");
    assert.ok(trail.includes('data-testid="coldtrail-end-game-button"'), "the End game button");
    assert.ok(trail.includes("End game"), "labelled like GeoDetective's");
  });

  it("/flags: header back links to Map Games, never Home", () => {
    const flags = read("../../routes/flags.tsx");
    assert.ok(
      flags.includes('<SectionBackLink label="Map Games" hash={MAP_GAMES_HASH}'),
      "the header carries the Map Games back link",
    );
    assert.ok(!flags.includes('hash="#home"'), "the back target is the section, not Home");
  });

  it("subject picker: header back link names All subjects and targets the section hash", () => {
    const picker = read("../../subjects/shared/SubjectPicker.tsx");
    assert.ok(
      picker.includes(
        'back={<SectionBackLink label="All subjects" hash={SUBJECTS_HASH} testId="picker-back-to-subjects" />}',
      ),
      "the picker header carries the shared section back link",
    );
    assert.ok(!picker.includes('label="Home"'), "the picker back link is not a second Home control");
    assert.ok(!picker.includes("picker-back-to-home"), "the old Home back target is gone");
  });

  it("puzzle screen: the back control is the shared component, labelled All subjects", () => {
    const subjectCase = read("../../subjects/shared/SubjectCase.tsx");
    assert.ok(
      subjectCase.includes('<SectionBackLink label="All subjects"'),
      "the shared component, not a one-off button",
    );
    assert.equal(
      subjectCase.split("back={backControl}").length - 1,
      2,
      "both case shells take the back slot",
    );
  });
});

describe("the end screen is shared by /flags and the puzzles (AC-3, AC-4)", () => {
  it("/flags renders SetEndScreen with Play again and Back to Map Games", () => {
    const screen = read("../flags/pick-flag-screen.tsx");
    assert.ok(screen.includes("<SetEndScreen"), "the shared end screen");
    assert.ok(screen.includes('backLabel="Back to Map Games"'), "back names the section");
    assert.ok(screen.includes('backHash={MAP_GAMES_HASH}'), "back carries the section hash");
    assert.ok(
      screen.includes("onPlayAgain={() => setState((s) => playAgainPickFlagState(entries, s))}"),
      "Play again deals a fresh set through the state helper",
    );
  });

  it("the puzzle screen renders SetEndScreen with Play again and Back to subjects", () => {
    const subjectCase = read("../../subjects/shared/SubjectCase.tsx");
    assert.ok(subjectCase.includes("<SetEndScreen"), "the shared end screen");
    assert.ok(subjectCase.includes('"Back to subjects"'), "back names the section");
    assert.ok(subjectCase.includes("onPlayAgain={playAgain}"), "Play again replays the band");
    assert.ok(
      !subjectCase.includes("onPlayAgain={startOver}"),
      "Play again never clears saved progress without the Start over confirm",
    );
  });
});
