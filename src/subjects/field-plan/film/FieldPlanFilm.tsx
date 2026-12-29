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
import p16 from "./plates/compare-alternatives-two-sketches.webp";
import p17 from "./plates/compare-alternatives-bins-hedge.webp";
import p18 from "./plates/compare-alternatives-criteria-pick.webp";
import p19 from "./plates/compare-alternatives-cheaper-challenge.webp";
import p20 from "./plates/budget-timeline-add-costs.webp";
import p21 from "./plates/budget-timeline-who-pays.webp";
import p22 from "./plates/budget-timeline-buffer-safety.webp";
import p23 from "./plates/budget-timeline-budget-cut.webp";
import p24 from "./plates/team-talk-steps-order.webp";
import p25 from "./plates/team-talk-everyone-speaks.webp";
import p26 from "./plates/team-talk-shared-vs-solo.webp";
import p27 from "./plates/team-talk-absent-member.webp";
import p28 from "./plates/present-clearly-plain-words.webp";
import p29 from "./plates/present-clearly-chart-and-sentence.webp";
import p30 from "./plates/present-clearly-retell-test.webp";
import p31 from "./plates/present-clearly-simple-chart.webp";
import p32 from "./plates/judges-limits-rehearse-answers.webp";
import p33 from "./plates/judges-limits-solves-everything.webp";
import p34 from "./plates/judges-limits-guess-vs-admit.webp";
import p35 from "./plates/judges-limits-hard-constraint.webp";
const PLATES: Record<string, string> = { "alternatives": p0, "count-first": p1, "everyone-speaks": p2, "limits": p3, "order": p4, "questions": p5, "use-data": p6, "who-pays": p7, "state-problem-name-the-problem": p8, "state-problem-puddle-slope": p9, "state-problem-scope-choice": p10, "state-problem-defend-mud": p11, "gather-evidence-count-first": p12, "gather-evidence-use-data": p13, "gather-evidence-photo-vs-measures": p14, "gather-evidence-odd-reading": p15, "compare-alternatives-two-sketches": p16, "compare-alternatives-bins-hedge": p17, "compare-alternatives-criteria-pick": p18, "compare-alternatives-cheaper-challenge": p19, "budget-timeline-add-costs": p20, "budget-timeline-who-pays": p21, "budget-timeline-buffer-safety": p22, "budget-timeline-budget-cut": p23, "team-talk-steps-order": p24, "team-talk-everyone-speaks": p25, "team-talk-shared-vs-solo": p26, "team-talk-absent-member": p27, "present-clearly-plain-words": p28, "present-clearly-chart-and-sentence": p29, "present-clearly-retell-test": p30, "present-clearly-simple-chart": p31, "judges-limits-rehearse-answers": p32, "judges-limits-solves-everything": p33, "judges-limits-guess-vs-admit": p34, "judges-limits-hard-constraint": p35 };
export function FieldPlanFilm({ description, phase, reduced }: {
  itemId: string; description: { scene: string; labelSetup: string; labelSolved: string };
  phase: "setup" | "solved"; reduced: boolean;
}) {
  return <FieldPlate src={PLATES[description.scene]} labelSetup={description.labelSetup} labelSolved={description.labelSolved} phase={phase} reduced={reduced} classPrefix="field-plan" />;
}
