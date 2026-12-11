/**
 * Journals clue scenes — the data-side contract (the math
 * wave-4 scenes.test.ts pattern, issue #692 phase 2).
 * Coverage is asserted against the LIVE roster
 * (itemsForGroup across all three bands), not a frozen list —
 * a frozen list is what let journals ship scene-less. The
 * descriptions are animation-only: no summary, per the
 * owner's ruling that audio is optional, and no narration
 * clips were fabricated for them.
 *
 * The one documented blindness exemption is
 * people-places:aconcagua-height: the ground distance is the
 * question's own given, and at the stated angle the practice
 * triangle's height equals it — the same pattern the math
 * trig:missing-side item ruled (the scene draws no triangle
 * at all before the pick, so it marks no height).
 */
import { describe, it } from "node:test";
import assert from "node:assert/strict";
import { JOURNALS_CLUE_SCENES, clueSceneFor, yearGapSceneForYear } from "./scenes.ts";
import { journalAnswers } from "./answers.ts";
import { itemsForGroup } from "./items.ts";
import type { ClueSceneDescription } from "../kit/clue-scene-types.ts";

const BANDS = ["7-10", "10-18", "18+"] as const;
const ROSTER = BANDS.flatMap((band) => itemsForGroup(band).map((item) => item.id));
const YEAR_GAP_IDS = ["technology:first-phone", "modern-world:liverpool-manchester"];
/** A pinned clock for the year-gap items, as in journals.test.ts. */
const PINNED_YEAR = 2030;

/** The scene a child is dealt, with the year-gap clock pinned. */
function sceneFor(id: string): ClueSceneDescription {
  const scene = yearGapSceneForYear(id, PINNED_YEAR) ?? clueSceneFor(id);
  assert.ok(scene, `${id} has a scene`);
  return scene;
}

/** The numeric givens a description carries, per kind. */
function givensOf(d: ClueSceneDescription): number[] {
  switch (d.kind) {
    case "timeline-line":
      return [d.startYear, d.endYear];
    case "split-product":
      return [d.rows, d.perRow, d.splitHigh, d.splitLow];
    case "tile-grid":
      return [d.rows, d.cols];
    case "measure-trace":
      return [d.length, d.width];
    case "equal-parts":
      return [d.total ?? -1, d.partValue ?? -1, d.parts ?? -1].filter((n) => n >= 0);
    case "right-triangle":
      return [d.adjacent ?? -1, d.opposite ?? -1, d.hypotenuse ?? -1, d.angleDeg ?? -1].filter(
        (n) => n >= 0,
      );
    case "zero-line":
    case "cable-landing":
      return [];
    default:
      return [];
  }
}

describe("journals clue scene descriptions — issue #692 phase 2", () => {
  it("covers every item on the live roster, all three bands", () => {
    assert.equal(ROSTER.length, 16);
    for (const id of ROSTER) assert.ok(clueSceneFor(id), `${id} has a scene`);
    // The stored record holds exactly the roster minus the two
    // runtime-built year-gap items — nothing orphaned, nothing
    // missing.
    assert.deepEqual(
      Object.keys(JOURNALS_CLUE_SCENES).sort(),
      ROSTER.filter((id) => !YEAR_GAP_IDS.includes(id)).sort(),
    );
  });

  it("the descriptions are animation-only (no summary)", () => {
    for (const id of ROSTER) {
      assert.equal(sceneFor(id).summary, undefined, `${id}: no summary`);
    }
  });

  it("the year-gap scenes resolve from the pinned clock, never a baked-in count", () => {
    const answers = journalAnswers(PINNED_YEAR);
    for (const id of YEAR_GAP_IDS) {
      const scene = yearGapSceneForYear(id, PINNED_YEAR);
      assert.ok(scene && scene.kind === "timeline-line", `${id}: timeline scene`);
      assert.equal(scene.endYear, PINNED_YEAR, `${id}: ends at the pinned year`);
      assert.equal(scene.endYear - scene.startYear, answers[id]!.value, `${id}: gap is the answer`);
      assert.equal(yearGapSceneForYear(id, PINNED_YEAR + 20)?.kind, "timeline-line");
    }
    assert.equal(yearGapSceneForYear("technology:eniac", PINNED_YEAR), null);
  });

  it("never carries the answer before the pick", () => {
    const answers = journalAnswers(PINNED_YEAR);
    for (const id of ROSTER) {
      const description = sceneFor(id);
      const answer = answers[id]!;
      assert.ok(!/\d/.test(description.labelSetup), `${id}: setup label has no digits`);
      assert.ok(!/\d/.test(description.labelSolved), `${id}: solved label has no digits`);
      for (const choice of answer.choices) {
        assert.ok(
          !description.labelSetup.includes(choice),
          `${id}: setup label must not contain the choice ${choice}`,
        );
        assert.ok(
          !description.labelSolved.includes(choice),
          `${id}: solved label must not contain the choice ${choice}`,
        );
      }
      // Givens are the question's own numbers; the answer value
      // is never one of them — except aconcagua-height, whose
      // ground distance is the question's given and equals the
      // height at the stated angle (documented above).
      if (id !== "people-places:aconcagua-height" && answer.value !== undefined) {
        assert.ok(
          !givensOf(description).includes(answer.value),
          `${id}: answer value is not a scene given`,
        );
      }
    }
  });

  it("the solved beat's arithmetic lands on the item's answer", () => {
    const answers = journalAnswers(PINNED_YEAR);
    for (const id of ROSTER) {
      const d = sceneFor(id);
      const answer = answers[id]!;
      switch (d.kind) {
        case "timeline-line":
          assert.equal(d.endYear - d.startYear, answer.value, id);
          break;
        case "split-product":
          assert.equal(d.splitHigh + d.splitLow, d.perRow, `${id}: split sums to the row`);
          assert.equal(d.rows * d.perRow, answer.value, id);
          break;
        case "tile-grid":
          assert.equal(d.rows * d.cols, answer.value, id);
          break;
        case "measure-trace":
          assert.equal(d.width - d.length, answer.value, id);
          break;
        case "equal-parts": {
          const total = d.total ?? d.partValue! * d.parts!;
          const parts = d.parts ?? total / d.partValue!;
          const part = d.partValue ?? total / parts;
          if (d.find === "total") assert.equal(total, answer.value, id);
          else if (d.find === "parts") assert.equal(parts, answer.value, id);
          else {
            // The per-part amount, rounded the way the film
            // ticks it: exact where it divides, the nearest
            // listed figure where the question asks closest.
            const tick = Math.round(part);
            const closest = answer.choices
              .map(Number)
              .reduce((best, c) => (Math.abs(c - tick) < Math.abs(best - tick) ? c : best));
            assert.equal(closest, answer.value, id);
          }
          break;
        }
        case "right-triangle":
          assert.equal(d.find, "opposite", id);
          assert.ok(
            Math.abs(d.adjacent! * Math.tan((d.angleDeg! * Math.PI) / 180) - answer.value!) < 1e-9,
            id,
          );
          break;
        case "zero-line":
        case "cable-landing":
          // Place items: no numeric answer to land on; the
          // solved mark is the place the derivation names.
          assert.equal(answer.value, undefined, id);
          break;
        default:
          assert.fail(`${id}: unexpected kind ${d.kind}`);
      }
    }
  });
});
