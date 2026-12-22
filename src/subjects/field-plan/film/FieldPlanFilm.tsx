import { FieldPlate } from "../../kit/FieldPlate";
import p0 from "./plates/order.webp";
import p1 from "./plates/count-first.webp";
import p2 from "./plates/everyone-speaks.webp";
import p3 from "./plates/use-data.webp";
import p4 from "./plates/alternatives.webp";
import p5 from "./plates/who-pays.webp";
import p6 from "./plates/questions.webp";
import p7 from "./plates/limits.webp";
const PLATES: Record<string, string> = { "field-plan:steps:order": p0, "field-plan:data:count-first": p1, "field-plan:present:everyone-speaks": p2, "field-plan:present:use-data": p3, "field-plan:plan:alternatives": p4, "field-plan:plan:who-pays": p5, "field-plan:judge:questions": p6, "field-plan:judge:limits": p7 };
export function FieldPlanFilm({ itemId, description, phase, reduced }: {
  itemId: string; description: { labelSetup: string; labelSolved: string };
  phase: "setup" | "solved"; reduced: boolean;
}) {
  return <FieldPlate src={PLATES[itemId]} labelSetup={description.labelSetup} labelSolved={description.labelSolved} phase={phase} reduced={reduced} classPrefix="field-plan" />;
}
