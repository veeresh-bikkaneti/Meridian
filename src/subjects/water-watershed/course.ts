/**
 * Water course order — lessons 1 to 7, tiers beginner to master.
 * Pure data shaping over records and lessons; no I/O, no UI.
 */
import { WATER_WATERSHED_RECORDS } from "./items.ts";
import { WATER_LESSONS, type Tier, type WaterLesson } from "./lessons.ts";

export const TIER_ORDER: readonly Tier[] = ["beginner", "explorer", "field-ready", "master"];
export const TIER_LABELS: Record<Tier, string> = {
  beginner: "Beginner", explorer: "Explorer", "field-ready": "Field-ready", master: "Master",
};

export interface CourseStep {
  lesson: WaterLesson;
  tier: Tier;
  questionIds: string[];
}

/** Linear course: every lesson in order, tiers in ladder order inside it. */
export function courseSteps(): CourseStep[] {
  const steps: CourseStep[] = [];
  for (const lesson of [...WATER_LESSONS].sort((a, b) => a.topic - b.topic)) {
    for (const tier of TIER_ORDER) {
      const questionIds = WATER_WATERSHED_RECORDS
        .filter((r) => r.lessonId === lesson.id && r.tier === tier)
        .map((r) => r.id);
      if (questionIds.length > 0) steps.push({ lesson, tier, questionIds });
    }
  }
  return steps;
}

/**
 * Cumulative coverage: a question may use only concepts taught in its
 * own lesson or an earlier lesson. Returns problems, empty when clean.
 */
export function cumulativeCoverageProblems(): string[] {
  const problems: string[] = [];
  const taught = new Set<string>();
  for (const lesson of [...WATER_LESSONS].sort((a, b) => a.topic - b.topic)) {
    for (const concept of lesson.covers) taught.add(concept);
    for (const record of WATER_WATERSHED_RECORDS.filter((r) => r.lessonId === lesson.id)) {
      for (const concept of record.taughtConcepts ?? []) {
        if (!taught.has(concept)) {
          problems.push(`${record.id}: concept "${concept}" not taught by ${lesson.id} or earlier`);
        }
      }
    }
  }
  return problems;
}

export function questionsFor(lessonId: string, tier: Tier) {
  return WATER_WATERSHED_RECORDS.filter((r) => r.lessonId === lessonId && r.tier === tier);
}
