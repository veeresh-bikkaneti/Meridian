/**
 * Pilot lesson films wired into the lesson card (dark station;
 * remaining topics still show the coming-soon script). Block
 * timings are measured per narration block; highlighting is
 * block-level only, never interpolated word guesses.
 */
import type { LessonFilmMedia } from "../../../components/ui/envirothon-lesson-card.tsx";
import healthyMp4 from "./media/healthy-soil.mp4";
import healthyVtt from "./media/healthy-soil.vtt?url";
import healthyTimings from "./media/healthy-soil.timings.json";
import livingMp4 from "./media/living-soil.mp4";
import livingVtt from "./media/living-soil.vtt?url";
import livingTimings from "./media/living-soil.timings.json";

export const PILOT_FILM_MEDIA: Record<string, LessonFilmMedia> = {
  "healthy-soil": { videoUrl: healthyMp4, captionsUrl: healthyVtt, blocks: healthyTimings.blocks },
  "living-soil": { videoUrl: livingMp4, captionsUrl: livingVtt, blocks: livingTimings.blocks },
};
