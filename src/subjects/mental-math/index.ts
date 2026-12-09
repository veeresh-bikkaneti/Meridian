/**
 * Mental Math subject module (contract I1) — seed slice.
 *
 * Discovered by src/subjects/kit/registry.ts from this folder. It is
 * `released: false`: the module ships dark (the house switch — the
 * flip is a one-line `released: true` change through the normal
 * pipeline, on the owner's word) while the trick stage, the dialogue
 * system and the card's own still are still to land. The picker plan
 * already carries the row, so the card shows as "Coming soon" until
 * the flip. The case flow is reached through the "Why Do We Learn
 * This?" Home card and the subject picker once released. three.js is
 * not used by this module; if a later wave adds a scene it goes
 * inside load() only.
 */
import type { SubjectModule } from "../kit/types.ts";
import { mentalMathUnits } from "./items.ts";

const mentalMathModule: SubjectModule = {
  id: "mental-math",
  title: "Mental Math",
  groups: ["7-10", "10-18", "18+"],
  released: false,
  units: mentalMathUnits(),
  load: () => import("./case-config"),
};

export default mentalMathModule;
