/** Field Plan clue scenes — one answer-blind plate per question. */
export type FieldPlanFilmDescription = { scene: string; labelSetup: string; labelSolved: string };
export const FIELD_PLAN_FILMS: Record<string, FieldPlanFilmDescription> = {
  "field-plan:steps:order": { scene: "order", labelSetup: "Three cards lie on a table out of order.", labelSolved: "The field plate rests" },
  "field-plan:data:count-first": { scene: "count-first", labelSetup: "A team stands at a pond with notebooks closed.", labelSolved: "The field plate rests" },
  "field-plan:present:everyone-speaks": { scene: "everyone-speaks", labelSetup: "A rehearsal roster has one name on every line.", labelSolved: "The field plate rests" },
  "field-plan:present:use-data": { scene: "use-data", labelSetup: "Two draft openings sit side by side on a desk.", labelSolved: "The field plate rests" },
  "field-plan:plan:alternatives": { scene: "alternatives", labelSetup: "Two sketches show different fixes for one bank.", labelSolved: "The field plate rests" },
  "field-plan:plan:who-pays": { scene: "who-pays", labelSetup: "A planting plan names no caretaker at all.", labelSolved: "The field plate rests" },
  "field-plan:judge:questions": { scene: "questions", labelSetup: "A team rehearses answers the night before judging.", labelSolved: "The field plate rests" },
  "field-plan:judge:limits": { scene: "limits", labelSetup: "A closing slide claims a fix solves everything.", labelSolved: "The field plate rests" },
};
export function clueSceneFor(itemId: string) { return FIELD_PLAN_FILMS[itemId] ?? null; }
