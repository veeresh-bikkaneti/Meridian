/**
 * Field Plan subject module — slice B, ships dark.
 * released: false, unplanned in the picker until educator review
 * and the owner flip word.
 */
import type { SubjectModule } from "../kit/types.ts";
import { fieldUnits } from "./items.ts";
const module_: SubjectModule = {
  id: "field-plan", title: "Field Plan (oral practice substitute)",
  groups: ["7-10", "10-18", "18+"], released: false,
  units: fieldUnits(), load: () => import("./case-config"),
};
export default module_;
