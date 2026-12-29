/**
 * Lesson films and recorded narration wired into the lesson
 * card (dark station). All seven Field Plan topics have a film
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
import stateMp4 from "./media/state-problem.mp4";
import stateMp3 from "./media/state-problem.mp3";
import stateVtt from "./media/state-problem.vtt?url";
import stateTimings from "./media/state-problem.timings.json";
import gatherMp4 from "./media/gather-evidence.mp4";
import gatherMp3 from "./media/gather-evidence.mp3";
import gatherVtt from "./media/gather-evidence.vtt?url";
import gatherTimings from "./media/gather-evidence.timings.json";
import compareMp4 from "./media/compare-alternatives.mp4";
import compareMp3 from "./media/compare-alternatives.mp3";
import compareVtt from "./media/compare-alternatives.vtt?url";
import compareTimings from "./media/compare-alternatives.timings.json";
import budgetMp4 from "./media/budget-timeline.mp4";
import budgetMp3 from "./media/budget-timeline.mp3";
import budgetVtt from "./media/budget-timeline.vtt?url";
import budgetTimings from "./media/budget-timeline.timings.json";
import teamMp4 from "./media/team-talk.mp4";
import teamMp3 from "./media/team-talk.mp3";
import teamVtt from "./media/team-talk.vtt?url";
import teamTimings from "./media/team-talk.timings.json";
import presentMp4 from "./media/present-clearly.mp4";
import presentMp3 from "./media/present-clearly.mp3";
import presentVtt from "./media/present-clearly.vtt?url";
import presentTimings from "./media/present-clearly.timings.json";
import judgesMp4 from "./media/judges-limits.mp4";
import judgesMp3 from "./media/judges-limits.mp3";
import judgesVtt from "./media/judges-limits.vtt?url";
import judgesTimings from "./media/judges-limits.timings.json";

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
  "state-problem": { videoUrl: stateMp4, audioUrl: stateMp3, captionsUrl: stateVtt, duration: stateTimings.duration, blocks: stateTimings.blocks },
  "gather-evidence": { videoUrl: gatherMp4, audioUrl: gatherMp3, captionsUrl: gatherVtt, duration: gatherTimings.duration, blocks: gatherTimings.blocks },
  "compare-alternatives": { videoUrl: compareMp4, audioUrl: compareMp3, captionsUrl: compareVtt, duration: compareTimings.duration, blocks: compareTimings.blocks },
  "budget-timeline": { videoUrl: budgetMp4, audioUrl: budgetMp3, captionsUrl: budgetVtt, duration: budgetTimings.duration, blocks: budgetTimings.blocks },
  "team-talk": { videoUrl: teamMp4, audioUrl: teamMp3, captionsUrl: teamVtt, duration: teamTimings.duration, blocks: teamTimings.blocks },
  "present-clearly": { videoUrl: presentMp4, audioUrl: presentMp3, captionsUrl: presentVtt, duration: presentTimings.duration, blocks: presentTimings.blocks },
  "judges-limits": { videoUrl: judgesMp4, audioUrl: judgesMp3, captionsUrl: judgesVtt, duration: judgesTimings.duration, blocks: judgesTimings.blocks },
};

export const PILOT_FILM_MEDIA: Record<string, LessonFilmMedia> = Object.fromEntries(
  Object.entries(NARRATION_MEDIA).map(([slug, media]) => [
    slug,
    { videoUrl: media.videoUrl, captionsUrl: media.captionsUrl, blocks: media.blocks },
  ]),
);
