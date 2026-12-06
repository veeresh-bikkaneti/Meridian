/**
 * #343: the post-load arming helper — the soak arms at the first idle
 * whether or not the upgrade callback has arrived yet, a callback that
 * appears after load arms it, and a callback that disappears while armed
 * cancels it. Driven with a fake timer handle so every transition is
 * observable in Node.
 */
import { describe, it } from "node:test";
import assert from "node:assert/strict";
import { createScoutUpgradeArming } from "./scout-upgrade-arming.ts";

function rig() {
  let ready = 0;
  let cancelled = 0;
  const arming = createScoutUpgradeArming({
    markScoutReady: () => ready++,
    notifyNaturalBreak: () => {},
    cancel: () => cancelled++,
  });
  return { arming, ready: () => ready, cancelled: () => cancelled };
}

describe("#343 async arming: the soak arms when the callback appears", () => {
  it("callback present at the first idle arms exactly once", () => {
    const r = rig();
    r.arming.noteIdle(true);
    assert.equal(r.ready(), 1);
    r.arming.noteIdle(true);
    assert.equal(r.ready(), 1, "the soak arms at most once per mount");
  });

  it("callback appearing after the first idle arms the soak", () => {
    const r = rig();
    r.arming.noteIdle(false);
    assert.equal(r.ready(), 0);
    r.arming.noteCallback(true);
    assert.equal(r.ready(), 1);
  });

  it("callback absent at idle and never appearing never arms", () => {
    const r = rig();
    r.arming.noteIdle(false);
    assert.equal(r.ready(), 0);
    assert.equal(r.cancelled(), 0);
  });

  it("callback flickering before the first idle neither arms nor cancels", () => {
    const r = rig();
    r.arming.noteCallback(true);
    assert.equal(r.ready(), 0, "not idle yet: nothing to arm");
    r.arming.noteCallback(false);
    assert.equal(r.cancelled(), 0, "never armed: nothing to cancel");
    r.arming.noteCallback(true);
    r.arming.noteIdle(true);
    assert.equal(r.ready(), 1, "a later appearance can still arm");
  });
});

describe("#343 async arming: a disappearing callback cancels the soak", () => {
  it("callback disappearing while armed cancels and never re-arms", () => {
    const r = rig();
    r.arming.noteIdle(true);
    assert.equal(r.ready(), 1);
    r.arming.noteCallback(false);
    assert.equal(r.cancelled(), 1);
    r.arming.noteCallback(false);
    assert.equal(r.cancelled(), 1, "a second disappearance must not cancel again");
    r.arming.noteCallback(true);
    assert.equal(r.ready(), 1, "a cancelled soak must not re-arm");
    assert.equal(r.cancelled(), 1);
    r.arming.noteIdle(true);
    assert.equal(r.ready(), 1);
  });
});
