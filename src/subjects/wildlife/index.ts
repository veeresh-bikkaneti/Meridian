/**
 * Wildlife subject module — Envirothon Wildlife station, ships dark.
 * released: false, unplanned in the picker: shows nowhere until the
 * owner flips it after educator review and card art land.
 */
import type { SubjectModule } from "../kit/types.ts";
import { wildlifeUnits } from "./items.ts";
const wildlifeModule: SubjectModule = {
  id: "wildlife", title: "Wildlife",
  groups: ["7-10", "10-18", "18+"], released: false,
  units: wildlifeUnits(), load: () => import("./case-config"),
};
export default wildlifeModule;
