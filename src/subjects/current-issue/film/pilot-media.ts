/**
 * Lesson films wired into the lesson card (dark station;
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
import waterMp4 from "./media/water-nutrients-runoff.mp4";
import waterVtt from "./media/water-nutrients-runoff.vtt?url";
import waterTimings from "./media/water-nutrients-runoff.timings.json";
import soilPrinciplesMp4 from "./media/soil-principles.mp4";
import soilPrinciplesVtt from "./media/soil-principles.vtt?url";
import soilPrinciplesTimings from "./media/soil-principles.timings.json";
import coverMp4 from "./media/cover-crops-tillage.mp4";
import coverVtt from "./media/cover-crops-tillage.vtt?url";
import coverTimings from "./media/cover-crops-tillage.timings.json";
import stewardshipMp4 from "./media/stewardship-plan.mp4";
import stewardshipVtt from "./media/stewardship-plan.vtt?url";
import stewardshipTimings from "./media/stewardship-plan.timings.json";
import testMeasureMp4 from "./media/test-measure-improve.mp4";
import testMeasureVtt from "./media/test-measure-improve.vtt?url";
import testMeasureTimings from "./media/test-measure-improve.timings.json";

export const PILOT_FILM_MEDIA: Record<string, LessonFilmMedia> = {
  "healthy-soil": { videoUrl: healthyMp4, captionsUrl: healthyVtt, blocks: healthyTimings.blocks },
  "living-soil": { videoUrl: livingMp4, captionsUrl: livingVtt, blocks: livingTimings.blocks },
  "water-nutrients-runoff": { videoUrl: waterMp4, captionsUrl: waterVtt, blocks: waterTimings.blocks },
  "soil-principles": { videoUrl: soilPrinciplesMp4, captionsUrl: soilPrinciplesVtt, blocks: soilPrinciplesTimings.blocks },
  "cover-crops-tillage": { videoUrl: coverMp4, captionsUrl: coverVtt, blocks: coverTimings.blocks },
  "stewardship-plan": { videoUrl: stewardshipMp4, captionsUrl: stewardshipVtt, blocks: stewardshipTimings.blocks },
  "test-measure-improve": { videoUrl: testMeasureMp4, captionsUrl: testMeasureVtt, blocks: testMeasureTimings.blocks },
};
