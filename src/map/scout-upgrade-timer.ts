/**
 * Issue #334: the production timer behind the #330 Scout upgrade.
 * Before this module, `shouldFireScoutUpgrade` (capability.ts) had no
 * production caller: the map armed a raw `setTimeout` for the soak and
 * the gate's other conditions "held by construction" in a comment, so
 * the tested gate and the shipped timer could drift apart. This timer
 * IS the production path: it records the scout-ready timestamp at the
 * first idle render and evaluates the real gate with it at fire time.
 * The gate's static fields come from the caller (at the map site they
 * hold by construction — the owner passes an upgrade callback only for
 * the armed unknown-memory trial); the timestamps are measured here.
 *
 * Issue #332: the fire is phase-guarded. A soak that elapses mid-reveal
 * (or mid-gesture) is deferred, not dropped: the caller reports natural
 * breaks via `notifyNaturalBreak()` — the same break the deferred
 * switch note uses (the reveal is over) — and the timer fires exactly
 * once at the first open break. `cancel()` (teardown, WebGL context
 * loss, render error) kills an armed and a deferred fire alike: a
 * Scout map that did not stay whole has not proved stable.
 */
import {
  SCOUT_UPGRADE_SOAK_MS,
  shouldFireScoutUpgrade,
  type ScoutUpgradeGate,
} from "./capability.ts";

/** The gate's static fields; the timer measures the timestamps itself. */
export type ScoutUpgradeGateBase = Omit<ScoutUpgradeGate, "scoutReadyAtMs" | "nowMs">;

export interface ScoutUpgradeTimerDeps {
  gate: ScoutUpgradeGateBase;
  /** True when no reveal beat and no player gesture is in flight. */
  isAtNaturalBreak: () => boolean;
  /** Called exactly once, at a natural break, when the gate passes. */
  onFire: () => void;
  /** Injectable clock (tests); defaults to Date.now. */
  now?: () => number;
  /** Injectable scheduler (tests); defaults to window.setTimeout. */
  schedule?: (cb: () => void, ms: number) => unknown;
  /** Injectable canceller (tests); defaults to window.clearTimeout. */
  cancelScheduled?: (handle: unknown) => void;
}

export interface ScoutUpgradeTimerHandle {
  /** First completed render: record the ready timestamp and arm the soak. */
  markScoutReady: () => void;
  /** A natural break may have arrived: re-evaluate a deferred fire. */
  notifyNaturalBreak: () => void;
  /** Teardown / context loss / render error: never fire after this. */
  cancel: () => void;
}

export function createScoutUpgradeTimer(deps: ScoutUpgradeTimerDeps): ScoutUpgradeTimerHandle {
  const now = deps.now ?? (() => Date.now());
  const schedule = deps.schedule ?? ((cb: () => void, ms: number) => window.setTimeout(cb, ms));
  const cancelScheduled = deps.cancelScheduled ?? ((h: unknown) => window.clearTimeout(h as number));
  let readyAtMs: number | null = null;
  let handle: unknown;
  let deferred = false;
  let settled = false; // fired, hard-blocked, or cancelled — terminal

  /** The gate's non-time conditions: if one fails, no wait can cure it. */
  const hardBlocked = (): boolean =>
    deps.gate.trialArmed === false ||
    deps.gate.initialSource !== "unknown-memory" ||
    deps.gate.priorMapCrash === true ||
    deps.gate.storedRecordPresent === true;

  const evaluate = (): void => {
    if (settled || readyAtMs === null) return;
    if (hardBlocked()) {
      settled = true;
      return;
    }
    const gate: ScoutUpgradeGate = { ...deps.gate, scoutReadyAtMs: readyAtMs, nowMs: now() };
    if (!shouldFireScoutUpgrade(gate)) {
      // Soak not elapsed (e.g. the clock moved under the timer): re-arm
      // for the remainder instead of firing early or giving up.
      handle = schedule(evaluate, Math.max(0, readyAtMs + SCOUT_UPGRADE_SOAK_MS - gate.nowMs));
      return;
    }
    if (!deps.isAtNaturalBreak()) {
      deferred = true;
      return;
    }
    settled = true;
    deps.onFire();
  };

  return {
    markScoutReady: () => {
      if (settled || readyAtMs !== null) return;
      readyAtMs = now();
      handle = schedule(evaluate, SCOUT_UPGRADE_SOAK_MS);
    },
    notifyNaturalBreak: () => {
      if (!deferred) return;
      deferred = false;
      evaluate();
    },
    cancel: () => {
      settled = true;
      deferred = false;
      if (handle !== undefined) cancelScheduled(handle);
      handle = undefined;
    },
  };
}

/**
 * Issue #332: after an upgrade remount destroys the focused map wrapper,
 * focus may be restored to the NEW wrapper only when the player had not
 * deliberately moved it elsewhere: restore when focus was on the wrapper
 * itself, on `<body>` (where a removed element's focus lands), or nowhere
 * (null). Any other element keeps its focus — never steal it.
 */
export function shouldRestoreMapFocus(
  activeElement: unknown,
  wrapper: unknown,
  body: unknown,
): boolean {
  return activeElement === wrapper || activeElement === body || activeElement == null;
}
