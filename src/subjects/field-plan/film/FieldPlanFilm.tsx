import { FieldPlate } from "../../kit/FieldPlate";
import p0 from "./plates/alternatives.webp";
import p1 from "./plates/count-first.webp";
import p2 from "./plates/everyone-speaks.webp";
import p3 from "./plates/limits.webp";
import p4 from "./plates/order.webp";
import p5 from "./plates/questions.webp";
import p6 from "./plates/use-data.webp";
import p7 from "./plates/who-pays.webp";
const PLATES: Record<string, string> = { "field-plan:state-problem:name-the-problem": p0, "field-plan:state-problem:puddle-slope": p1, "field-plan:state-problem:scope-choice": p2, "field-plan:state-problem:defend-mud": p3, "field-plan:data:count-first": p4, "field-plan:present:use-data": p5, "field-plan:gather-evidence:photo-vs-measures": p6, "field-plan:gather-evidence:odd-reading": p7, "field-plan:plan:alternatives": p0, "field-plan:compare-alternatives:bins-hedge": p1, "field-plan:compare-alternatives:criteria-pick": p2, "field-plan:compare-alternatives:cheaper-challenge": p3, "field-plan:budget-timeline:add-costs": p4, "field-plan:plan:who-pays": p5, "field-plan:budget-timeline:buffer-safety": p6, "field-plan:budget-timeline:budget-cut": p7, "field-plan:steps:order": p0, "field-plan:present:everyone-speaks": p1, "field-plan:team-talk:shared-vs-solo": p2, "field-plan:team-talk:absent-member": p3, "field-plan:present-clearly:plain-words": p4, "field-plan:present-clearly:chart-and-sentence": p5, "field-plan:present-clearly:retell-test": p6, "field-plan:present-clearly:simple-chart": p7, "field-plan:judge:questions": p0, "field-plan:judge:limits": p1, "field-plan:judges-limits:guess-vs-admit": p2, "field-plan:judges-limits:hard-constraint": p3 };
export function FieldPlanFilm({ itemId, description, phase, reduced }: {
  itemId: string; description: { labelSetup: string; labelSolved: string };
  phase: "setup" | "solved"; reduced: boolean;
}) {
  return <FieldPlate src={PLATES[itemId]} labelSetup={description.labelSetup} labelSolved={description.labelSolved} phase={phase} reduced={reduced} classPrefix="field-plan" />;
}
