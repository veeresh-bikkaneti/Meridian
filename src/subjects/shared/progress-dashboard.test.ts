/**
 * Progress dashboard derivation (Slice 4, issue #696) — the
 * negative pins first: the dashboard is scoped to the globally-set
 * band ONLY, so seeding two bands must show one band's numbers;
 * its Start over (the shared band-scoped clear) must leave the
 * other band and the other subject byte-identical; and its Resume
 * case must be the picker card's Resume case for the same seed
 * (both derive from bandProgress, and this test proves they agree
 * rather than trusting the shared helper).
 */
import { describe, it } from "node:test";
import assert from "node:assert/strict";
import { SUBJECT_PROGRESS_KEY } from "../../game/subject-progress-store-key.ts";
import type { SubjectModule, UnitItem } from "../kit/types.ts";
import { pickerRows } from "./picker-rows.ts";
import { dashboardBlocks } from "./progress-dashboard.ts";
import {
  bandProgress,
  clearBandSubjectProgress,
  readSubjectProgress,
  recordUnitComplete,
} from "./subject-progress.ts";

class FakeStorage {
  data = new Map<string, string>();
  getItem = (k: string): string | null => (this.data.has(k) ? this.data.get(k)! : null);
  setItem = (k: string, v: string): void => {
    this.data.set(k, String(v));
  };
  removeItem = (k: string): void => {
    this.data.delete(k);
  };
}

function unit(id: string, group: UnitItem["group"]): UnitItem {
  return {
    id,
    group,
    objective: "objective",
    standard: "UNVERIFIED",
    why: "why",
    buildsOn: [],
    useElsewhere: [],
  };
}

function mod(id: string, title: string, units: UnitItem[]): SubjectModule {
  return {
    id,
    title,
    groups: ["7-10", "10-18", "18+"],
    released: true,
    units,
    load: () =>
      Promise.resolve({
        default: { title, subjectId: id, itemsForGroup: () => [], answerFor: () => null },
      }),
  };
}

// Math: three cases at 7-10 (m1..m3), two at 10-18 (n1, n2).
// Physics: two cases at 7-10 (p1, p2), one at 10-18 (q1).
const MODULES = [
  mod("math", "Math", [
    unit("m1", "7-10"),
    unit("m2", "7-10"),
    unit("m3", "7-10"),
    unit("n1", "10-18"),
    unit("n2", "10-18"),
  ]),
  mod("physics", "Physics", [unit("p1", "7-10"), unit("p2", "7-10"), unit("q1", "10-18")]),
];

function seedTwoBands(s: FakeStorage) {
  // Band 7-10: math m1 solved (m2 is the first unsolved), physics untouched.
  recordUnitComplete("math", "m1", s);
  // Band 10-18: math n1 AND n2 solved, physics q1 solved.
  recordUnitComplete("math", "n1", s);
  recordUnitComplete("math", "n2", s);
  recordUnitComplete("physics", "q1", s);
  return readSubjectProgress(s);
}

describe("dashboardBlocks — band scoping (negative first)", () => {
  it("shows ONLY the current band's numbers when two bands are seeded", () => {
    const s = new FakeStorage();
    const progress = seedTwoBands(s);
    const blocks = dashboardBlocks(pickerRows(MODULES, "7-10"), progress, "7-10");
    const math = blocks.find((b) => b.id === "math")!;
    // Band 7-10 truth: 1 of 3. The 10-18 solves (2 more) must not
    // leak in as a cross-band count or a subject-level total.
    assert.equal(math.solvedCount, 1);
    assert.equal(math.total, 3);
    assert.equal(math.hasProgress, true);
    const physics = blocks.find((b) => b.id === "physics")!;
    // Physics has progress only in the OTHER band: here it is
    // untouched — no count, no controls.
    assert.equal(physics.solvedCount, 0);
    assert.equal(physics.total, 2);
    assert.equal(physics.hasProgress, false);
  });

  it("re-scopes exactly when the band switches", () => {
    const s = new FakeStorage();
    const progress = seedTwoBands(s);
    const blocks = dashboardBlocks(pickerRows(MODULES, "10-18"), progress, "10-18");
    const math = blocks.find((b) => b.id === "math")!;
    assert.equal(math.solvedCount, 2);
    assert.equal(math.total, 2);
    const physics = blocks.find((b) => b.id === "physics")!;
    assert.equal(physics.solvedCount, 1);
    assert.equal(physics.total, 1);
    assert.equal(physics.hasProgress, true);
  });

  it("keeps the picker's fixed subject order and covers every planned subject", () => {
    const blocks = dashboardBlocks(pickerRows(MODULES, "7-10"), {}, "7-10");
    assert.deepEqual(
      blocks.map((b) => b.id),
      ["math", "mental-math", "physics", "chemistry", "general-knowledge", "social-studies", "journals"],
    );
    const chemistry = blocks.find((b) => b.id === "chemistry")!;
    assert.equal(chemistry.hasProgress, false);
    assert.equal(chemistry.total, 0);
  });

  it("Resume K equals the picker card's K for the same seed", () => {
    const s = new FakeStorage();
    // Solve m2 only: the first unsolved case is m1 (Case 1), NOT
    // the solved-count position — the label must follow the
    // first-unsolved derivation, as the card's does.
    recordUnitComplete("math", "m2", s);
    const progress = readSubjectProgress(s);
    const rows = pickerRows(MODULES, "7-10");
    const cardBandIds = ["m1", "m2", "m3"];
    const card = bandProgress(cardBandIds, progress["math"] ?? []);
    const math = dashboardBlocks(rows, progress, "7-10").find((b) => b.id === "math")!;
    assert.equal(math.resumeCase, card.resumeCase);
    assert.equal(math.resumeCase, 1);
    assert.equal(math.solvedCount, 1);
  });

  it("Start over for subject X band A leaves subject X band B and subject Y band A byte-identical", () => {
    const s = new FakeStorage();
    seedTwoBands(s);
    const before = s.getItem(SUBJECT_PROGRESS_KEY);
    const mathBlock = dashboardBlocks(pickerRows(MODULES, "7-10"), readSubjectProgress(s), "7-10").find(
      (b) => b.id === "math",
    )!;
    assert.equal(clearBandSubjectProgress("math", mathBlock.bandItemIds, s), true);
    const after = readSubjectProgress(s);
    // Band A math is gone; band B math and physics are untouched,
    // in their original order.
    assert.deepEqual(after, { math: ["n1", "n2"], physics: ["q1"] });
    const beforeParsed = JSON.parse(before!) as Record<string, string[]>;
    assert.deepEqual(after["math"], beforeParsed["math"].filter((id) => id.startsWith("n")));
    assert.equal(JSON.stringify(after["physics"]), JSON.stringify(beforeParsed["physics"]));
    // And the dashboard at band A now reads Math as not started.
    const cleared = dashboardBlocks(pickerRows(MODULES, "7-10"), after, "7-10").find(
      (b) => b.id === "math",
    )!;
    assert.equal(cleared.hasProgress, false);
    assert.equal(cleared.solvedCount, 0);
  });
});
