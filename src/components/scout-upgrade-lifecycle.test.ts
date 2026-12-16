/**
 * #330 cure round (PR #331 panel) — Scout trial upgrade lifecycle pins.
 *
 * Two wiring bugs the panel found in the unknown-memory trial:
 *
 * 1. The stale Scout note. A trial boot shows the one-time auto-Scout
 *    note on Home ("picked for this device"). When the in-session
 *    upgrade later switches the session to the full map, that note
 *    must retire — the session is no longer on Scout. The manual and
 *    home toggle paths already retire it; the upgrade path must too.
 *
 * 2. The manual-choice override. A pending trial upgrade must never
 *    override an explicit manual Scout choice made after boot. Both
 *    manual handlers therefore clear the trial's upgrade eligibility,
 *    and Play's upgrade handler re-checks that no stored manual
 *    record stands before it fires.
 *
 * 3. The flag gate (PR #331 panel re-vote cure). The trial's
 *    kill-switch is the `scoutUpgradeTrial` flag: the boot path in
 *    use-map-mode.ts must await the shared flags load and set
 *    eligibility only when the flag is on — that gated call is the only
 *    arming site in the file — and a manual record landing during the
 *    load must block the arming, mirroring the fire-time guard in (2).
 *
 * 4. The challenge exclusion (#334 close-out audit). Four of the five
 *    scout-upgrade wiring behaviours were pinned; the challenge-run
 *    exclusion in PlayLoaded's handleScoutUpgrade was not — removing
 *    its challenge guard would have failed no test. The pin below
 *    asserts the guard runs before the upgrade fires (and before its
 *    remount side effects), and that `challenge` is derived from
 *    isChallengeRun(run), so a non-challenge run with the same setup
 *    still reaches the fire — a pin that cannot distinguish the two
 *    runs is not a pin.
 *
 * This is React state wiring inside GameApp/Play that needs a browser
 * to render end-to-end, so — in the repo's established source-pin
 * style (cf. map-switched-notice-lifecycle.test.ts) — this file pins
 * the wiring at the source seam.
 */
import { describe, it } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const here = dirname(fileURLToPath(import.meta.url));
const gameAppSource = readFileSync(join(here, "../routes/-game-app.tsx"), "utf8");
// TD-06.20c: the manual toggles live in use-home-actions.ts now.
const homeActionsSource = readFileSync(join(here, "../routes/-game-app/use-home-actions.ts"), "utf8");
// TD-06.15b: Play's upgrade handler lives in PlayLoaded now.
const playLoadedSource = readFileSync(join(here, "play-loaded.tsx"), "utf8");
// Step 8 (TD-06.8): applyScoutUpgrade and the boot qualification live
// in the map-mode hook now (src/map/use-map-mode.ts).
const mapModeHookSource = readFileSync(join(here, "../map/use-map-mode.ts"), "utf8");
// #332/#334: the map's upgrade timer wiring and the timer module itself.
const satelliteMapSource = readFileSync(join(here, "../map/satellite-map.tsx"), "utf8");
const timerSource = readFileSync(join(here, "../map/scout-upgrade-timer.ts"), "utf8");

/** The source between two markers (both must exist). */
function segment(src: string, from: string, to: string): string {
  const start = src.indexOf(from);
  assert.ok(start >= 0, `segment start missing: ${from}`);
  const end = src.indexOf(to, start + from.length);
  assert.ok(end >= 0, `segment end missing: ${to}`);
  return src.slice(start, end);
}

/** Strip line comments and block comments (#343 review nit 1: a pin must
 * fail when its line is commented out, not pass on the text left in the
 * comment). Naive by design: the asserted statements carry no comment
 * markers inside string literals, and a mangled URL line elsewhere
 * cannot satisfy a pin. */
