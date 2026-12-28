/**
 * Pilot lesson film wired into the lesson card (dark station;
 * remaining topics still show the coming-soon script). Block
 * timings are measured per narration block; highlighting is
 * block-level only, never interpolated word guesses.
 */
import type { LessonFilmMedia } from "../../../components/ui/envirothon-lesson-card.tsx";
import stateMp4 from "./media/state-problem.mp4";
import stateVtt from "./media/state-problem.vtt?url";
import stateTimings from "./media/state-problem.timings.json";

export const PILOT_FILM_MEDIA: Record<string, LessonFilmMedia> = {
  "state-problem": { videoUrl: stateMp4, captionsUrl: stateVtt, blocks: stateTimings.blocks },
};
