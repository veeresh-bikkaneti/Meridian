/**
 * Replacement speed tricks — negative-weighted pins. What must
 * NEVER happen: a new puzzle player-visible while the module is
 * dark, a round whose question is missing or not first, a wrong
 * choice with no misconception mapping, a dialogue line naming a
 * number (it would contradict another round's board) or mocking
 * the Student, and an answer that does not recompute from the
 * trick rule. Plain Node test runner, relative imports only.
 */
import { it } from "node:test";
import assert from "node:assert/strict";
import { REPLACEMENT_TRICKS, type TrickKind } from "./replacement-tricks.ts";
import { MENTAL_MATH_RECORDS } from "./items.ts";
import mentalMathModule from "./index.ts";

const NUMBER_WORDS =
  /\b(zero|one|two|three|four|five|six|seven|eight|nine|ten|eleven|twelve|thirteen|fourteen|fifteen|sixteen|seventeen|eighteen|nineteen|twenty|hundred|thousand|first|second|third)\b/i;
const MOCKING = /\b(stupid|silly|dumb|wrong again|careless|hopeless)\b/i;

function ruleAnswer(kind: TrickKind, a: number, b: number): number {
  if (kind === "times-eleven") return a * 10 + a;
  if (kind === "halve-or-quarter") return b === 5 ? (a / 2) * 10 : (a / 2 / 2) * 100;
  if (kind === "square-ends-in-five") {
    const front = Math.floor(a / 10);
    return front * (front + 1) * 100 + 25;
  }
  throw new Error(`unknown kind ${kind satisfies never}`);
}

/**
 * The wrong answer each misconception actually produces, recomputed
 * from the slip itself — so a label swapped onto another wrong
 * choice goes red, not just a missing label.
 */
function misconceptionAnswer(kind: TrickKind, slug: string, a: number, b: number): number {
  if (kind === "times-eleven") {
    if (slug === "ten-only") return a * 10;
    const digits = String(a).split("").map(Number);
    if (slug === "middle-multiplied") {
      assert.equal(digits.length, 2, "middle-multiplied is a two-digit slip");
      return Number(`${digits[0]}${digits[0] * digits[1]}${digits[1]}`);
    }
    if (slug === "carry-dropped") {
      const sums = digits.slice(1).map((d, i) => (digits[i] + d) % 10);
      return Number([digits[0], ...sums, digits[digits.length - 1]].join(""));
    }
  }
  if (kind === "halve-or-quarter") {
    if (slug === "zeros-forgotten") return ruleAnswer(kind, a, b) / 10;
    if (slug === "shrink-skipped") return a * (b === 5 ? 10 : 100);
    if (slug === "halved-once") return (a / 2) * 100;
  }
  if (kind === "square-ends-in-five") {
    const front = Math.floor(a / 10);
    if (slug === "same-digit") return front * front * 100 + 25;
    if (slug === "tail-short") return front * (front + 1) * 10 + 5;
  }
  throw new Error(`unknown misconception ${kind}/${slug}`);
}

it("never player-visible while dark: module released false, records UNVERIFIED", () => {
  assert.equal(mentalMathModule.released, false);
  for (const trick of REPLACEMENT_TRICKS) {
    const record = MENTAL_MATH_RECORDS.find((r) => r.id === trick.id);
    assert.ok(record, trick.id);
    assert.equal(record.group, "10-18", trick.id);
    assert.equal(record.provenance, "UNVERIFIED", trick.id);
    assert.equal(record.standard, "UNVERIFIED", trick.id);
    assert.equal(trick.standards.code, "UNVERIFIED", trick.id);
    assert.ok(trick.educatorQueue.length > 0, trick.id);
  }
});

it("every round states the question in plain words before the gesture", () => {
  for (const trick of REPLACEMENT_TRICKS) {
    assert.equal(trick.rounds.length, 3, trick.id);
    for (const round of trick.rounds) {
      assert.ok(round.question.startsWith("What is"), `${trick.id}: ${round.question}`);
      assert.ok(round.question.endsWith("?"), `${trick.id}: ${round.question}`);
      assert.ok(round.gesture.length > 0, trick.id);
      assert.ok(!round.question.includes(round.correct), `${trick.id}: question leaks answer`);
    }
    assert.ok(trick.whyLine.length > 0, trick.id);
    assert.match(trick.gestureSpec.wrongDrop, /bounce/i, trick.id);
    assert.match(trick.gestureSpec.feedback, /amber/i, trick.id);
    assert.match(trick.gestureSpec.access, /keyboard/i, trick.id);
  }
});

