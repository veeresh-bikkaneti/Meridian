/** Prompt v3 pilot (owner 2026-12-29): ONE hardest Soil topic
 * first — texture-feel (hands-on ribbon test). Interim route is
 * INCOMPLETE, never PASS/READY, and carries no lip-sync claim.
 * Remaining topics wait for owner quality approval of this pilot.
 * Quick-take bullets reuse the lesson's own covers labels (no new
 * facts); the full lesson below is the opt-in "read more" layer,
 * kept visible because read-along highlighting must stay on
 * screen while narration plays. */
import { SOIL_LESSONS } from "./topics.ts";
import { SOIL_QUIZ_MAP } from "./quiz-map.ts";

export const SOIL_PILOT_TOPIC_ID = "soil:texture-feel";
export const SOIL_PILOT_STATUS =
  "INCOMPLETE — texture-feel true-motion, face-morph check 2026-12-29 sampled frames faces consistent human no morph; voiceover without lip-sync, lip-sync redo queued under locked-reference + frame face-consistency QA gate, no pilot pass";

export function soilPilotQuickTake(): string[] {
  const lesson = SOIL_LESSONS.find((l) => l.topicId === SOIL_PILOT_TOPIC_ID)!;
  return lesson.covers.slice(0, 5).map((c) => c.label);
}

/** taught_in traceability: every pilot quiz item maps each taught
 * concept to the lesson segment that teaches it; an unmapped
 * concept throws so the build/test fails, never silently passes. */
export function taughtIn(topicId: string, taughtConcepts: string[]): string[] {
  const lesson = SOIL_LESSONS.find((l) => l.topicId === topicId);
  if (!lesson) throw new Error(`taught_in: no lesson for ${topicId}`);
  return taughtConcepts.map((concept) => {
    if (!lesson.covers.some((c) => c.concept === concept)) {
      throw new Error(`taught_in: ${concept} not taught in ${topicId}`);
    }
    return `${topicId}/covers/${concept}`;
  });
}

export function soilPilotTaughtIn(): { itemId: string; taught_in: string[] }[] {
  return SOIL_QUIZ_MAP.filter((q) => q.topicId === SOIL_PILOT_TOPIC_ID)
    .map((q) => ({ itemId: q.itemId, taught_in: taughtIn(q.topicId, q.taughtConcepts) }));
}
