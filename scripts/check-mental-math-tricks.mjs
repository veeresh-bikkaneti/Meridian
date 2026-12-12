/**
 * Replacement-trick checker — recomputes every round's answer from
 * the trick rule itself, never from a copied constant, and pins
 * the records to the round data.
 *
 * Run: node --experimental-strip-types scripts/check-mental-math-tricks.mjs
 * (wired into prebuild and prebuild:pages beside validate.ts).
 * Committed verify output: src/subjects/mental-math/replacement-tricks.verify.txt
 */
import { existsSync, readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { REPLACEMENT_TRICKS } from "../src/subjects/mental-math/replacement-tricks.ts";
import { MENTAL_MATH_RECORDS } from "../src/subjects/mental-math/items.ts";

const REPO = join(dirname(fileURLToPath(import.meta.url)), "..");
const failures = [];
const lines = [];
const check = (ok, label) => {
  lines.push(`${ok ? "PASS" : "FAIL"} ${label}`);
  if (!ok) failures.push(label);
};

/** The trick rules, as arithmetic — the truth each round answers to. */
function ruleAnswer(kind, { a, b }) {
  if (kind === "times-eleven") {
    // Split-and-add: a x 11 = a x 10 + a; neighbour sums carry.
    if (b !== 11) throw new Error(`times-eleven round has b=${b}`);
    return a * 10 + a;
  }
  if (kind === "halve-or-quarter") {
    // x5 = halve then x10; x25 = quarter (halve twice) then x100.
    if (b === 5) return (a / 2) * 10;
    if (b === 25) return (a / 2 / 2) * 100;
    throw new Error(`halve-or-quarter round has b=${b}`);
  }
  if (kind === "square-ends-in-five") {
    // Front part times its next-door neighbour, tail 25 behind it.
    if (a !== b || a % 10 !== 5) throw new Error(`square round has a=${a} b=${b}`);
    const front = Math.floor(a / 10);
    return front * (front + 1) * 100 + 25;
  }
  throw new Error(`unknown kind ${kind}`);
}

/**
 * The wrong answer each misconception actually produces, recomputed
 * from the slip itself — a label swapped onto another wrong choice
 * fails here, not just a missing label.
 */
function misconceptionAnswer(kind, slug, { a, b }) {
  if (kind === "times-eleven") {
    if (slug === "ten-only") return a * 10;
    const digits = String(a).split("").map(Number);
    if (slug === "middle-multiplied") {
      if (digits.length !== 2) throw new Error("middle-multiplied is a two-digit slip");
      return Number(`${digits[0]}${digits[0] * digits[1]}${digits[1]}`);
    }
    if (slug === "carry-dropped") {
      const sums = digits.slice(1).map((d, i) => (digits[i] + d) % 10);
      return Number([digits[0], ...sums, digits[digits.length - 1]].join(""));
    }
  }
  if (kind === "halve-or-quarter") {
    if (slug === "zeros-forgotten") return ruleAnswer(kind, { a, b }) / 10;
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

const shown = (n) => n.toLocaleString("en-US");
const NUMBER_WORDS =
  /\b(zero|one|two|three|four|five|six|seven|eight|nine|ten|eleven|twelve|thirteen|fourteen|fifteen|sixteen|seventeen|eighteen|nineteen|twenty|hundred|thousand|first|second|third)\b/i;

const manifest = JSON.parse(
  readFileSync(join(REPO, "public/audio/mental-math/manifest.json"), "utf8"),
);

for (const trick of REPLACEMENT_TRICKS) {
  const record = MENTAL_MATH_RECORDS.find((r) => r.id === trick.id);
  check(Boolean(record), `${trick.id}: record exists`);
  check(record?.group === "10-18", `${trick.id}: band 10-18`);
  check(record?.provenance === "UNVERIFIED", `${trick.id}: provenance UNVERIFIED (dark)`);
  const slugs = new Set(trick.misconceptions.map((m) => m.slug));
  trick.rounds.forEach((round, i) => {
    const truth = ruleAnswer(trick.kind, round.operands);
    const label = `${trick.id} round ${i + 1} (${round.operands.a} x ${round.operands.b})`;
    check(round.correct === shown(truth), `${label}: correct ${round.correct} = rule ${shown(truth)}`);
    check(
      round.question.startsWith("What is"),
      `${label}: question in plain words first`,
    );
    for (const choice of round.choices) {
      if (choice.value === round.correct) {
        check(!choice.misconception, `${label}: correct choice carries no misconception`);
      } else {
        check(
          Boolean(
            choice.misconception &&
              slugs.has(choice.misconception) &&
              choice.value ===
                shown(misconceptionAnswer(trick.kind, choice.misconception, round.operands)),
          ),
          `${label}: wrong choice ${choice.value} fits misconception ${choice.misconception}`,
        );
        check(choice.value !== shown(truth), `${label}: wrong choice ${choice.value} is not the rule answer`);
      }
    }
  });
  // Records carry rounds 1-2 as anchor + follow-up, choice for choice.
  if (record) {
    const [r1, r2] = trick.rounds;
    check(record.answer.correct === r1.correct, `${trick.id}: record anchor = round 1`);
    check(
      JSON.stringify(record.answer.choices) ===
        JSON.stringify(r1.choices.map((c) => c.value)),
      `${trick.id}: record anchor choices = round 1 choices`,
    );
    check(record.answer.followUp?.correct === r2.correct, `${trick.id}: record follow-up = round 2`);
    check(
      JSON.stringify(record.answer.followUp?.choices) ===
        JSON.stringify(r2.choices.map((c) => c.value)),
      `${trick.id}: record follow-up choices = round 2 choices`,
    );
  }
  for (const m of trick.misconceptions) {
    for (const [who, line] of [...m.lines, ...m.stubLines]) {
      check(
        (who === "Teacher" || who === "Student") && !/\d/.test(line) && !NUMBER_WORDS.test(line),
        `${trick.id}/${m.slug}: dialogue line number-free (${who})`,
      );
    }
    for (const clip of [m.clip, m.stubClip]) {
      check(
        existsSync(join(REPO, "public/audio/mental-math", clip)),
        `${trick.id}/${m.slug}: clip file ${clip} exists`,
      );
      check(
        Object.values(manifest.clips).some((c) => c.file === clip),
        `${trick.id}/${m.slug}: manifest entry for ${clip}`,
      );
    }
  }
}

console.log(lines.join("\n"));
console.log(
  failures.length === 0
    ? `mental math replacement tricks: ${lines.length}/${lines.length} checks PASS`
    : `mental math replacement tricks: ${failures.length} FAILURES`,
);
if (failures.length > 0) process.exitCode = 1;
