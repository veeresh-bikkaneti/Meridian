import type { SubjectCaseConfig } from "../kit/types.ts";
import { courseworkFor } from "../kit/coursework.ts";
import { itemsForGroup } from "./items";
import { answerFor } from "./answers";
import { clueSceneFor } from "./scenes";
import { CurrentIssueFilm } from "./film/CurrentIssueFilm";
const config: SubjectCaseConfig = {
  title: "Current Issue",
  subjectId: "current-issue",
  ...courseworkFor("current-issue"),
  itemsForGroup,
  answerFor,
  loseReveal: () => false,
  scene: (item, phase, reduced) => {
    const description = clueSceneFor(item.id);
    if (!description) return null;
    return <CurrentIssueFilm key={item.id} itemId={item.id} description={description} phase={phase} reduced={reduced} />;
  },
};
export default config;
