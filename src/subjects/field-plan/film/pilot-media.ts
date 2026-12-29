/**
 * Lesson films wired into the lesson card (dark station).
 * All seven Field Plan topics have films. Block
 * timings are measured per narration block; highlighting is
 * block-level only, never interpolated word guesses.
 */
import type { LessonFilmMedia } from "../../../components/ui/envirothon-lesson-card.tsx";
import stateMp4 from "./media/state-problem.mp4";
import stateVtt from "./media/state-problem.vtt?url";
import stateTimings from "./media/state-problem.timings.json";
import gatherMp4 from "./media/gather-evidence.mp4";
import gatherVtt from "./media/gather-evidence.vtt?url";
import gatherTimings from "./media/gather-evidence.timings.json";

import compareMp4 from "./media/compare-alternatives.mp4";
import compareVtt from "./media/compare-alternatives.vtt?url";
import compareTimings from "./media/compare-alternatives.timings.json";
import budgetMp4 from "./media/budget-timeline.mp4";
import budgetVtt from "./media/budget-timeline.vtt?url";
import budgetTimings from "./media/budget-timeline.timings.json";
import teamMp4 from "./media/team-talk.mp4";
import teamVtt from "./media/team-talk.vtt?url";
import teamTimings from "./media/team-talk.timings.json";
import presentMp4 from "./media/present-clearly.mp4";
import presentVtt from "./media/present-clearly.vtt?url";
import presentTimings from "./media/present-clearly.timings.json";
import judgesMp4 from "./media/judges-limits.mp4";
import judgesVtt from "./media/judges-limits.vtt?url";
import judgesTimings from "./media/judges-limits.timings.json";

export const PILOT_FILM_MEDIA: Record<string, LessonFilmMedia> = {
  "state-problem": { videoUrl: stateMp4, captionsUrl: stateVtt, blocks: stateTimings.blocks },
  "gather-evidence": { videoUrl: gatherMp4, captionsUrl: gatherVtt, blocks: gatherTimings.blocks },
  "compare-alternatives": { videoUrl: compareMp4, captionsUrl: compareVtt, blocks: compareTimings.blocks },
  "budget-timeline": { videoUrl: budgetMp4, captionsUrl: budgetVtt, blocks: budgetTimings.blocks },
  "team-talk": { videoUrl: teamMp4, captionsUrl: teamVtt, blocks: teamTimings.blocks },
  "present-clearly": { videoUrl: presentMp4, captionsUrl: presentVtt, blocks: presentTimings.blocks },
  "judges-limits": { videoUrl: judgesMp4, captionsUrl: judgesVtt, blocks: judgesTimings.blocks },
};