function stripComments(src: string): string {
  return src
    .replace(/\/\*[\s\S]*?\*\//g, "")
    .split("\n")
    .map((line) => {
      const at = line.indexOf("//");
      return at >= 0 ? line.slice(0, at) : line;
    })
    .join("\n");
}

describe("#330 cure: the upgrade retires the auto-Scout note", () => {
  it("applyScoutUpgrade clears autoScoutNote", () => {
    const upgrade = segment(
      mapModeHookSource,
      "const applyScoutUpgrade = useCallback(",
      "Commit the challenge welcome card's staged map pick",
    );
    assert.ok(
      upgrade.includes("setAutoScoutNote(false);"),
      "applyScoutUpgrade must retire the boot auto-Scout note — after the upgrade the session is on the full map, so a standing 'picked for this device' Scout note is stale",
    );
  });

  it("control: applyScoutUpgrade still clears eligibility and applies full", () => {
    const upgrade = segment(
      mapModeHookSource,
      "const applyScoutUpgrade = useCallback(",
      "Commit the challenge welcome card's staged map pick",
    );
    assert.ok(
      upgrade.includes("setScoutUpgradeEligible(false);"),
      "control: the upgrade still fires at most once per boot",
    );
    assert.ok(
      upgrade.includes('applySessionMapMode("full");'),
      "control: the upgrade still applies the full map, session-only",
    );
  });
});

describe("#331 flag-gate cure: the trial arms only when scoutUpgradeTrial is on", () => {
  it("boot eligibility is set inside the flag-gated loadFlags callback", () => {
    const boot = segment(
      mapModeHookSource,
      'if (decision.source === "unknown-memory")',
      "setAutoScoutNote(true);",
    );
    const loadAt = boot.indexOf("loadFlags()");
    assert.ok(loadAt >= 0, "the arming must await the shared flags load (kill-switch ordering)");
    const flagAt = boot.indexOf('isEnabled("scoutUpgradeTrial")');
    assert.ok(flagAt > loadAt, "the flag check must run after the load resolves");
    const armAt = boot.indexOf("setScoutUpgradeEligible(true);");
    assert.ok(armAt > flagAt, "eligibility may only be set after the flag check passes");
  });

  it("the flag-gated call is the ONLY place eligibility is armed", () => {
    const arms = mapModeHookSource.split("setScoutUpgradeEligible(true);").length - 1;
    assert.equal(arms, 1, "exactly one arming site may exist, and it is the flag-gated one");
  });

  it("a manual record landing during the flags load blocks the arming", () => {
    const boot = segment(
      mapModeHookSource,
      'if (decision.source === "unknown-memory")',
      "setAutoScoutNote(true);",
    );
    const guardAt = boot.indexOf("readStoredMapMode()");
    const armAt = boot.indexOf("setScoutUpgradeEligible(true);");
    assert.ok(guardAt >= 0 && guardAt < armAt, "the manual re-check must run before arming");
    assert.ok(boot.includes('"manual"'), "the re-check must look for a manual record specifically");
  });
});

describe("#330 cure: a manual choice after trial boot disarms the upgrade", () => {
  it("handleManualMapMode clears scoutUpgradeEligible", () => {
    const manual = segment(
      homeActionsSource,
      "const handleManualMapMode = useCallback(",
      "const handleHomeMapMode = useCallback(",
    );
    assert.ok(
      manual.includes("setScoutUpgradeEligible(false);"),
      "an explicit in-game manual choice must disarm a pending trial upgrade",
    );
  });

  it("handleHomeMapMode clears scoutUpgradeEligible", () => {
    const home = segment(
      homeActionsSource,
      "const handleHomeMapMode = useCallback(",
      "// Block A: land focus on the landing screen",
    );
    assert.ok(
      home.includes("setScoutUpgradeEligible(false);"),
      "an explicit home manual choice must disarm a pending trial upgrade",
    );
  });

  it("Play's handleScoutUpgrade re-checks for a stored manual record before firing", () => {
    const handler = segment(
      playLoadedSource,
      "const handleScoutUpgrade = useCallback(",
      "// The switch viewport is consumed by the remount",
    );
    const guardAt = handler.indexOf("readStoredMapMode()");
    assert.ok(
      guardAt >= 0,
      "handleScoutUpgrade must re-read the stored map-mode record before firing",
    );
    assert.ok(
      handler.includes('"manual"'),
      "the re-check must look for a manual record specifically",
    );
    const fireAt = handler.indexOf("onScoutUpgrade();");
    assert.ok(fireAt >= 0, "control: the handler still fires the upgrade");
    assert.ok(
      guardAt < fireAt,
      "the manual-record re-check must run BEFORE the upgrade fires",
    );
    // #343: the kill-switch is re-checked at fire time too — a flag
    // flipped off after boot must stop this fire, not just the next boot.
    // Review (nit 1): pin the exact statement on the comment-stripped
    // handler — a flipped guard or a commented-out line must fail.
    const stripped = stripComments(handler);
    assert.ok(
      stripped.includes('if (!isEnabled("scoutUpgradeTrial")) return;'),
      "handleScoutUpgrade must return early when the kill-switch flag is off",
    );
  });
});

describe("#334 gate: the production timer routes through shouldFireScoutUpgrade", () => {
  it("the timer module evaluates the real gate", () => {
    assert.ok(
      timerSource.includes("shouldFireScoutUpgrade(gate)"),
      "the timer must call shouldFireScoutUpgrade — the tested gate is the shipped gate",
    );
    assert.ok(
      timerSource.includes("scoutReadyAtMs: readyAtMs"),
      "the gate is fed the recorded scout-ready timestamp",
    );
  });

  it("the timer's gate carries a live trialArmed, not a hard-coded true", () => {
    const construction = stripComments(
      segment(
        satelliteMapSource,
        "createScoutUpgradeTimer({",
        "isAtNaturalBreak",
      ),
    );
    assert.ok(
      !construction.includes("trialArmed: true"),
      "the production gate must not freeze trialArmed: true — a mid-soak disarm could not stop the fire",
    );
    assert.ok(
      construction.includes('return isEnabled("scoutUpgradeTrial");'),
      "the gate must re-read the kill-switch flag at evaluate time",
    );
  });

  it("the soak arms at the first idle even when the callback has not arrived yet", () => {
    const load = stripComments(
      segment(
        satelliteMapSource,
        'map.on("load", () => {',
        "// Must-fix #2",
      ),
    );
    assert.ok(
      load.includes('map.once("idle"'),
      "a scout mount must listen for its first idle regardless of the callback",
    );
    assert.ok(
      !load.includes('if (mapMode === "scout" && onScoutUpgradePropRef.current)'),
      "the idle listener must not be gated on the callback existing at load time",
    );
  });

  it("a callback appearing after load arms the soak, and disappearing cancels it", () => {
    const stripped = stripComments(satelliteMapSource);
    assert.ok(
      stripped.includes("noteCallback(props.onScoutUpgrade != null)"),
      "a prop-watch effect must report callback appearances and disappearances to the arming helper",
    );
    assert.ok(
      stripped.includes("noteIdle(onScoutUpgradePropRef.current"),
      "the first idle must report whether the callback is present yet",
    );
  });

  it("satellite-map arms the timer, not a raw soak timeout", () => {
    assert.ok(
      satelliteMapSource.includes("createScoutUpgradeTimer({"),
      "the map must build the upgrade timer from the shared module",
    );
    assert.ok(
      satelliteMapSource.includes("createScoutUpgradeArming(scoutUpgradeTimer)"),
      "the first idle arms the timer through the post-load arming helper (#343)",
    );
    assert.ok(
      satelliteMapSource.includes('map.once("idle"'),
      "the first idle is the arming signal, not a raw soak timeout",
    );
    assert.ok(
      !satelliteMapSource.includes("SCOUT_UPGRADE_SOAK_MS"),
      "no raw soak constant may remain in the map — the gate owns the soak",
    );
  });

  it("teardown, context loss and render error all cancel the timer", () => {
    const cancels = satelliteMapSource.split("scoutUpgradeTimer.cancel()").length - 1;
    assert.equal(cancels, 3, "error handler, context-loss handler and effect cleanup each cancel");
  });
});

describe("#332 phase guard: a deferred fire is released at the natural break", () => {
  it("the timer's break test excludes an in-flight reveal beat", () => {
    assert.ok(
      satelliteMapSource.includes('controllerRef.current?.beatKind !== "reveal"'),
      "isAtNaturalBreak must read the controller's beat kind",
    );
  });

  it("reveal-done notifies the timer", () => {
    const done = segment(
      satelliteMapSource,
      'case "reveal-done": {',
      "default: {",
    );
    assert.ok(
      done.includes("notifyNaturalBreak()"),
      "the reveal-done intent must release a deferred upgrade",
    );
  });
});

describe("#332 focus: the upgrade remount returns focus to the map wrapper", () => {
  it("the fire path records the focus decision before calling the owner", () => {
    const fire = segment(
      satelliteMapSource,
      "onFire: () => {",
      "scoutUpgradeTimerRef.current = scoutUpgradeTimer;",
    );
    const decideAt = fire.indexOf("shouldRestoreMapFocus(");
    const callAt = fire.indexOf("owner({");
    assert.ok(decideAt >= 0, "the fire path must decide focus restoration");
    assert.ok(callAt > decideAt, "the decision is recorded before the remount is triggered");
    assert.ok(
      fire.includes("pendingScoutUpgradeFocusRestore = true;"),
      "a restorable fire sets the module flag for the next mount",
    );
  });

  it("a full-mode mount consumes the flag by focusing its wrapper", () => {
    const mount = segment(
      satelliteMapSource,
      "useEffect(() => {\n    if (props.mapMode",
      "// eslint-disable-next-line react-hooks/exhaustive-deps",
    );
    assert.ok(
      mount.includes("wrapperRef.current?.focus();"),
      "the consuming mount itself focuses the new map wrapper (the retry path's pattern) — a match elsewhere in the file does not count",
    );
    assert.ok(
      mount.includes('props.mapMode === "scout"'),
      "a scout mount clears the flag without focusing (the upgrade did not land)",
    );
  });
});

describe("#334 challenge exclusion: a challenge run is never scout-upgraded", () => {
  it("handleScoutUpgrade returns on a challenge run before firing the upgrade", () => {
    const handler = segment(
      playLoadedSource,
      "const handleScoutUpgrade = useCallback(",
      "// The switch viewport is consumed by the remount",
    );
    // Pin the exact statement on the comment-stripped handler (the
    // #343 nit-1 rule): a commented-out or flipped guard must fail.
    const stripped = stripComments(handler);
    const guardAt = stripped.indexOf("if (challenge) return;");
    assert.ok(
      guardAt >= 0,
      "handleScoutUpgrade must return early on a challenge run — a challenge's map is picked at its welcome card and is never re-mapped mid-run",
    );
    const fireAt = stripped.indexOf("onScoutUpgrade();");
    assert.ok(fireAt >= 0, "control: the handler still fires the upgrade");
    assert.ok(
      guardAt < fireAt,
      "the challenge guard must run BEFORE the upgrade fires, or a challenge run would already be upgraded",
    );
    const viewAt = stripped.indexOf("setScoutSwitchView(view);");
    const remountAt = stripped.indexOf("setMapRemountNonce(");
    assert.ok(
      viewAt >= 0 && guardAt < viewAt && remountAt >= 0 && guardAt < remountAt,
      "the challenge guard must also precede the upgrade's remount side effects, so a challenge run is not remounted either",
    );
  });

  it("control: a non-challenge run reaches the upgrade — the guard keys off isChallengeRun(run)", () => {
    assert.ok(
      playLoadedSource.includes("const challenge = isChallengeRun(run);"),
      "challenge must be derived from the run itself, so the same setup on a non-challenge run yields false and passes the guard",
    );
    const handler = segment(
      playLoadedSource,
      "const handleScoutUpgrade = useCallback(",
      "// The switch viewport is consumed by the remount",
    );
    const stripped = stripComments(handler);
    assert.ok(
      !stripped.includes("if (!challenge) return;"),
      "an inverted guard would block every non-challenge run and let challenge runs through",
    );
    assert.ok(
      !stripped.includes("if (true) return;"),
      "an unconditional return would block the upgrade for every run, challenge or not",
    );
    assert.ok(
      handler.includes("[onScoutUpgrade, challenge, readStoredMapMode]"),
      "the handler must re-bind when challenge changes, so each run is judged on its own challenge value",
    );
    const fireAt = stripped.indexOf("onScoutUpgrade();");
    assert.ok(
      fireAt >= 0,
      "control: with no challenge, the handler still reaches onScoutUpgrade() — the upgrade applies",
    );
  });
});

