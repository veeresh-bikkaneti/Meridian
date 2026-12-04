import assert from "node:assert/strict";
import test from "node:test";

import {
  initialDetectiveState,
  transition,
  type DetectiveEffect,
  type DetectiveEvent,
  type DetectiveState,
} from "./detective-state.ts";

/* #373 — a guess confirmed while a selection read (name + ack) is
 * still playing. Owner ruling, 2026-12-04: Option B — INTERRUPT,
 * not queue. The current read stops at once (stopSpeech) and the
 * new guess's name + ack speak in the same step, before the
 * interrupted read could have ended. "You beat me to it!" is not
 * used on this path — that line belongs to the clue-chain
 * interrupt. The clue on screen is untouched: clueIndex stands,
 * and a clue unlocked in the same window (pendingClue, the
 * deferred-guess marker, pendingClueQueue) is preserved, so its
 * unlock still bridges once the interrupting read drains. Rapid
 * repeats: each new guess interrupts the previous reaction —
 * latest wins, nothing is queued. A case ending stored in the
 * window still wins at the drain, and a guess confirmed after
 * that ending is counted but never spoken.
 *
 * Plant: in guessConfirmed, restore the old FIFO branch (append
 * to a pending queue and emit nothing). Every test in this file
 * then fails — the reaction no longer stops the current read or
 * speaks in the confirm step. The pre-ruling queue file
 * (detective-selection-read-queue.test.ts) pinned that old
 * behaviour; this file supersedes it.
 */

const rng = () => 0;
const A = "geonames:1796236"; // Shanghai
const B = "geonames:1816670"; // Beijing
const C = "geonames:1880252"; // Singapore

function fold(events: DetectiveEvent[], start = initialDetectiveState()) {
  let state = start;
  const steps: Array<{ state: DetectiveState; effects: DetectiveEffect[]; phase: string }> = [];
  for (const e of events) {
    const out = transition(state, e, rng);
    state = out.state;
    steps.push({ state, effects: out.effects, phase: out.view.phase });
  }
  return steps;
}

function speakIds(effects: DetectiveEffect[]): string[] {
  return effects
    .filter((e) => e.type === "speak")
    .map((e) => {
      const ref = (e as Extract<DetectiveEffect, { type: "speak" }>).ref;
      switch (ref.kind) {
        case "clue":
          return `clue:${ref.clueIndex}`;
        case "fixed":
          return `fixed:${ref.id}`;
        case "name":
          return `name:${ref.placeId}`;
        case "answer":
          return "answer";
        case "debrief":
          return "debrief";
      }
    });
}

function presented(effects: DetectiveEffect[]): number[] {
  return effects
    .filter((e) => e.type === "presentClue")
    .map((e) => (e as Extract<DetectiveEffect, { type: "presentClue" }>).clueIndex);
}

function hasStop(effects: DetectiveEffect[]): boolean {
  return effects.some((e) => e.type === "stopSpeech");
}

function hasBeatMe(effects: DetectiveEffect[]): boolean {
  return effects.some(
    (e) =>
      (e.type === "speak" && e.ref.kind === "fixed" && e.ref.id === "beat-me") ||
      (e.type === "caption" && e.text === "You beat me to it!"),
  );
}

/** Drive one normal clue from unlock to SEARCH_IDLE. */
function normalClue(n: number): DetectiveEvent[] {
  return [
    { type: "clueUnlocked", clueIndex: n },
    { type: "speechEnded" },
    { type: "beatElapsed" },
    { type: "speechEnded" },
  ];
}

/** Finish one normal clue ladder that is already in READING (watson-read). */
const FINISH_READING: DetectiveEvent[] = [
  { type: "speechEnded" }, // read → thinking beat
  { type: "beatElapsed" }, // → ack + decode
  { type: "speechEnded" }, // ack drained
];

