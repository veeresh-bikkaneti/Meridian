/**
 * Soil Lab subject module (contract I1) — first soils
 * module, shipped dark.
 *
 * Discovered by src/subjects/kit/registry.ts from this folder.
 * It is `released: false`: the code, content, scenes and
 * validators land, but no player can reach the subject. The
 * flip is a one-line `released: true` change through the
 * normal pipeline, on the owner's word, once the picker
 * card art, the narrated summaries and the educator rubric
 * owed for the flip have landed. Unreleased and unplanned,
 * it shows nowhere: no picker row, no "Coming soon", no
 * progress change. three.js is not used by this module;
 * the drag stage and the scenes ride the lazy load() only.
 */
import type { SubjectModule } from "../kit/types.ts";
import { soilLabUnits } from "./items.ts";

const soilLabModule: SubjectModule = {
  id: "soil-lab",
  title: "Soil Lab",
  groups: ["7-10", "10-18", "18+"],
  released: false,
  units: soilLabUnits(),
  load: () => import("./case-config"),
};

export default soilLabModule;
