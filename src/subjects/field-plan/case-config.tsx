import type { SubjectCaseConfig } from "../kit/types.ts";
import { courseworkFor } from "../kit/coursework.ts";
import { FIELD_PLAN_RECORDS, itemsForGroup } from "./items";
import { answerFor } from "./answers";
import { clueSceneFor } from "./scenes";
import { FieldPlanFilm } from "./film/FieldPlanFilm";
import { FIELD_PLAN_TOPICS } from "./curriculum/topics.ts";
import { FIELD_PLAN_COVERAGE } from "./curriculum/coverage-map.ts";
import { LessonCard } from "./curriculum/lesson-card.tsx";
import { ORAL_SUBSTITUTE_LABEL } from "./curriculum/oral-label.ts";

function topicAndTier(itemId: string) {
  const entry = FIELD_PLAN_COVERAGE.find((e) => e.id === itemId); return entry ? { topicId: entry.topicId, tier: entry.tier as "beginner" | "explorer" | "field-ready" | "master" } : null;
}
void FIELD_PLAN_RECORDS;
const config: SubjectCaseConfig = {
  title: "Field Plan (oral practice substitute)",
  subjectId: "field-plan",
  ...courseworkFor("field-plan"),
  // Learner surfaces carry no source URLs (pack rule 10).
  readMore: undefined,
  itemsForGroup,
  answerFor,
  loseReveal: () => false,
  lead: (item, reduced) => {
    
    const found = topicAndTier(item.id);
    const topic = found ? FIELD_PLAN_TOPICS.find((t) => t.topicId === found.topicId) : undefined;
    if (!found || !topic) return <p><strong>{ORAL_SUBSTITUTE_LABEL}</strong></p>;
    return <LessonCard key={item.id} topic={topic} tier={found.tier} reduced={reduced} />;
  },
  scene: (item, phase, reduced) => {
    const description = clueSceneFor(item.id);
    if (!description) return null;
    return <FieldPlanFilm key={item.id} itemId={item.id} description={description} phase={phase} reduced={reduced} />;
  },
};
export default config;
