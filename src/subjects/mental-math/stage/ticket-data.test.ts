/**
 * Ticket to Twelve data — the box math recomputes from the factors,
 * the carry is derived (never typed), and the wrong choices are the
 * named misconceptions the dialogue clips answer. Plain Node test
 * runner, relative imports only, same style as records.test.ts.
 */
import { it } from "node:test";
import assert from "node:assert/strict";
import {
  TICKET_PROBLEMS,
  leftChoices,
  rightChoices,
  ticketMath,
  ticketWrongOutcome,
} from "./ticket-data.ts";

it("the three tickets are the approved rows, in order", () => {
  assert.deepEqual(TICKET_PROBLEMS, [
    { a: 11, b: 11 },
    { a: 12, b: 13 },
    { a: 13, b: 14 },
  ]);
});

it("box math derives extras, boxes and answer from the factors", () => {
  assert.deepEqual(ticketMath({ a: 11, b: 11 }), {
    extraA: 1, extraB: 1, rightProduct: 1, carry: 0, right: 1, left: 12, answer: 121,
  });
  assert.deepEqual(ticketMath({ a: 12, b: 13 }), {
    extraA: 2, extraB: 3, rightProduct: 6, carry: 0, right: 6, left: 15, answer: 156,
  });
});

it("the carry ticket: 3 x 4 overflows the one-digit box and rides up", () => {
  const m = ticketMath({ a: 13, b: 14 });
  assert.equal(m.rightProduct, 12);
  assert.equal(m.carry, 1);
  assert.equal(m.right, 2);
  // Left box is cross-add PLUS the carry: 13 + 4 + 1, never 13 + 4.
  assert.equal(m.left, 18);
  assert.equal(m.answer, 182);
  assert.equal(m.answer, 13 * 14);
});

it("every ticket's answer is the real product (nothing hand-typed)", () => {
  for (const p of TICKET_PROBLEMS) {
    assert.equal(ticketMath(p).answer, p.a * p.b);
  }
});

it("right choices carry the added-extras misconception, never a duplicate", () => {
  // 12x13: adding the extras (2+3=5) is the slip the dialogue answers.
  assert.deepEqual(rightChoices({ a: 12, b: 13 }), [5, 6, 16]);
  // 11x11: added extras equal the product, so a near-miss stands in.
  const choices = rightChoices({ a: 11, b: 11 });
  assert.equal(new Set(choices).size, choices.length);
  assert.ok(choices.includes(1));
});

it("left choices carry the own-extra misconception, carry included", () => {
  // 12x13: own extra (12+2=14) is the slip; cross-add (12+3=15) is right.
  assert.deepEqual(leftChoices({ a: 12, b: 13 }), [14, 15, 25]);
  // 13x14: own extra plus carry (13+3+1=17) vs cross-add plus carry (18).
  assert.deepEqual(leftChoices({ a: 13, b: 14 }), [17, 18, 28]);
  const choices = leftChoices({ a: 11, b: 11 });
  assert.equal(new Set(choices).size, choices.length);
  assert.ok(choices.includes(12));
});

it("wrong counting is per ticket: first = dialogue, second distinct = reveal", () => {
  const seen = new Set<string>();
  assert.equal(ticketWrongOutcome(seen, "right-choice-5"), "first");
  // Repeating the same wrong never reveals.
  assert.equal(ticketWrongOutcome(seen, "right-choice-5"), "repeat");
  assert.equal(ticketWrongOutcome(seen, "left-choice-14"), "reveal");
});

it("a fresh ticket starts the count over (no stale reveal)", () => {
  const ticket1 = new Set<string>();
  assert.equal(ticketWrongOutcome(ticket1, "right-choice-3"), "first");
  // Next ticket dealt: the stage clears the set, so its first
  // wrong is a dialogue beat again, not the reveal.
  const ticket2 = new Set<string>();
  assert.equal(ticketWrongOutcome(ticket2, "right-choice-5"), "first");
  assert.equal(ticketWrongOutcome(ticket2, "left-choice-14"), "reveal");
});
