/**
 * Why Learn units are PUZZLES, not cases (owner ruling
 * 2026-12-10): "case" is detective vocabulary and stays on
 * GeoDetective / Cold Trail / Capitals surfaces only.
 *
 * Negative-weighted source pin: the player-facing strings on the
 * Why Learn surfaces (picker, dashboard, puzzle screen, and the
 * Home Why Learn card) must never name a unit a "case" again.
 * Reintroducing e.g. "Open case" in SubjectPicker fails here.
 * Internal identifiers (SubjectCase, caseCount, resumeCase,
 * data-testid="math-case", …) are not player copy and are
 * deliberately not banned.
 */
import { describe, it } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const here = dirname(fileURLToPath(import.meta.url));
const read = (rel: string) => readFileSync(join(here, rel), "utf8");

/** Comments may still discuss the old wording; only rendered copy is banned. */
const stripComments = (src: string) =>
  src.replace(/\/\*[\s\S]*?\*\//g, "").replace(/^\s*\/\/.*$/gm, "");

const WHY_LEARN_SURFACES: Array<[string, string]> = [
  ["SubjectPicker.tsx", stripComments(read("./SubjectPicker.tsx"))],
  ["ProgressDashboard.tsx", stripComments(read("./ProgressDashboard.tsx"))],
  ["SubjectCase.tsx", stripComments(read("./SubjectCase.tsx"))],
];

/** Player-facing unit names that must never return to Why Learn. */
const BANNED = [
  "Open case",
  "Next case",
  "Resume · Case",
  "Resume your case",
  "Case file · Why it matters",
  "Case file · ${row.title}",
  "`Case ${",
  ", Case ${",
  '"case" : "cases"',
  "case is ready for this age band",
  "${title} case`}",
];

describe("Why Learn puzzle copy (owner ruling 2026-12-10)", () => {
  it("no Why Learn surface names a unit a case", () => {
    for (const [file, src] of WHY_LEARN_SURFACES) {
      for (const banned of BANNED) {
        assert.ok(!src.includes(banned), `${file} must not contain player copy ${JSON.stringify(banned)}`);
      }
    }
  });

  it("the Home Why Learn card says puzzle, while GeoDetective keeps its case", () => {
    const choose = read("../../components/choose.tsx");
    assert.ok(choose.includes("Puzzles · Why it matters"), "Why Learn card eyebrow");
    assert.ok(!choose.includes("Case file · Why it matters"), "old Why Learn eyebrow is gone");
    assert.ok(!choose.includes("crack\n              the case"), "Why Learn blurb no longer cracks a case");
    // Detective vocabulary is untouched on its own card — now on the
    // Map Games shelf, with the resume chip still on Home.
    const shelf = read("../../components/map-games-shelf.tsx");
    assert.ok(shelf.includes("Case file · Unlimited"), "GeoDetective eyebrow stays");
    assert.ok(choose.includes("Resume your case"), "GeoDetective resume stays");
    assert.ok(shelf.includes("Case file · Triangulation"), "Cold Trail eyebrow stays");
  });

  it("picker, dashboard and puzzle screen use the puzzle wording", () => {
    const picker = read("./SubjectPicker.tsx");
    assert.ok(picker.includes("Open puzzle"), "picker open label");
    assert.ok(picker.includes("`Resume · Puzzle ${progress.resumeCase}`"), "picker resume label");
    assert.ok(picker.includes('row.caseCount === 1 ? "puzzle" : "puzzles"'), "picker count chip pluralises puzzle");
    const dashboard = read("./ProgressDashboard.tsx");
    assert.ok(dashboard.includes("`Resume · Puzzle ${block.resumeCase} of ${block.total}`"), "dashboard resume label");
    assert.ok(
      dashboard.includes("`Resume ${block.title}, Puzzle ${block.resumeCase} of ${block.total}, Ages ${band}`"),
      "dashboard resume aria-label",
    );
    const subjectCase = read("./SubjectCase.tsx");
    assert.ok(subjectCase.includes("`Puzzle ${index + 1} of ${items.length}`"), "puzzle counter pill");
    assert.ok(subjectCase.includes("🔎 Next puzzle"), "next-puzzle button");
    assert.ok(subjectCase.includes('label: "Puzzle solved"'), "first-win celebration eyebrow is puzzle, not Case closed");
  });
});
