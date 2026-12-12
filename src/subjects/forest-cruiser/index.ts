/**
 * Forest Cruiser subject module (contract I1) — tree measurement
 * math, shipped dark.
 *
 * Discovered by src/subjects/kit/registry.ts from this folder. It
 * is `released: false`: code, content, scenes, stage and the
 * validator land on main, but no player can reach it and it is
 * not listed in the picker plan, so it shows nowhere. The flip
 * is a one-line `released: true` change on the owner's word,
 * after educator review; picker card art, icon and one-liner are
 * owed to that flip. three.js is not used by this module; the
 * case flow, scenes and stage ride load() only.
 */
import type { SubjectModule } from "../kit/types.ts";
import { forestCruiserUnits } from "./items.ts";

const forestCruiserModule: SubjectModule = {
  id: "forest-cruiser",
  title: "Forest Cruiser",
  groups: ["7-10", "10-18", "18+"],
  released: false,
  units: forestCruiserUnits(),
  load: () => import("./case-config"),
};

export default forestCruiserModule;
