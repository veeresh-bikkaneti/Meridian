/**
 * Field Maps subject module — ships dark.
 *
 * Discovered by src/subjects/kit/registry.ts from this folder. It is
 * `released: false`: the records, the field math, the compass stage,
 * and the validator are on main, and no player can reach them. The
 * flip is a one-line `released: true` change on the owner's word.
 * The case flow, the stage, and field-math stay inside load().
 * No scene-graph library is imported.
 */
import type { SubjectModule } from "../kit/types.ts";
import { fieldMapsUnits } from "./items.ts";

const fieldMapsModule: SubjectModule = {
  id: "field-maps",
  title: "Field Maps",
  groups: ["7-10", "10-18", "18+"],
  released: false,
  units: fieldMapsUnits(),
  load: () => import("./case-config"),
};

export default fieldMapsModule;
