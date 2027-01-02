/**
 * Lesson films and recorded narration wired into the lesson
 * card (dark station). All seven Current Issue topics have a film
 * and one approved recorded narration file; the narration is
 * kept as recorded and never regenerated. Block timings are
 * measured per narration block, and every block carries word
 * timings from forced alignment of the approved audio to the
 * exact script — measured, never interpolated word guesses.
 * The resumable player controls (play/pause,
 * resume per topic, read-from-paragraph, fast-forward, word
 * highlighting) arrive through the shared narration player
 * after #975 lands; this registry is the station data that
 * player consumes, and PILOT_FILM_MEDIA below is derived
 * from it so the lesson card plays the same media today.
 */
import type { LessonFilmMedia } from "../../../components/ui/envirothon-lesson-card.tsx";
import healthyMp4 from "./media/healthy-soil.mp4";
import healthyMp3 from "./media/healthy-soil.mp3";
import healthyVtt from "./media/healthy-soil.vtt?url";
import healthyTimings from "./media/healthy-soil.timings.json";
import livingMp4 from "./media/living-soil.mp4";
import livingMp3 from "./media/living-soil.mp3";
import livingVtt from "./media/living-soil.vtt?url";
import livingTimings from "./media/living-soil.timings.json";
import waterMp4 from "./media/water-nutrients-runoff.mp4";
import waterMp3 from "./media/water-nutrients-runoff.mp3";
import waterVtt from "./media/water-nutrients-runoff.vtt?url";
import waterTimings from "./media/water-nutrients-runoff.timings.json";
import soilPrinciplesMp4 from "./media/soil-principles.mp4";
import soilPrinciplesMp3 from "./media/soil-principles.mp3";
import soilPrinciplesVtt from "./media/soil-principles.vtt?url";
import soilPrinciplesTimings from "./media/soil-principles.timings.json";
import coverMp4 from "./media/cover-crops-tillage.mp4";
import coverMp3 from "./media/cover-crops-tillage.mp3";
import coverVtt from "./media/cover-crops-tillage.vtt?url";
import coverTimings from "./media/cover-crops-tillage.timings.json";
import stewardshipMp4 from "./media/stewardship-plan.mp4";
import stewardshipMp3 from "./media/stewardship-plan.mp3";
import stewardshipVtt from "./media/stewardship-plan.vtt?url";
import stewardshipTimings from "./media/stewardship-plan.timings.json";
import testMeasureMp4 from "./media/test-measure-improve.mp4";
import testMeasureMp3 from "./media/test-measure-improve.mp3";
import testMeasureVtt from "./media/test-measure-improve.vtt?url";
import testMeasureTimings from "./media/test-measure-improve.timings.json";

/** One topic's recorded narration: audio, captions, timings. */
export interface LessonNarrationMedia extends LessonFilmMedia {
  /** Approved recorded narration for this topic (kept as-is). */
  audioUrl: string;
  /** Measured narration duration in seconds. */
  duration: number;
  /** Measured narration blocks with their spoken text. */
  blocks: {
    text: string;
    start: number;
    end: number;
    /** Forced-aligned word timings for read-along highlighting. */
    words: { text: string; start: number; end: number }[];
  }[];
}

export const NARRATION_MEDIA: Record<string, LessonNarrationMedia> = {
  "healthy-soil": { videoUrl: healthyMp4, audioUrl: healthyMp3, captionsUrl: healthyVtt, duration: healthyTimings.duration, blocks: healthyTimings.blocks },
  "living-soil": { videoUrl: livingMp4, audioUrl: livingMp3, captionsUrl: livingVtt, duration: livingTimings.duration, blocks: livingTimings.blocks },
  "water-nutrients-runoff": { videoUrl: waterMp4, audioUrl: waterMp3, captionsUrl: waterVtt, duration: waterTimings.duration, blocks: waterTimings.blocks },
  "soil-principles": { videoUrl: soilPrinciplesMp4, audioUrl: soilPrinciplesMp3, captionsUrl: soilPrinciplesVtt, duration: soilPrinciplesTimings.duration, blocks: soilPrinciplesTimings.blocks },
  "cover-crops-tillage": { videoUrl: coverMp4, audioUrl: coverMp3, captionsUrl: coverVtt, duration: coverTimings.duration, blocks: coverTimings.blocks },
  "stewardship-plan": { videoUrl: stewardshipMp4, audioUrl: stewardshipMp3, captionsUrl: stewardshipVtt, duration: stewardshipTimings.duration, blocks: stewardshipTimings.blocks },
  "test-measure-improve": { videoUrl: testMeasureMp4, audioUrl: testMeasureMp3, captionsUrl: testMeasureVtt, duration: testMeasureTimings.duration, blocks: testMeasureTimings.blocks },
};

export const PILOT_FILM_MEDIA: Record<string, LessonFilmMedia> = Object.fromEntries(
  Object.entries(NARRATION_MEDIA).map(([slug, media]) => [
    slug,
    { videoUrl: media.videoUrl, captionsUrl: media.captionsUrl, blocks: media.blocks },
  ]),
);
