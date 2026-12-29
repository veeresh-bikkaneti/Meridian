/**
 * FieldPlanFilm — one answer-blind plate per question, chosen by the
 * scene name its description carries so the picture matches its
 * alt text (plates are reused across the topic ladder until
 * unique plates land; see PR Open list).
 */
import { FieldPlate } from "../../kit/FieldPlate";
import p0 from "./plates/alternatives.webp";
import p1 from "./plates/count-first.webp";
import p2 from "./plates/everyone-speaks.webp";
import p3 from "./plates/limits.webp";
import p4 from "./plates/order.webp";
import p5 from "./plates/questions.webp";
import p6 from "./plates/use-data.webp";
import p7 from "./plates/who-pays.webp";
import p8 from "./plates/state-problem-name-the-problem.webp";
import p9 from "./plates/state-problem-puddle-slope.webp";
import p10 from "./plates/state-problem-scope-choice.webp";
import p11 from "./plates/state-problem-defend-mud.webp";
import p12 from "./plates/gather-evidence-count-first.webp";
import p13 from "./plates/gather-evidence-use-data.webp";
import p14 from "./plates/gather-evidence-photo-vs-measures.webp";
import p15 from "./plates/gather-evidence-odd-reading.webp";
const PLATES: Record<string, string> = { "alternatives": p0, "count-first": p1, "everyone-speaks": p2, "limits": p3, "order": p4, "questions": p5, "use-data": p6, "who-pays": p7, "state-problem-name-the-problem": p8, "state-problem-puddle-slope": p9, "state-problem-scope-choice": p10, "state-problem-defend-mud": p11, "gather-evidence-count-first": p12, "gather-evidence-use-data": p13, "gather-evidence-photo-vs-measures": p14, "gather-evidence-odd-reading": p15 };
export function FieldPlanFilm({ description, phase, reduced }: {
  itemId: string; description: { scene: string; labelSetup: string; labelSolved: string };
  phase: "setup" | "solved"; reduced: boolean;
}) {
  return <FieldPlate src={PLATES[description.scene]} labelSetup={description.labelSetup} labelSolved={description.labelSolved} phase={phase} reduced={reduced} classPrefix="field-plan" />;
}
