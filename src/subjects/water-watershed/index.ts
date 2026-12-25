/**
 * Water & Watershed subject module (contract I1) — shipped dark.
 *
 * Discovered by src/subjects/kit/registry.ts from this folder. It is
 * `released: false`: the code, content, film, stage and validator
 * land, but no player can reach the subject. The flip is a one-line
 * `released: true` change through the normal pipeline, on the
 * owner's word, once the picker card art, the narrated summaries
 * and the educator rubric owed for the flip have landed.
 * Unreleased and unplanned, it shows nowhere: no picker row, no
 * "Coming soon", no progress change. three.js is not used by this
 * module; the film and the stage ride the lazy load() only.
 */
import type { SubjectModule } from "../kit/types.ts";
import { waterWatershedUnits } from "./items.ts";

const waterWatershedModule: SubjectModule = {
  id: "water-watershed",
  title: "Water & Watershed",
  groups: ["7-10", "10-18", "18+"],
  released: false,
  units: waterWatershedUnits(),
  load: () => import("./case-config"),
};

export default waterWatershedModule;

/** Teach-first lessons for the integrator: lesson-first UI wiring is owed before the release flip (see lessons.ts). */
export { WATER_LESSONS, WATER_COVERAGE } from "./lessons.ts";
export type { WaterLesson, CoverageRow } from "./lessons.ts";
