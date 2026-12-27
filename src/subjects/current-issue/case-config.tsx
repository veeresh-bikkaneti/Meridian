import type { SubjectCaseConfig } from "../kit/types.ts";
import { courseworkFor } from "../kit/coursework.ts";
import { CURRENT_ISSUE_RECORDS, itemsForGroup } from "./items";
import { answerFor } from "./answers";
import { clueSceneFor } from "./scenes";
import { CurrentIssueFilm } from "./film/CurrentIssueFilm";
import { CURRENT_ISSUE_TOPICS } from "./curriculum/topics.ts";

import { LessonCard } from "./curriculum/lesson-card.tsx";
import { currentIssueAvailable, EXPIRED_MESSAGE, gatedItems } from "./curriculum/expiry.ts";

function topicAndTier(itemId: string) {
  const record = CURRENT_ISSUE_RECORDS.find((r) => r.id === itemId); return record?.topicId && record.tier ? { topicId: record.topicId, tier: record.tier } : null;
}
void CURRENT_ISSUE_RECORDS;
const config: SubjectCaseConfig = {
  title: "Current Issue",
  subjectId: "current-issue",
  ...courseworkFor("current-issue"),
  // Learner surfaces carry no source URLs (pack rule 10).
  readMore: undefined,
  itemsForGroup: (group) => gatedItems(itemsForGroup(group)),
  answerFor,
  loseReveal: () => false,
  lead: (item, reduced) => {
    if (!currentIssueAvailable()) return <p>{EXPIRED_MESSAGE}</p>;
    const found = topicAndTier(item.id);
    const topic = found ? CURRENT_ISSUE_TOPICS.find((t) => t.topicId === found.topicId) : undefined;
    if (!found || !topic) return null;
    return <LessonCard key={item.id} topic={topic} tier={found.tier} reduced={reduced} />;
  },
  scene: (item, phase, reduced) => {
    if (!currentIssueAvailable()) return null;
    const description = clueSceneFor(item.id);
    if (!description) return null;
    return <CurrentIssueFilm key={item.id} itemId={item.id} description={description} phase={phase} reduced={reduced} />;
  },
};
export default config;
