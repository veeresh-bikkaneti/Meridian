/**
 * #332/#334: the Scout upgrade timer — the production path now routes
 * through `shouldFireScoutUpgrade`, defers a mid-reveal fire to the
 * next natural break, and restores map focus only when the player had
 * not moved it elsewhere. Driven with a fake clock + scheduler so the
 * soak, the deferral and the cancels are all observable in Node.
 */
import { describe, it } from "node:test";
import assert from "node:assert/strict";
import { SCOUT_UPGRADE_SOAK_MS } from "./capability.ts";
import {
  createScoutUpgradeTimer,
  shouldRestoreMapFocus,
  type ScoutUpgradeTimerHandle,
} from "./scout-upgrade-timer.ts";

/** A manual clock + scheduler: advance(ms) runs every callback due. */
function fakeTime() {
  let nowMs = 1_000_000;
  let seq = 0;
  const pending = new Map<number, { cb: () => void; due: number }>();
  return {
    now: () => nowMs,
    schedule: (cb: () => void, ms: number) => {
      const id = ++seq;
      pending.set(id, { cb, due: nowMs + ms });
      return id;
    },
    cancelScheduled: (h: unknown) => {
      pending.delete(h as number);
    },
    advance: (ms: number) => {
      const target = nowMs + ms;
      for (;;) {
        let next: [number, { cb: () => void; due: number }] | undefined;
        for (const entry of pending) if (!next || entry[1].due < next[1].due) next = entry;
        if (!next || next[1].due > target) break;
        pending.delete(next[0]);
        nowMs = next[1].due;
        next[1].cb();
      }
      nowMs = target;
    },
  };
}

function rig(opts: { atBreak?: boolean; gate?: object } = {}) {
  const time = fakeTime();
  let fires = 0;
  let atBreak = opts.atBreak ?? true;
  const timer: ScoutUpgradeTimerHandle = createScoutUpgradeTimer({
    gate: { initialSource: "unknown-memory", trialArmed: true, ...opts.gate },
    isAtNaturalBreak: () => atBreak,
    onFire: () => fires++,
    now: time.now,
    schedule: time.schedule,
    cancelScheduled: time.cancelScheduled,
  });
  return { time, timer, fires: () => fires, setBreak: (v: boolean) => (atBreak = v) };
}

describe("#334 gate: the timer fires through shouldFireScoutUpgrade", () => {
  it("fires once, exactly at the soak boundary, when at a break", () => {
    const r = rig();
    r.timer.markScoutReady();
    r.time.advance(SCOUT_UPGRADE_SOAK_MS - 1);
    assert.equal(r.fires(), 0);
    r.time.advance(1);
    assert.equal(r.fires(), 1);
    r.time.advance(60_000);
    assert.equal(r.fires(), 1, "fires at most once");
  });

  it("a disarmed trial never fires, however long Scout stays stable", () => {
    const r = rig({ gate: { trialArmed: false } });
    r.timer.markScoutReady();
    r.time.advance(60_000);
    assert.equal(r.fires(), 0);
  });

  it("a trial disarmed mid-soak never fires", () => {
    // Regression lock on the timer's live read: the gate object is passed
    // by reference, so a flip between markScoutReady and the fire must be
    // seen at evaluate time. (On base this already passes — the timer
    // live-reads; the frozen value was the production call site, pinned
    // by the lifecycle test. See docs/branch-status/fix-343-killswitch-recheck.md, D1.)
    const time = fakeTime();
    let fires = 0;
    const gate: { initialSource: "unknown-memory"; trialArmed: boolean } = {
      initialSource: "unknown-memory",
      trialArmed: true,
    };
    const timer = createScoutUpgradeTimer({
      gate,
      isAtNaturalBreak: () => true,
      onFire: () => fires++,
      now: time.now,
      schedule: time.schedule,
      cancelScheduled: time.cancelScheduled,
    });
    timer.markScoutReady();
    time.advance(SCOUT_UPGRADE_SOAK_MS - 1);
    gate.trialArmed = false;
    time.advance(1);
    assert.equal(fires, 0, "a mid-soak disarm must stop the fire");
    time.advance(60_000);
    assert.equal(fires, 0, "and it must never fire after");
  });

  it("a non-trial source never fires", () => {
    const r = rig({ gate: { initialSource: "probe" } });
    r.timer.markScoutReady();
    r.time.advance(60_000);
    assert.equal(r.fires(), 0);
  });

  it("no ready timestamp, no fire; a second markScoutReady does not restart the soak", () => {
    const r = rig();
    r.time.advance(60_000);
    assert.equal(r.fires(), 0);
    r.timer.markScoutReady();
    r.time.advance(SCOUT_UPGRADE_SOAK_MS - 1);
    r.timer.markScoutReady();
    r.time.advance(1);
    assert.equal(r.fires(), 1, "the first ready timestamp stands");
  });
});

describe("#332 phase guard: never mid-reveal, fire at the next break", () => {
  it("a fire requested mid-reveal is deferred and fires once at the next break", () => {
    const r = rig({ atBreak: false });
    r.timer.markScoutReady();
    r.time.advance(SCOUT_UPGRADE_SOAK_MS);
    assert.equal(r.fires(), 0, "soak elapsed mid-reveal: no fire");
    r.timer.notifyNaturalBreak();
    assert.equal(r.fires(), 0, "a notify while the reveal still runs does not fire");
    r.setBreak(true);
    r.timer.notifyNaturalBreak();
    assert.equal(r.fires(), 1, "fires at the first open break");
    r.timer.notifyNaturalBreak();
    assert.equal(r.fires(), 1, "and only once");
  });

  it("cancel kills an armed fire (teardown / context loss)", () => {
    const r = rig();
    r.timer.markScoutReady();
    r.timer.cancel();
    r.time.advance(60_000);
    assert.equal(r.fires(), 0);
  });

  it("cancel kills a deferred fire", () => {
    const r = rig({ atBreak: false });
    r.timer.markScoutReady();
    r.time.advance(SCOUT_UPGRADE_SOAK_MS);
    r.timer.cancel();
    r.setBreak(true);
    r.timer.notifyNaturalBreak();
    assert.equal(r.fires(), 0, "a cancelled deferral never fires at the break");
  });
});

describe("#332 focus: restore only when the player had not moved focus", () => {
  const wrapper = { name: "wrapper" };
  const body = { name: "body" };
  const other = { name: "button" };
  it("focus on the wrapper, on body, or nowhere → restore", () => {
    assert.equal(shouldRestoreMapFocus(wrapper, wrapper, body), true);
    assert.equal(shouldRestoreMapFocus(body, wrapper, body), true);
    assert.equal(shouldRestoreMapFocus(null, wrapper, body), true);
  });
  it("focus deliberately moved to another element → never steal it", () => {
    assert.equal(shouldRestoreMapFocus(other, wrapper, body), false);
  });
});
