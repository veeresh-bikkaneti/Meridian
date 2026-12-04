import assert from "node:assert/strict";
import test from "node:test";

import {
  initialDetectiveState,
  transition,
  type DetectiveEffect,
  type DetectiveEvent,
  type DetectiveState,
} from "./detective-state.ts";

/* #373 — a guess confirmed while the previous guess's SELECTION_READ
 * (name + ack) is still playing is counted and spoken. The reaction
 * waits until that read drains (no stopSpeech, no "You beat me to
 * it!"). A clue unlocked for each guess is kept, in order, and read
 * one at a time. A case ending at the drain still wins: the queued
 * reaction is not spoken after the case closes.
 *
 * Plant: in guessConfirmed, delete the SELECTION_READ branch so that
 * phase falls through to `return noOp(state)`. This file then fails.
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

test("guess confirmed during SELECTION_READ is queued, then both reactions and both clues are spoken in order", () => {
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

  const second = steps[6]!;
  assert.equal(second.phase, "SELECTION_READ");
  assert.equal(second.state.guessesConfirmed, 2, "the second guess is counted");
  assert.equal(second.state.pendingGuessConfirm, null, "the pick-read marker is not reused");
  assert.deepEqual(
    second.state.pendingGuessReads.map((g) => g.placeId),
    [B],
  );
  assert.equal(hasStop(second.effects), false, "the current read is not stopped");
  assert.equal(hasBeatMe(second.effects), false, "beat-me is the clue-chain line, not this one");
  assert.deepEqual(speakIds(second.effects), [], "B waits until A's read drains");

  const both = steps[7]!;
  assert.equal(both.state.pendingClue, 2, "B's clue must not erase A's");
  assert.deepEqual(both.state.pendingClueQueue, [3]);

  const bRead = transition(both.state, { type: "speechEnded" }, rng);
  assert.equal(bRead.view.phase, "SELECTION_READ");
  assert.deepEqual(speakIds(bRead.effects), [`name:${B}`, "fixed:ack-3"]);
  assert.equal(hasStop(bRead.effects), false);
  assert.equal(hasBeatMe(bRead.effects), false);
  assert.equal(bRead.state.pendingClue, 2);
  assert.deepEqual(bRead.state.pendingClueQueue, [3]);

  const bridge = transition(bRead.state, { type: "speechEnded" }, rng);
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

test("several guesses confirmed during one selection read are all spoken, FIFO", () => {
  const steps = fold([
    ...normalClue(1),
    { type: "guessConfirmed", placeId: A },
    { type: "guessConfirmed", placeId: B },
    { type: "guessConfirmed", placeId: C },
  ]);
  const queued = steps[6]!;
  assert.equal(queued.state.guessesConfirmed, 3);
  assert.deepEqual(
    queued.state.pendingGuessReads.map((g) => g.placeId),
    [B, C],
  );
  const b = transition(queued.state, { type: "speechEnded" }, rng);
  assert.deepEqual(speakIds(b.effects), [`name:${B}`, "fixed:ack-3"]);
  const c = transition(b.state, { type: "speechEnded" }, rng);
  assert.deepEqual(speakIds(c.effects), [`name:${C}`, "fixed:ack-4"]);
  assert.deepEqual(c.state.pendingGuessReads, []);
});

test("a case ending during a selection read wins at the drain — no queued guess speech", () => {
  const base = fold([
    ...normalClue(1),
    { type: "guessConfirmed", placeId: A },
    { type: "clueUnlocked", clueIndex: 2 },
    { type: "guessConfirmed", placeId: B },
  ]);
  const open = base[6]!.state;
  assert.equal(open.guessesConfirmed, 2);
  assert.equal(open.pendingGuessReads.length, 1);

  const solved = transition(open, { type: "caseSolved", answerPlaceId: A }, rng);
  assert.equal(solved.view.phase, "SELECTION_READ");
  assert.equal(solved.state.pendingEnd, "solved");
  assert.deepEqual(speakIds(solved.effects), [], "the ending waits for the read to drain");
  const celebrate = transition(solved.state, { type: "speechEnded" }, rng);
  assert.equal(celebrate.view.phase, "CELEBRATE");
  assert.equal(celebrate.state.pendingGuessReads.length, 0);
  assert.equal(celebrate.state.pendingClueQueue.length, 0);
  assert.ok(!speakIds(celebrate.effects).some((id) => id.startsWith("name:")));
  const later = transition(celebrate.state, { type: "speechEnded" }, rng);
  assert.ok(!speakIds(later.effects).includes(`name:${B}`));

  const failed = transition(open, { type: "caseFailed" }, rng);
  assert.equal(failed.state.pendingEnd, "failed");
  const failRead = transition(failed.state, { type: "speechEnded" }, rng);
  assert.equal(failRead.view.phase, "FAIL_READ");
  assert.deepEqual(speakIds(failRead.effects), ["answer"]);
  assert.equal(failRead.state.pendingGuessReads.length, 0);
  const pout = transition(failRead.state, { type: "speechEnded" }, rng);
  assert.equal(pout.view.phase, "POUT");
  assert.ok(!speakIds(pout.effects).includes(`name:${B}`));
});
