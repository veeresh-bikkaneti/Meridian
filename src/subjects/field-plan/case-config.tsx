import type { SubjectCaseConfig } from "../kit/types.ts";
import { courseworkFor } from "../kit/coursework.ts";
import { itemsForGroup } from "./items";
import { answerFor } from "./answers";
import { clueSceneFor } from "./scenes";
import { FieldPlanFilm } from "./film/FieldPlanFilm";
const config: SubjectCaseConfig = {
  title: "Field Plan (oral practice substitute)",
  subjectId: "field-plan",
  ...courseworkFor("field-plan"),
  itemsForGroup,
  answerFor,
  loseReveal: () => false,
  scene: (item, phase, reduced) => {
    const description = clueSceneFor(item.id);
    if (!description) return null;
    return <FieldPlanFilm key={item.id} itemId={item.id} description={description} phase={phase} reduced={reduced} />;
  },
};
export default config;
