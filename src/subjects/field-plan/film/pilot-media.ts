/**
 * Lesson films wired into the lesson card (dark station;
 * remaining topics still show the coming-soon script). Block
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

export const PILOT_FILM_MEDIA: Record<string, LessonFilmMedia> = {
  "state-problem": { videoUrl: stateMp4, captionsUrl: stateVtt, blocks: stateTimings.blocks },
  "gather-evidence": { videoUrl: gatherMp4, captionsUrl: gatherVtt, blocks: gatherTimings.blocks },
};
