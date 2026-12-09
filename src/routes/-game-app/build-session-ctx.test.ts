/**
 * buildSessionCtx (TD-06.20d): the session frame ctx assembly that
 * used to be an inline literal in the composer, tested alone. Every
 * field the builder picks from a hook return, the discovery state,
 * the pre-built notices or the composer's own bag must land on the
 * ctx field of the same name — a swapped wire here hands a session
 * branch the wrong callback, so each field carries a unique
 * sentinel and the mapping is asserted one by one. The hosts and
 * leaf helpers the builder imports itself are stubbed at the exact
 * specifiers it imports (the shell-notices.test.ts pattern), and
 * the ctx must carry the stub instances — frame-sessions.tsx may
 * not import those modules directly, so they must arrive via here.
 */
import { describe, it } from "node:test";
import assert from "node:assert/strict";
import { mkdtempSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { dirname, join } from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";
import { register } from "node:module";

const here = dirname(fileURLToPath(import.meta.url));

/* ---------------- import stubs (one per builder value import) ---------------- */

const STUB_MODULES: Record<string, string[]> = {
  "@/game/session-facade": ["startSession"],
  "@/game/age-profile": ["getAgeGroup", "isLoopLocked"],
  "@/game/shell-helpers": ["trailDate"],
  "@/game/loop/store": ["peekLoopProgress"],
  "@/map/satellite-map-host": ["SatelliteMapHost"],
  "@/subjects/shared/SubjectsHost": ["SubjectsHost"],
  "@/routes/-game-app/-session-loading-fallback": ["SessionLoadingFallback"],
  "@/routes/-game-app/story-rewrite": ["revealStory"],
  "@/routes/-game-app/globe-tier-split": ["globeTierSplitFor"],
  "@/routes/-game-app/run-storage": ["clearDrop", "poolForRunStart"],
};

const stubDir = mkdtempSync(join(tmpdir(), "build-session-ctx-stub-"));
const stubUrlBySpecifier = new Map<string, string>();
for (const [specifier, names] of Object.entries(STUB_MODULES)) {
  const file = join(stubDir, `${specifier.replaceAll(/[^a-z0-9]+/gi, "-")}.mjs`);
  writeFileSync(
    file,
    names.map((name) => `export function ${name}() { return "${specifier}:${name}"; }\n`).join(""),
  );
  stubUrlBySpecifier.set(specifier, pathToFileURL(file).href);
}

const HOOKS_SOURCE = [
  "const STUBS = " + JSON.stringify(Object.fromEntries(stubUrlBySpecifier)) + ";",
  "export async function resolve(specifier, context, nextResolve) {",
  "  if (Object.hasOwn(STUBS, specifier)) {",
  "    return { url: STUBS[specifier], shortCircuit: true };",
  "  }",
  "  return nextResolve(specifier, context);",
  "}",
].join("\n");

register("data:text/javascript," + encodeURIComponent(HOOKS_SOURCE));

const { buildSessionCtx } = (await import("./build-session-ctx.ts")) as typeof import("./build-session-ctx.ts");
type CtxParts = Parameters<typeof buildSessionCtx>[0];
type SessionCtxOwn = CtxParts["own"];

/** A unique sentinel object per field. */
const fn = (name: string) => ({ sentinel: name });

const own = {
  run: fn("run"),
  loopOpen: true,
  coldTrailOpen: false,
  subjectsOpen: true,
  starting: fn("starting"),
  setRun: fn("setRun"),
  setMenu: fn("setMenu"),
  setStartError: fn("setStartError"),
  setCleared: fn("setCleared"),
  setDifficultyChoice: fn("setDifficultyChoice"),
  setLoopOpen: fn("setLoopOpen"),
  setColdTrailOpen: fn("setColdTrailOpen"),
  setSubjectsOpen: fn("setSubjectsOpen"),
  landHomeFocusRef: { current: true },
  ageAskOverlay: fn("ageAskOverlay"),
} as unknown as SessionCtxOwn;

const parts = {
  mapMode: {
    mapMode: fn("mapMode"),
    applyMapMode: fn("applyMapMode"),
    applySessionMapMode: fn("applySessionMapMode"),
    scoutUpgradeEligible: true,
    applyScoutUpgrade: fn("applyScoutUpgrade"),
    readStoredMapMode: fn("readStoredMapMode"),
    setMapSwitchedNote: fn("setMapSwitchedNote"),
  },
  shellSession: {
    session: fn("session"),
    replaceSession: fn("replaceSession"),
  },
  runController: {
    commit: fn("commit"),
    openRun: fn("openRun"),
  },
  challengeSurface: {
    handleChallengeDone: fn("handleChallengeDone"),
    startPendingChallenge: fn("startPendingChallenge"),
    handleReviewChallenge: fn("handleReviewChallenge"),
  },
  homeActions: {
    endTutorial: fn("endTutorial"),
    handleReviewDeck: fn("handleReviewDeck"),
    handleResetHistory: fn("handleResetHistory"),
    handleManualMapMode: fn("handleManualMapMode"),
  },
  runFlow: {
    bankScoredPlace: fn("bankScoredPlace"),
    handleEndGame: fn("handleEndGame"),
    openGeoDetective: fn("openGeoDetective"),
  },
  ageProfile: {
    ageBand: fn("ageBand"),
    askAgeFirst: fn("askAgeFirst"),
    openAgeSettings: fn("openAgeSettings"),
    ageSettings: fn("ageSettings"),
    ageSettingsOpen: true,
    ageAsk: fn("ageAsk"),
    ageToastNode: fn("ageToastNode"),
  },
  overlayQueue: {
    celebrationOverlay: fn("celebrationOverlay"),
    tutorial: fn("tutorial"),
    setTutorial: fn("setTutorial"),
    cleared: fn("cleared"),
    setCelebration: fn("setCelebration"),
  },
  playMain: {
    setPlayPlacesState: fn("setPlayPlacesState"),
    verdictSettled: true,
    verdictSettledByGesture: false,
    settleVerdict: fn("settleVerdict"),
    settleVerdictByGesture: fn("settleVerdictByGesture"),
  },
  discovery: {
    screens: fn("screens"),
    screensError: fn("screensError"),
  },
  notices: {
    idleToast: fn("idleToast"),
    runStartNotice: fn("runStartNotice"),
    resetToastEl: fn("resetToastEl"),
  },
  own,
} as unknown as CtxParts;

describe("buildSessionCtx (TD-06.20d)", () => {
  it("lands every picked field on the ctx field of the same name", () => {
    const ctx = buildSessionCtx(parts);
    const expected: Record<string, unknown> = {
      run: own.run,
      loopOpen: true,
      coldTrailOpen: false,
      subjectsOpen: true,
      starting: own.starting,
      screens: parts.discovery.screens,
      screensError: parts.discovery.screensError,
      celebrationOverlay: parts.overlayQueue.celebrationOverlay,
      idleToast: parts.notices.idleToast,
      runStartNotice: parts.notices.runStartNotice,
      resetToastEl: parts.notices.resetToastEl,
      session: parts.shellSession.session,
      commit: parts.runController.commit,
      bankScoredPlace: parts.runFlow.bankScoredPlace,
      handleEndGame: parts.runFlow.handleEndGame,
      tutorial: parts.overlayQueue.tutorial,
      setTutorial: parts.overlayQueue.setTutorial,
      endTutorial: parts.homeActions.endTutorial,
      handleChallengeDone: parts.challengeSurface.handleChallengeDone,
      startPendingChallenge: parts.challengeSurface.startPendingChallenge,
      handleReviewDeck: parts.homeActions.handleReviewDeck,
      handleResetHistory: parts.homeActions.handleResetHistory,
      handleReviewChallenge: parts.challengeSurface.handleReviewChallenge,
      mapMode: parts.mapMode.mapMode,
      handleManualMapMode: parts.homeActions.handleManualMapMode,
      applyMapMode: parts.mapMode.applyMapMode,
      applySessionMapMode: parts.mapMode.applySessionMapMode,
      scoutUpgradeEligible: true,
      applyScoutUpgrade: parts.mapMode.applyScoutUpgrade,
      readStoredMapMode: parts.mapMode.readStoredMapMode,
      ageBand: parts.ageProfile.ageBand,
      setPlayPlacesState: parts.playMain.setPlayPlacesState,
      verdictSettled: true,
      verdictSettledByGesture: false,
      settleVerdict: parts.playMain.settleVerdict,
      settleVerdictByGesture: parts.playMain.settleVerdictByGesture,
      cleared: parts.overlayQueue.cleared,
      setStartError: own.setStartError,
      setRun: own.setRun,
      setMenu: own.setMenu,
      setCleared: own.setCleared,
      setDifficultyChoice: own.setDifficultyChoice,
      openRun: parts.runController.openRun,
      replaceSession: parts.shellSession.replaceSession,
      setMapSwitchedNote: parts.mapMode.setMapSwitchedNote,
      landHomeFocusRef: own.landHomeFocusRef,
      setLoopOpen: own.setLoopOpen,
      setColdTrailOpen: own.setColdTrailOpen,
      setCelebration: parts.overlayQueue.setCelebration,
      setSubjectsOpen: own.setSubjectsOpen,
      askAgeFirst: parts.ageProfile.askAgeFirst,
      openGeoDetective: parts.runFlow.openGeoDetective,
      openAgeSettings: parts.ageProfile.openAgeSettings,
      ageSettings: parts.ageProfile.ageSettings,
      ageSettingsOpen: true,
      ageAsk: parts.ageProfile.ageAsk,
      ageAskOverlay: own.ageAskOverlay,
      ageToastNode: parts.ageProfile.ageToastNode,
    };
    for (const [key, value] of Object.entries(expected)) {
      assert.equal(
        (ctx as unknown as Record<string, unknown>)[key],
        value,
        `ctx.${key} must be the ${key} the composer supplied`,
      );
    }
  });

  it("fills the hosts and leaf helpers from its own imports", async () => {
    const ctx = buildSessionCtx(parts);
    const fieldBySpecifier: Record<string, string> = {
      "@/game/session-facade": "startSession",
      "@/game/age-profile": "getAgeGroup",
      "@/game/shell-helpers": "trailDate",
      "@/game/loop/store": "peekLoopProgress",
      "@/map/satellite-map-host": "satelliteMapHost",
      "@/subjects/shared/SubjectsHost": "subjectsHost",
      "@/routes/-game-app/-session-loading-fallback": "sessionLoadingFallback",
      "@/routes/-game-app/story-rewrite": "revealStory",
      "@/routes/-game-app/globe-tier-split": "globeTierSplitFor",
    };
    for (const [specifier, field] of Object.entries(fieldBySpecifier)) {
      const stub = (await import(stubUrlBySpecifier.get(specifier)!)) as Record<string, unknown>;
      const exported = stub[STUB_MODULES[specifier][0]];
      assert.equal(
        (ctx as unknown as Record<string, unknown>)[field],
        exported,
        `ctx.${field} must be the ${STUB_MODULES[specifier][0]} imported from ${specifier}`,
      );
    }
    const storage = (await import(stubUrlBySpecifier.get("@/routes/-game-app/run-storage")!)) as Record<string, unknown>;
    assert.equal(ctx.clearDrop, storage.clearDrop, "ctx.clearDrop comes from run-storage");
    assert.equal(ctx.poolForRunStart, storage.poolForRunStart, "ctx.poolForRunStart comes from run-storage");
    const ageProfile = (await import(stubUrlBySpecifier.get("@/game/age-profile")!)) as Record<string, unknown>;
    assert.equal(ctx.isLoopLocked, ageProfile.isLoopLocked, "ctx.isLoopLocked comes from the age-profile facade");
  });
});
