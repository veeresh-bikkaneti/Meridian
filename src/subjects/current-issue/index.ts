/**
 * Current Issue subject module — slice B, ships dark.
 * released: false, unplanned in the picker until educator review
 * and the owner flip word.
 */
import type { SubjectModule } from "../kit/types.ts";
import { currentUnits } from "./items.ts";
const module_: SubjectModule = {
  id: "current-issue", title: "Current Issue",
  groups: ["7-10", "10-18", "18+"], released: false,
  units: currentUnits(), load: () => import("./case-config"),
};
export default module_;