test("guess confirmed during SELECTION_READ interrupts: the reaction speaks in the confirm step, the clue on screen and its unlock stand", () => {
  const steps = fold([
    ...normalClue(1),
    { type: "guessConfirmed", placeId: A },
    { type: "clueUnlocked", clueIndex: 2 },
    { type: "guessConfirmed", placeId: B },
    { type: "clueUnlocked", clueIndex: 3 },
  ]);
  const first = steps[4]!;
  assert.equal(first.phase, "SELECTION_READ");
  assert.equal(first.state.guessesConfirmed, 1);
  assert.deepEqual(speakIds(first.effects), [`name:${A}`, "fixed:ack-2"]);

  const stored = steps[5]!;
  assert.equal(stored.state.pendingClue, 2, "A's clue is stored, not started");
  assert.deepEqual(stored.state.pendingClueQueue, []);
  assert.equal(stored.phase, "SELECTION_READ");

  // The interrupt: B's reaction is emitted by the confirm itself —
  // no speechEnded for A's read has arrived yet, so the reaction
  // starts before A's clip ends. A's read is stopped, not finished.
  const second = steps[6]!;
  assert.equal(second.phase, "SELECTION_READ");
  assert.equal(second.state.guessesConfirmed, 2, "the second guess is counted");
  assert.equal(hasStop(second.effects), true, "the current read is stopped at once");
  assert.deepEqual(
    speakIds(second.effects),
    [`name:${B}`, "fixed:ack-3"],
    "B's name + ack speak now, not at A's drain",
  );
  assert.equal(hasBeatMe(second.effects), false, "beat-me is the clue-chain line, not this one");
  // The interrupted clue stays on screen: clue 1 still stands, no
  // clue is presented or removed by the interrupt.
  assert.equal(second.state.clueIndex, 1, "the clue on screen is untouched");
  assert.deepEqual(presented(second.effects), []);
  // The unlock A earned is not lost or overwritten by the interrupt.
  assert.equal(second.state.pendingClue, 2, "A's pending clue survives the interrupt");
  assert.equal(second.state.pendingGuessConfirm, null, "the pick-read marker is not reused");

  const both = steps[7]!;
  assert.equal(both.state.pendingClue, 2, "B's clue must not erase A's");
  assert.deepEqual(both.state.pendingClueQueue, [3]);

  // B's read drains → the ordinary bridge runs off the preserved
  // pending clue, exactly as if no interrupt had happened.
  const bridge = transition(both.state, { type: "speechEnded" }, rng);
  assert.equal(bridge.view.phase, "NOTE_MARK", "the ordinary bridge runs after B's read");
  const ask = transition(bridge.state, { type: "beatElapsed" }, rng);
  assert.equal(ask.view.phase, "ASK_NEXT");
  assert.deepEqual(speakIds(ask.effects), ["fixed:ask-next"]);
  const clue2 = transition(ask.state, { type: "speechEnded" }, rng);
  assert.equal(clue2.view.phase, "READING");
  assert.deepEqual(presented(clue2.effects), [2]);
  assert.deepEqual(speakIds(clue2.effects), ["clue:2"]);

  const after2 = fold(FINISH_READING, clue2.state);
  const clue3Start = after2[2]!;
  assert.equal(clue3Start.phase, "READING");
  assert.deepEqual(presented(clue3Start.effects), [3]);
  assert.deepEqual(speakIds(clue3Start.effects), ["clue:3"]);

  const presents = [
    ...steps.flatMap((s) => presented(s.effects)),
    ...presented(clue2.effects),
    ...after2.flatMap((s) => presented(s.effects)),
  ];
  assert.deepEqual(
    presents.filter((n) => n === 2 || n === 3),
    [2, 3],
    "both clues are presented, in order",
  );
  const clues = [
    ...speakIds(clue2.effects),
    ...after2.flatMap((s) => speakIds(s.effects)),
  ].filter((id) => id.startsWith("clue:"));
  assert.deepEqual(clues, ["clue:2", "clue:3"]);
});

test("rapid guesses during one selection read: each interrupts the last, latest wins, nothing is queued", () => {
  const steps = fold([
    ...normalClue(1),
    { type: "guessConfirmed", placeId: A },
    { type: "guessConfirmed", placeId: B },
    { type: "guessConfirmed", placeId: C },
  ]);
  const bStep = steps[5]!;
  assert.equal(hasStop(bStep.effects), true, "B stops A's read");
  assert.deepEqual(speakIds(bStep.effects), [`name:${B}`, "fixed:ack-3"]);

  const cStep = steps[6]!;
  assert.equal(cStep.state.guessesConfirmed, 3);
  assert.equal(hasStop(cStep.effects), true, "C stops B's reaction");
  assert.deepEqual(speakIds(cStep.effects), [`name:${C}`, "fixed:ack-4"]);

  // C's read drains: the case goes back to searching. B's reaction
  // is never spoken late — there is no queue left to drain.
  const drained = transition(cStep.state, { type: "speechEnded" }, rng);
  assert.equal(drained.view.phase, "SEARCH_IDLE");
  assert.deepEqual(speakIds(drained.effects), []);
  const later = transition(drained.state, { type: "speechEnded" }, rng);
  assert.ok(!speakIds(later.effects).includes(`name:${B}`), "no piled-up reaction fires later");
});

