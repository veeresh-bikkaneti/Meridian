/** Field Plan clue scenes — one answer-blind plate per question. */
export type FieldPlanFilmDescription = { scene: string; labelSetup: string; labelSolved: string };
export const FIELD_PLAN_FILMS: Record<string, FieldPlanFilmDescription> = {
  "field-plan:steps:order": { scene: "order", labelSetup: "Three cards lie on a table out of order.", labelSolved: "The field plate rests" },
  "field-plan:data:count-first": { scene: "count-first", labelSetup: "A team stands at a pond with notebooks closed.", labelSolved: "The field plate rests" },
  "field-plan:present:everyone-speaks": { scene: "everyone-speaks", labelSetup: "Four teammates gather around a table, one standing to speak while the others hold their papers.", labelSolved: "The field plate rests" },
  "field-plan:present:use-data": { scene: "use-data", labelSetup: "Colourful charts and graphs cover a desk beside a window overlooking a creek.", labelSolved: "The field plate rests" },
  "field-plan:plan:alternatives": { scene: "alternatives", labelSetup: "Two sketches show different fixes for one bank.", labelSolved: "The field plate rests" },
  "field-plan:plan:who-pays": { scene: "who-pays", labelSetup: "Young seedlings grow in neat rows beside a blank planning board and a watering can.", labelSolved: "The field plate rests" },
  "field-plan:judge:questions": { scene: "questions", labelSetup: "Five teammates sit around a table at night with books and nature photos, talking together.", labelSolved: "The field plate rests" },
  "field-plan:judge:limits": { scene: "limits", labelSetup: "A student presents a painting of a sunny river valley on an easel.", labelSolved: "The field plate rests" },
};
export function clueSceneFor(itemId: string) { return FIELD_PLAN_FILMS[itemId] ?? null; }
