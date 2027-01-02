/**
 * Field Plan case flow (oral practice substitute). Teach-first:
 * the stage hook replaces the clue + answer cards with the
 * shared lesson stage — lesson first, question only after the
 * lesson is finished (or was finished on an earlier visit). No
 * certificate: age bands see a partial ladder, so completion is
 * not awarded early. Learner surfaces carry no source URLs.
 */
import { createElement } from "react";
import type { SubjectCaseConfig } from "../kit/types.ts";
import { courseworkFor } from "../kit/coursework.ts";
import { itemsForGroup } from "./items";
import { answerFor } from "./answers";
import { clueSceneFor } from "./scenes";
import { FieldPlanFilm } from "./film/FieldPlanFilm";
import { FIELD_PLAN_TOPICS } from "./curriculum/topics.ts";
import { FIELD_PLAN_COVERAGE } from "./curriculum/coverage-map.ts";
import { ORAL_SUBSTITUTE_LABEL } from "./curriculum/oral-label.ts";
import { LessonStage } from "../../components/ui/envirothon-lesson-stage.tsx";
import { PILOT_FILM_MEDIA } from "./film/pilot-media.ts";
import type { LadderTier } from "../../game/envirothon/progression.ts";

function topicAndTier(itemId: string) {
  const entry = FIELD_PLAN_COVERAGE.find((e) => e.id === itemId);
  return entry ? { topicId: entry.topicId, tier: entry.tier as LadderTier } : null;
}

const config: SubjectCaseConfig = {
  title: "Field Plan (oral practice substitute)",
  subjectId: "field-plan",
  ...courseworkFor("field-plan"),
  certificate: undefined,
  readMore: undefined,
  itemsForGroup,
  answerFor,
  loseReveal: () => false,
  scene: (item, phase, reduced) => {
    const description = clueSceneFor(item.id);
    if (!description) return null;
    return <FieldPlanFilm key={item.id} itemId={item.id} description={description} phase={phase} reduced={reduced} />;
  },
  stage: (item, ctx) => {
    const found = topicAndTier(item.id);
    const topic = found ? FIELD_PLAN_TOPICS.find((t) => t.topicId === found.topicId) : undefined;
    const answer = answerFor(item.id);
    if (!found || !topic || !answer) return null;
    return createElement(LessonStage, {
      key: item.id,
      topic,
      filmMedia: PILOT_FILM_MEDIA[topic.slug ?? ""],
      topicId: found.topicId,
      tier: found.tier,
      answer,
      why: item.why,
      reduced: ctx.reduced,
      solved: ctx.solved,
      onCorrect: ctx.onCorrect,
      onWrong: ctx.onWrong,
      banner: ORAL_SUBSTITUTE_LABEL,
    });
  },
};
export default config;
