/**
 * Range subject module. Discovered by the registry from this
 * folder. released is false, so no picker row and no public
 * play. The lesson screen rides the lazy load only.
 */
import type { SubjectModule } from "../kit/types.ts";
import { rangeUnits } from "./items.ts";

const rangeModule: SubjectModule = {
  id: "range",
  title: "Range",
  groups: ["7-10", "10-18", "18+"],
  released: false,
  units: rangeUnits(),
  load: () => import("./case-config"),
};

export default rangeModule;
