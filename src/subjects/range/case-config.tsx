/**
 * Lazy Range case config. The shared case screen can read
 * items and answers. The teach-first path is RangeLessonScreen,
 * which this chunk also loads. No public route mounts it.
 */
import type { SubjectCaseConfig } from "../kit/types.ts";
import { itemsForGroup } from "./items.ts";
import { answerFor } from "./answers.ts";
import { RangeLessonScreen } from "./lesson-screen.tsx";

const rangeCaseConfig: SubjectCaseConfig = {
  title: "Range",
  subjectId: "range",
  itemsForGroup,
  answerFor,
  certificate: {
    stationLabel: "Range",
    nextLabel: "Back to the prairie map",
  },
};

export default rangeCaseConfig;
export { RangeLessonScreen };
