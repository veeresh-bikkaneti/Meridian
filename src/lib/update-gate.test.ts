import { describe, it } from "node:test";
import assert from "node:assert/strict";
import {
  claimUpdateBlock,
  isUpdateBlocked,
  subscribeUpdateBlock,
} from "./update-gate.ts";

/**
 * Claim-based update block: while any owner holds a claim, a PWA update
 * must not reload the page. Listeners hear blocked<->unblocked flips
 * only — never repeat claims or partial releases.
 */

describe("update-gate — claims", () => {
  it("is unblocked with no claims, blocked while a claim is held", () => {
    assert.equal(isUpdateBlocked(), false);
    const release = claimUpdateBlock("owner-a");
    assert.equal(isUpdateBlocked(), true);
    release();
    assert.equal(isUpdateBlocked(), false);
  });

  it("stays blocked until every owner's claim is released", () => {
    const releaseA = claimUpdateBlock("owner-a");
    const releaseB = claimUpdateBlock("owner-b");
    releaseA();
    assert.equal(isUpdateBlocked(), true);
    releaseB();
    assert.equal(isUpdateBlocked(), false);
  });

  it("two claims by the same owner need two releases", () => {
    const release1 = claimUpdateBlock("owner-a");
    const release2 = claimUpdateBlock("owner-a");
    release1();
    assert.equal(isUpdateBlocked(), true);
    release2();
    assert.equal(isUpdateBlocked(), false);
  });

  it("release is idempotent — a second call changes nothing", () => {
    const transitions: boolean[] = [];
    const unsubscribe = subscribeUpdateBlock(() =>
      transitions.push(isUpdateBlocked()),
    );
    const release = claimUpdateBlock("owner-a");
    release();
    release();
    release();
    assert.equal(isUpdateBlocked(), false);
    assert.deepEqual(transitions, [true, false]);
    unsubscribe();
  });
});

describe("update-gate — transition notifications", () => {
  it("fires only on blocked<->unblocked flips, not on extra claims or partial releases", () => {
    const transitions: boolean[] = [];
    const unsubscribe = subscribeUpdateBlock(() =>
      transitions.push(isUpdateBlocked()),
    );
    const releaseA = claimUpdateBlock("owner-a");
    const releaseB = claimUpdateBlock("owner-b");
    releaseA();
    assert.deepEqual(transitions, [true]);
    releaseB();
    assert.deepEqual(transitions, [true, false]);
    unsubscribe();
  });

  it("an unsubscribed listener hears nothing further", () => {
    let calls = 0;
    const unsubscribe = subscribeUpdateBlock(() => {
      calls++;
    });
    const release1 = claimUpdateBlock("owner-a");
    release1();
    assert.equal(calls, 2);
    unsubscribe();
    const release2 = claimUpdateBlock("owner-a");
    release2();
    assert.equal(calls, 2);
  });

  it("every subscriber hears the flip", () => {
    let callsA = 0;
    let callsB = 0;
    const unsubA = subscribeUpdateBlock(() => {
      callsA++;
    });
    const unsubB = subscribeUpdateBlock(() => {
      callsB++;
    });
    const release = claimUpdateBlock("owner-a");
    release();
    assert.equal(callsA, 2);
    assert.equal(callsB, 2);
    unsubA();
    unsubB();
  });
});