test("interrupt over a deferred pick-read pair: the marker and its clue survive, and the bridge still runs", () => {
  const steps = fold([
    ...normalClue(1),
    { type: "selectionNamed", placeId: A }, // pick read fires (name + ack)
    { type: "guessConfirmed", placeId: A }, // guess read armed behind the pick read
    { type: "clueUnlocked", clueIndex: 2 }, // the guess's clue lands mid-reads → the pair
    { type: "guessConfirmed", placeId: B }, // a new guess lands in that same window
  ]);
  const armed = steps[6]!;
  assert.equal(armed.state.pendingGuessConfirm, 2, "the pair is armed before the interrupt");
  assert.equal(armed.state.pendingClue, 2);

  const cut = steps[7]!;
  assert.equal(cut.phase, "SELECTION_READ");
  assert.equal(cut.state.guessesConfirmed, 2);
  assert.equal(hasStop(cut.effects), true, "the standing reads are stopped at once");
  assert.deepEqual(speakIds(cut.effects), [`name:${B}`, "fixed:ack-3"], "B's reaction speaks now");
  assert.equal(hasBeatMe(cut.effects), false);
  assert.equal(cut.state.pendingClue, 2, "the deferred clue is not lost");
  assert.equal(cut.state.pendingGuessConfirm, 2, "the marker is not overwritten");

  // B's read drains → the pair's bridge runs as shipped.
  const bridge = transition(cut.state, { type: "speechEnded" }, rng);
  assert.equal(bridge.view.phase, "NOTE_MARK", "the drain runs the bridge");
  const ask = transition(bridge.state, { type: "beatElapsed" }, rng);
  assert.equal(ask.view.phase, "ASK_NEXT");
  assert.deepEqual(speakIds(ask.effects), ["fixed:ask-next"]);
  const clue2 = transition(ask.state, { type: "speechEnded" }, rng);
  assert.equal(clue2.view.phase, "READING");
  assert.deepEqual(speakIds(clue2.effects), ["clue:2"]);
  assert.equal(clue2.state.pendingGuessConfirm, null, "the clue start clears the marker");
});

test("a case ending in the window still wins: the interrupting reaction speaks once, at confirm time, and never after the close", () => {
  const base = fold([
    ...normalClue(1),
    { type: "guessConfirmed", placeId: A },
    { type: "clueUnlocked", clueIndex: 2 },
    { type: "guessConfirmed", placeId: B },
  ]);
  const open = base[6]!;
  assert.equal(open.state.guessesConfirmed, 2);
  assert.deepEqual(
    speakIds(open.effects),
    [`name:${B}`, "fixed:ack-3"],
    "B already spoke — at its confirm, before the ending arrived",
  );

  const solved = transition(open.state, { type: "caseSolved", answerPlaceId: A }, rng);
  assert.equal(solved.view.phase, "SELECTION_READ");
  assert.equal(solved.state.pendingEnd, "solved");
  assert.deepEqual(speakIds(solved.effects), [], "the ending waits for the read to drain");

  // A guess confirmed after the ending was stored is counted but
  // never spoken — no guess speech after the case has closed.
  const late = transition(solved.state, { type: "guessConfirmed", placeId: C }, rng);
  assert.equal(late.state.guessesConfirmed, 3, "the late guess is still counted");
  assert.deepEqual(speakIds(late.effects), [], "but it is not spoken");
  assert.equal(hasStop(late.effects), false, "and it does not cut the standing read");

  const celebrate = transition(late.state, { type: "speechEnded" }, rng);
  assert.equal(celebrate.view.phase, "CELEBRATE");
  assert.equal(celebrate.state.pendingClueQueue.length, 0);
  assert.ok(!speakIds(celebrate.effects).some((id) => id.startsWith("name:")));
  const later = transition(celebrate.state, { type: "speechEnded" }, rng);
  assert.ok(!speakIds(later.effects).includes(`name:${B}`), "B is not spoken a second time");

  const failed = transition(open.state, { type: "caseFailed" }, rng);
  assert.equal(failed.state.pendingEnd, "failed");
  const failRead = transition(failed.state, { type: "speechEnded" }, rng);
  assert.equal(failRead.view.phase, "FAIL_READ");
  assert.deepEqual(speakIds(failRead.effects), ["answer"]);
  const pout = transition(failRead.state, { type: "speechEnded" }, rng);
  assert.equal(pout.view.phase, "POUT");
  assert.ok(!speakIds(pout.effects).includes(`name:${B}`), "B is not spoken a second time");
});
