/**
 * Shell notices (TD-06.19b): DOM parity for the notice elements that
 * moved out of the game composer into -shell-notices.tsx. Each notice
 * is asserted on and off with the same role, data-testid and copy it
 * had in the composer, plus the two placement pins the move must not
 * break: the map-mode announcer stays the first child of the
 * composer's final return (a live region only announces when an
 * existing node's text changes), and the discarded-run announcer
 * stays always-mounted.
 *
 * Rendered server-side in the style of read-aloud-button.test.ts.
 * The "@/game/tutorial" facade is stubbed so the tutorial-invite
 * branch is reachable: node has no storage, so the real
 * hasSeenTutorial() fail-closes to "seen" and the invite could never
 * show here.
 */
import assert from "node:assert/strict";
import test from "node:test";

import { register } from "node:module";
import { createElement, Fragment, type ReactElement, type ReactNode } from "react";
import { renderToString } from "react-dom/server";
import { mkdtempSync, readFileSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { dirname, join, resolve as resolvePath } from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";

const here = dirname(fileURLToPath(import.meta.url));
const REPO_ROOT = resolvePath(here, "..", "..", "..");

// The tutorial stub: hasSeenTutorial reads a flag the tests set, so
// both invite branches render. Everything else the graph needs from
// the real module is type-only and erased before resolution.
const stubDir = mkdtempSync(join(tmpdir(), "shell-notices-stub-"));
const tutorialStubPath = join(stubDir, "tutorial-stub.mjs");
writeFileSync(
  tutorialStubPath,
  "export function hasSeenTutorial() { return globalThis.__shellNoticesTutorialSeen === true; }\n",
);
const TUTORIAL_STUB_URL = pathToFileURL(tutorialStubPath).href;

const HOOKS_SOURCE = [
  "import { statSync } from 'node:fs';",
  "import { fileURLToPath, pathToFileURL } from 'node:url';",
  "import { dirname, resolve as resolvePath } from 'node:path';",
  "const ROOT = " + JSON.stringify(REPO_ROOT) + ";",
  "const TUTORIAL_STUB = " + JSON.stringify(TUTORIAL_STUB_URL) + ";",
  "const TS_URL = pathToFileURL(resolvePath(ROOT, 'node_modules/typescript/lib/typescript.js')).href;",
  "const PROBE_EXTS = ['', '.ts', '.tsx'];",
  "function isFile(p) { try { return statSync(p).isFile(); } catch (e) { return false; } }",
  "export async function resolve(specifier, context, nextResolve) {",
  "  if (specifier === '@/game/tutorial') {",
  "    return { url: TUTORIAL_STUB, shortCircuit: true };",
  "  }",
  "  if (specifier.startsWith('@/')) {",
  "    const base = resolvePath(ROOT, 'src', specifier.slice(2));",
  "    for (const ext of PROBE_EXTS) {",
  "      const cand = base + ext;",
  "      if (isFile(cand)) return { url: pathToFileURL(cand).href, shortCircuit: true };",
  "    }",
  "  }",
  "  return nextResolve(specifier, context);",
  "}",
  "export async function load(url, context, nextLoad) {",
  "  if (url.endsWith('.tsx')) {",
  "    const { readFileSync } = await import('node:fs');",
  "    const ts = await import(TS_URL);",
  "    const out = ts.transpileModule(readFileSync(new URL(url), 'utf8'), {",
  "      compilerOptions: { jsx: ts.JsxEmit.ReactJSX, module: ts.ModuleKind.ESNext, target: ts.ScriptTarget.ES2022 },",
  "    });",
  "    return { format: 'module', source: out.outputText, shortCircuit: true };",
  "  }",
  "  return nextLoad(url, context);",
  "}",
].join("\n");

register("data:text/javascript," + encodeURIComponent(HOOKS_SOURCE));

const { buildPreBootNotices, buildShellNotices } = (await import("./-shell-notices.tsx")) as typeof import("./-shell-notices.tsx");
const { ChallengeWelcome } = (await import("@/components/challenge-welcome")) as typeof import("@/components/challenge-welcome");
const { TutorialInvite } = (await import("@/components/tutorial-overlay")) as typeof import("@/components/tutorial-overlay");
const { SCOUT_COPY } = (await import("@/components/scout-copy.ts")) as typeof import("@/components/scout-copy.ts");

type ShellInput = Parameters<typeof buildShellNotices>[0];

const noop = () => {};
const fakeRun = { edition: "country", regionId: "france" } as unknown as ShellInput["run"];
const startTarget = {
  edition: "country",
  regionId: "france",
  regionName: "France",
  choice: "medium",
} as const;

function baseInput(overrides: Partial<ShellInput> = {}): ShellInput {
  return {
    run: null,
    starting: null,
    startError: null,
    retryLastOpen: noop,
    dismissStartError: noop,
    refreshForNewBuild: noop,
    discardedNotice: null,
    setDiscardedNotice: noop,
    setIdleEndedNote: noop,
    landHomeFocusRef: { current: false },
    discardedNoticeAnnouncement: "",
    idleEndedNote: false,
    mapSwitchedNote: null,
    setMapSwitchedNote: noop,
    autoScoutNote: false,
    setAutoScoutNote: noop,
    challengeBootNotice: null,
    pendingChallenge: null,
    welcomeMapPick: null,
    mapMode: "full",
    setWelcomeMapPick: noop,
    setPendingChallenge: noop,
    startPendingChallenge: noop,
    inviteDismissed: true,
    onTakeTour: noop,
    onDismissInvite: noop,
    readAloudPrefEntry: () => null,
    bumpPromptQueue: noop,
    ...overrides,
  };
}

function html(node: ReactNode): string {
  if (node === null || node === undefined) return "";
  // React escapes apostrophes and ampersands in SSR text; unescape so
  // copy assertions read as the plain strings a player sees.
  return renderToString(createElement(Fragment, null, node))
    .replaceAll("&#x27;", "'")
    .replaceAll("&amp;", "&");
}

function setTutorialSeen(seen: boolean) {
  (globalThis as { __shellNoticesTutorialSeen?: boolean }).__shellNoticesTutorialSeen = seen;
}

// --- Pre-boot notices --------------------------------------------------------

test("reset toast: off renders nothing, on keeps role, testid and copy", () => {
  const off = buildPreBootNotices({ resetToast: null, idleWarn: false, mapModeAnnouncement: "" });
  assert.equal(off.resetToastEl, null);
  const on = buildPreBootNotices({ resetToast: "History cleared", idleWarn: false, mapModeAnnouncement: "" });
  const out = html(on.resetToastEl);
  assert.match(out, /role="status"/);
  assert.match(out, /data-testid="reset-history-toast"/);
  assert.match(out, /History cleared/);
});

test("idle toast: off renders nothing, on keeps role and the 2-minute copy", () => {
  const off = buildPreBootNotices({ resetToast: null, idleWarn: false, mapModeAnnouncement: "" });
  assert.equal(off.idleToast, null);
  const on = buildPreBootNotices({ resetToast: null, idleWarn: true, mapModeAnnouncement: "" });
  const out = html(on.idleToast);
  assert.match(out, /role="status"/);
  assert.match(out, /Still there\? Your game ends after 2 minutes of no activity/);
});

test("map-mode announcer: always mounted, carries the announcement text", () => {
  const quiet = buildPreBootNotices({ resetToast: null, idleWarn: false, mapModeAnnouncement: "" });
  const quietOut = html(quiet.mapModeAnnouncer);
  assert.match(quietOut, /role="status"/);
  assert.match(quietOut, /data-testid="map-mode-announcer"/);
  const loud = buildPreBootNotices({ resetToast: null, idleWarn: false, mapModeAnnouncement: "Scout map on" });
  assert.match(html(loud.mapModeAnnouncer), /Scout map on/);
});

// --- Run-start and load notices ----------------------------------------------

test("run-start notice: no run renders nothing; a run shows loading and error states", () => {
  assert.equal(buildShellNotices(baseInput()).runStartNotice, null);
  const loading = buildShellNotices(baseInput({ run: fakeRun, starting: { ...startTarget } }));
  assert.match(html(loading.runStartNotice), /role="status"/);
  assert.match(html(loading.runStartNotice), /Getting Medium ready…/);
  const failed = buildShellNotices(
    baseInput({ run: fakeRun, startError: { ...startTarget, message: "boom", staleBuild: false } }),
  );
  assert.match(html(failed.runStartNotice), /role="alert"/);
  assert.match(html(failed.runStartNotice), /Medium needs the internet/);
});

test("load notice: off renders nothing; stale build offers Refresh, plain failure offers Try again", () => {
  assert.equal(buildShellNotices(baseInput()).loadNotice, null);
  const stale = buildShellNotices(
    baseInput({ startError: { ...startTarget, message: "boom", staleBuild: true } }),
  );
  const staleOut = html(stale.loadNotice);
  assert.match(staleOut, /role="alert"/);
  assert.match(staleOut, /A new version of Meridian is available\./);
  assert.match(staleOut, /Refresh/);
  const plain = buildShellNotices(
    baseInput({ startError: { ...startTarget, message: "Could not load France.", staleBuild: false } }),
  );
  const plainOut = html(plain.loadNotice);
  assert.match(plainOut, /role="alert"/);
  assert.match(plainOut, /Could not load France\./);
  assert.match(plainOut, /Try again/);
});

// --- Discarded-run and idle notices ------------------------------------------

test("discarded notice: off renders nothing, on keeps testid, copy and Dismiss", () => {
  assert.equal(buildShellNotices(baseInput()).discardedNoticeEl, null);
  const on = buildShellNotices(
    baseInput({ discardedNotice: { reason: "inactivity", totalScore: 12, placesPlayed: 3 } }),
  );
  const out = html(on.discardedNoticeEl);
  assert.match(out, /data-testid="discarded-notice"/);
  assert.match(out, /Your game ended after 2 minutes of inactivity\./);
  assert.match(out, /Dismiss/);
});

test("discarded announcer: always mounted with the announcement text", () => {
  const quiet = buildShellNotices(baseInput());
  const quietOut = html(quiet.discardedNoticeAnnouncer);
  assert.match(quietOut, /role="status"/);
  assert.match(quietOut, /data-testid="discarded-notice-announcer"/);
  const loud = buildShellNotices(baseInput({ discardedNoticeAnnouncement: "Your saved game was discarded" }));
  assert.match(html(loud.discardedNoticeAnnouncer), /Your saved game was discarded/);
});

test("idle notice: shows after the idle kill, suppressed while the discarded notice stands", () => {
  assert.equal(buildShellNotices(baseInput()).idleNotice, null);
  const on = buildShellNotices(baseInput({ idleEndedNote: true }));
  const out = html(on.idleNotice);
  assert.match(out, /role="status"/);
  assert.match(out, /Your game ended after 2 minutes of inactivity\. Pick an edition to start a new game\./);
  const suppressed = buildShellNotices(
    baseInput({
      idleEndedNote: true,
      discardedNotice: { reason: "new-day", totalScore: 0, placesPlayed: 0 },
    }),
  );
  assert.equal(suppressed.idleNotice, null);
});

// --- Map-mode notices ----------------------------------------------------------

test("map-switched notice: on/off copy follows the mode, and it never carries a live role", () => {
  assert.equal(buildShellNotices(baseInput()).mapSwitchedNotice, null);
  const on = buildShellNotices(baseInput({ mapSwitchedNote: "scout" }));
  const onOut = html(on.mapSwitchedNotice);
  assert.match(onOut, /data-testid="map-switched-notice"/);
  assert.ok(onOut.includes(SCOUT_COPY.switchedNoticeOn), "scout copy shown");
  assert.doesNotMatch(onOut, /role="status"/);
  const off = buildShellNotices(baseInput({ mapSwitchedNote: "full" }));
  assert.ok(html(off.mapSwitchedNotice).includes(SCOUT_COPY.switchedNoticeOff), "full-map copy shown");
});

test("auto-scout notice: off renders nothing, on keeps testid and copy with no live role", () => {
  assert.equal(buildShellNotices(baseInput()).autoScoutNotice, null);
  const on = buildShellNotices(baseInput({ autoScoutNote: true }));
  const out = html(on.autoScoutNotice);
  assert.match(out, /data-testid="scout-auto-notice"/);
  assert.ok(out.includes(SCOUT_COPY.autoSwitchNote), "auto-switch copy shown");
  assert.doesNotMatch(out, /role="status"/);
});

// --- Challenge notices ---------------------------------------------------------

test("challenge boot notice: off renders nothing, on keeps role, testid, title and detail", () => {
  assert.equal(buildShellNotices(baseInput()).challengeBootNoticeEl, null);
  const on = buildShellNotices(
    baseInput({ challengeBootNotice: { title: "That challenge link did not work", detail: "Ask for a new link" } }),
  );
  const out = html(on.challengeBootNoticeEl);
  assert.match(out, /role="status"/);
  assert.match(out, /data-testid="challenge-boot-notice"/);
  assert.match(out, /That challenge link did not work/);
  assert.match(out, /Ask for a new link/);
  const noDetail = buildShellNotices(
    baseInput({ challengeBootNotice: { title: "That challenge link did not work", detail: null } }),
  );
  assert.doesNotMatch(html(noDetail.challengeBootNoticeEl), /Ask for a new link/);
});

test("challenge welcome: off renders nothing, on is the welcome card with the composer's props", () => {
  assert.equal(buildShellNotices(baseInput()).challengeWelcomeEl, null);
  const route = { places: [], regionName: "France" } as unknown as NonNullable<ShellInput["pendingChallenge"]>["route"];
  const on = buildShellNotices(
    baseInput({ pendingChallenge: { route, hasSavedRun: true }, welcomeMapPick: "scout" }),
  );
  const el = on.challengeWelcomeEl as ReactElement;
  assert.equal(el.type, ChallengeWelcome);
  const props = el.props as Record<string, unknown>;
  assert.equal(props.route, route);
  assert.equal(props.hasSavedRun, true);
  assert.equal(props.mapMode, "scout", "the welcome pick wins over the current mode");
  const fallback = buildShellNotices(baseInput({ pendingChallenge: { route, hasSavedRun: false } }));
  assert.equal(((fallback.challengeWelcomeEl as ReactElement).props as Record<string, unknown>).mapMode, "full");
});

// --- First-visit queue -----------------------------------------------------------

test("first-visit queue: scout, tour, read-aloud order; each prompt gated by its own flag", () => {
  setTutorialSeen(false);
  const sheetNode = createElement("span", null, "sheet");
  const on = buildShellNotices(
    baseInput({
      autoScoutNote: true,
      inviteDismissed: false,
      readAloudPrefEntry: () => ({ id: "read-aloud-sheet", node: sheetNode }),
    }),
  );
  assert.deepEqual(
    on.firstVisitPrompts.map((p) => p.id),
    ["scout-notice", "tour-invite", "read-aloud-sheet"],
  );
  assert.equal(on.firstVisitPrompts[0]!.node, on.autoScoutNotice, "the queue holds the same scout element");
  assert.equal((on.firstVisitPrompts[1]!.node as ReactElement).type, TutorialInvite);
  assert.equal(on.firstVisitPrompts[2]!.node, sheetNode);

  // PT-4: a friend-challenge welcome card goes first — the queue
  // waits behind it instead of stacking under its overlay.
  const route = { places: [], regionName: "France" } as unknown as NonNullable<ShellInput["pendingChallenge"]>["route"];
  const behindWelcome = buildShellNotices(
    baseInput({
      autoScoutNote: true,
      inviteDismissed: false,
      pendingChallenge: { route, hasSavedRun: false },
      readAloudPrefEntry: () => ({ id: "read-aloud-sheet", node: sheetNode }),
    }),
  );
  assert.deepEqual(
    behindWelcome.firstVisitPrompts.map((p) => p.id),
    ["scout-notice", "tour-invite", "read-aloud-sheet"],
    "queue stays pending behind the challenge welcome (greeting hold reads it)",
  );
  assert.ok(behindWelcome.challengeWelcomeEl !== null, "the welcome card itself still shows");

  const dismissed = buildShellNotices(baseInput({ inviteDismissed: true }));
  assert.deepEqual(dismissed.firstVisitPrompts, [], "dismissed invite and no other prompt: empty queue");

  setTutorialSeen(true);
  const seen = buildShellNotices(baseInput({ inviteDismissed: false }));
  assert.deepEqual(seen.firstVisitPrompts, [], "a seen tutorial never re-invites");
  setTutorialSeen(false);
});

test("first-visit queue: the read-aloud entry's callback bumps the prompt queue", () => {
  let bumped: ((n: number) => number) | null = null;
  let received: (() => void) | null = null;
  buildShellNotices(
    baseInput({
      readAloudPrefEntry: (onAnswered) => {
        received = onAnswered;
        return null;
      },
      bumpPromptQueue: (fn) => {
        bumped = fn as (n: number) => number;
      },
    }),
  );
  assert.ok(received !== null, "the entry builder receives its answered callback");
  (received as unknown as () => void)();
  assert.ok(bumped !== null, "answering bumps the queue");
  assert.equal((bumped as unknown as (n: number) => number)(41), 42);
});

// --- Placement pins on the composer ----------------------------------------------

const composerSource = readFileSync(resolvePath(here, "..", "-game-app.tsx"), "utf8");

test("announcer order: {mapModeAnnouncer} is the first child of the composer's final return", () => {
  const matches = composerSource.match(/return \(\s*<>\s*\{mapModeAnnouncer\}/g) ?? [];
  assert.equal(matches.length, 1, "the final return opens with the announcer exactly once");
});

test("the composer builds notices only through the two pure builders", () => {
  assert.equal(composerSource.split("buildPreBootNotices({").length - 1, 1);
  assert.equal(composerSource.split("buildShellNotices({").length - 1, 1);
  assert.doesNotMatch(
    composerSource,
    /const (resetToastEl|idleToast|mapModeAnnouncer|runStartNotice|loadNotice|discardedNoticeEl|discardedNoticeAnnouncer|idleNotice|mapSwitchedNotice|autoScoutNotice|challengeBootNoticeEl|challengeWelcomeEl|firstVisitPrompts) =/,
    "no notice construction is left in the composer",
  );
});