it("every answer recomputes from the trick rule; wrongs map to misconceptions", () => {
  for (const trick of REPLACEMENT_TRICKS) {
    const slugs = new Set(trick.misconceptions.map((m) => m.slug));
    assert.ok(trick.misconceptions.length >= 2, trick.id);
    for (const round of trick.rounds) {
      const truth = ruleAnswer(trick.kind, round.operands.a, round.operands.b);
      assert.equal(round.correct, truth.toLocaleString("en-US"), `${trick.id}: ${round.question}`);
      const values = round.choices.map((c) => c.value);
      assert.equal(new Set(values).size, values.length, `${trick.id}: duplicate choice`);
      for (const choice of round.choices) {
        if (choice.value === round.correct) {
          assert.equal(choice.misconception, undefined, trick.id);
        } else {
          const slug = choice.misconception;
          assert.ok(slug && slugs.has(slug), `${trick.id}: wrong ${choice.value} unmapped`);
          assert.equal(
            choice.value,
            misconceptionAnswer(trick.kind, slug, round.operands.a, round.operands.b).toLocaleString(
              "en-US",
            ),
            `${trick.id}: wrong ${choice.value} does not fit ${slug}`,
          );
        }
      }
    }
    // Every misconception is reachable from at least one wrong choice.
    const used = new Set(
      trick.rounds.flatMap((r) => r.choices.map((c) => c.misconception).filter(Boolean)),
    );
    for (const slug of slugs) assert.ok(used.has(slug), `${trick.id}: ${slug} never fires`);
  }
});

it("dialogue never names a number and never mocks the Student", () => {
  for (const trick of REPLACEMENT_TRICKS) {
    for (const m of trick.misconceptions) {
      assert.ok(m.lines.length >= 3, `${trick.id}/${m.slug}: full beat`);
      assert.equal(m.stubLines.length, 1, `${trick.id}/${m.slug}: stub`);
      const teachers = m.lines.filter(([who]) => who === "Teacher");
      assert.equal(teachers.length, 1, `${trick.id}/${m.slug}: one guiding question`);
      assert.ok(teachers[0][1].endsWith("?"), `${trick.id}/${m.slug}: teacher asks`);
      for (const [who, line] of [...m.lines, ...m.stubLines]) {
        assert.ok(who === "Teacher" || who === "Student", `${trick.id}/${m.slug}`);
        assert.ok(!/\d/.test(line), `${trick.id}/${m.slug}: digits in "${line}"`);
        assert.ok(!NUMBER_WORDS.test(line), `${trick.id}/${m.slug}: number word in "${line}"`);
        assert.ok(!MOCKING.test(line), `${trick.id}/${m.slug}: mocking in "${line}"`);
      }
      assert.ok(m.clip.endsWith(".mp3") && m.stubClip.endsWith("-stub.mp3"), m.slug);
    }
  }
});

it("records carry rounds 1-2 choice for choice (no drift)", () => {
  for (const trick of REPLACEMENT_TRICKS) {
    const record = MENTAL_MATH_RECORDS.find((r) => r.id === trick.id);
    assert.ok(record, trick.id);
    assert.deepEqual(record.answer.choices, trick.rounds[0].choices.map((c) => c.value));
    assert.equal(record.answer.correct, trick.rounds[0].correct);
    assert.ok(record.answer.prompt.startsWith(trick.rounds[0].question), trick.id);
    assert.ok(record.answer.followUp, trick.id);
    assert.deepEqual(
      record.answer.followUp.choices,
      trick.rounds[1].choices.map((c) => c.value),
    );
    assert.equal(record.answer.followUp.correct, trick.rounds[1].correct);
    assert.ok(record.answer.followUp.prompt.startsWith(trick.rounds[1].question), trick.id);
  }
});
