/**
 * Current Issue case flow. Teach-first: the stage hook replaces
 * the clue + answer cards with the shared lesson stage — lesson
 * first, question only after the lesson is finished (or was
 * finished on an earlier visit). Expired verification deals one
 * sentinel item whose stage shows the updating message and no
 * question; saved progress is preserved. No certificate: age
 * bands see a partial ladder, so completion is not awarded early.
 * Learner surfaces carry no source URLs.
 */
import { createElement } from "react";
import type { SubjectCaseConfig } from "../kit/types.ts";
import { courseworkFor } from "../kit/coursework.ts";
import { CURRENT_ISSUE_RECORDS, itemsForGroup } from "./items";
import { answerFor } from "./answers";
import { clueSceneFor } from "./scenes";
import { CurrentIssueFilm } from "./film/CurrentIssueFilm";
import { CURRENT_ISSUE_TOPICS } from "./curriculum/topics.ts";
import {
  EXPIRED_ANSWER,
  EXPIRED_ITEM_ID,
  EXPIRED_MESSAGE,
  currentIssueAvailable,
  dealItems,
} from "./curriculum/expiry.ts";
import { LessonStage } from "../../components/ui/envirothon-lesson-stage.tsx";
import { PILOT_FILM_MEDIA } from "./film/pilot-media.ts";

function topicAndTier(itemId: string) {
  const record = CURRENT_ISSUE_RECORDS.find((r) => r.id === itemId);
  return record?.topicId && record.tier ? { topicId: record.topicId, tier: record.tier } : null;
}

const config: SubjectCaseConfig = {
  title: "Current Issue",
  subjectId: "current-issue",
  ...courseworkFor("current-issue"),
  certificate: undefined,
  readMore: undefined,
  itemsForGroup: (group) => dealItems(itemsForGroup(group), group),
  answerFor: (itemId) => (itemId === EXPIRED_ITEM_ID ? EXPIRED_ANSWER : answerFor(itemId)),
  loseReveal: () => false,
  scene: (item, phase, reduced) => {
    if (!currentIssueAvailable()) return null;
    const description = clueSceneFor(item.id);
    if (!description) return null;
    return <CurrentIssueFilm key={item.id} itemId={item.id} description={description} phase={phase} reduced={reduced} />;
  },
  stage: (item, ctx) => {
    const found = topicAndTier(item.id);
    const topic = found ? CURRENT_ISSUE_TOPICS.find((t) => t.topicId === found.topicId) : undefined;
    const answer = answerFor(item.id);
    if (!currentIssueAvailable() || item.id === EXPIRED_ITEM_ID) {
      // Expired: message only. Topic/answer fallbacks are never
      // rendered — the stage returns before touching them.
      const fallbackTopic = CURRENT_ISSUE_TOPICS[0];
      return createElement(LessonStage, {
        key: item.id,
        topic: topic ?? fallbackTopic,
        topicId: found?.topicId ?? EXPIRED_ITEM_ID,
        tier: found?.tier ?? "beginner",
        answer: EXPIRED_ANSWER,
        why: item.why,
        reduced: ctx.reduced,
        solved: ctx.solved,
        onCorrect: ctx.onCorrect,
        onWrong: ctx.onWrong,
        expiredMessage: EXPIRED_MESSAGE,
      });
    }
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
    });
  },
};
export default config;
