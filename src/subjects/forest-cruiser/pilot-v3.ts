/** Prompt v3 pilot (owner 2026-12-29): ONE hardest Forest topic
 * first — basal-area-and-volume (the maths topic). Interim route
 * is INCOMPLETE, never PASS/READY, and carries no lip-sync claim.
 * Remaining topics wait for owner quality approval of this pilot.
 * Quick-take bullets reuse the lesson's own checklist (no new
 * facts); the full lesson below is the opt-in "read more" layer,
 * kept visible because read-along highlighting must stay on
 * screen while narration plays. Shared player/diagram component
 * stays consume-only from #975 — nothing forked here. */
import { FOREST_LESSONS } from "./lessons.ts";
import { FOREST_LESSON_PROSE } from "./lesson-prose.ts";
import { FOREST_CRUISER_RECORDS } from "./items.ts";

export const FOREST_PILOT_TOPIC_ID = "forest:basal-area-and-volume";
export const FOREST_PILOT_STATUS =
  "INCOMPLETE pilot — tree-height 3D true-motion segment (three 0.188.0 + gsap 3.15.1 exact pins, cleared commits 32775c9d16b0 + 5e6c35ff8eed, generation-only), locked 3D Ranger Fern + Maya rigs, mouth lip-sync to measured female narration, face-consistency QA passed; Wan face-morph and code-drawn pilots REJECTED by owner, never ship; full film still owed, no final lip-sync claim";

/** ADHD coursework layer, every topic: one-line headline (the
 * lesson hook's first sentence) + short quick-take bullets (the
 * lesson checklist). No new facts; the full prose below is the
 * opt-in read-more layer. Both layers are tap-to-listen. */
export function forestHeadline(lessonId: string): string {
  const hook = FOREST_LESSON_PROSE[lessonId]!.hook;
  const end = hook.search(/[.!?]/);
  return end >= 0 ? hook.slice(0, end + 1) : hook;
}
export function forestQuickTake(lessonId: string): string[] {
  return FOREST_LESSON_PROSE[lessonId]!.checklist.slice(0, 5);
}

export function forestPilotQuickTake(): string[] {
  const lesson = FOREST_LESSONS.find((l) => l.topicId === FOREST_PILOT_TOPIC_ID)!;
  return forestQuickTake(lesson.id);
}

/** taught_in traceability: every pilot quiz item maps each taught
 * concept to the lesson segment that teaches it; an unmapped
 * concept throws so the build/test fails, never silently passes. */
export function taughtIn(topicId: string, taughtConcepts: string[]): string[] {
  const lesson = FOREST_LESSONS.find((l) => l.topicId === topicId);
  if (!lesson) throw new Error(`taught_in: no lesson for ${topicId}`);
  return taughtConcepts.map((concept) => {
    if (!lesson.covers.includes(concept)) {
      throw new Error(`taught_in: ${concept} not taught in ${topicId}`);
    }
    return `${topicId}/covers/${concept}`;
  });
}

export function forestPilotTaughtIn(): { itemId: string; taught_in: string[] }[] {
  return FOREST_CRUISER_RECORDS.filter((r) => r.topicId === FOREST_PILOT_TOPIC_ID)
    .map((r) => ({ itemId: r.id, taught_in: taughtIn(r.topicId!, r.taughtConcepts ?? []) }));
}
