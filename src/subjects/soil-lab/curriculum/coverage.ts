/** Teach-first gate: kit coverage validator (schema v1) plus the
 * Soil counts and vocabulary-in-teach-text checks. Pure, no I/O. */
import { coverageProblems } from "../../kit/coverage-validator.ts";
import type { Lesson } from "../../kit/lesson-schema.ts";
import type { SubjectItem } from "../../kit/subject-item.ts";
import { SOIL_LESSON_RECORDS } from "./lessons.ts";
import type { QuizMapEntry, SoilLesson } from "./types.ts";

export function validateSoilCoverage(
  lessons: readonly SoilLesson[],
  quizMap: readonly QuizMapEntry[],
): void {
  const byTopic = new Map(lessons.map((l) => [l.topicId, l]));
  const counts = new Map<string, number>();
  for (const entry of quizMap) {
    const lesson = byTopic.get(entry.topicId);
    if (!lesson) throw new Error(`${entry.itemId}: no lesson for topic ${entry.topicId}`);
    if (entry.lessonId !== `soil-lesson:${entry.topicId.replace("soil:", "")}`) {
      throw new Error(`${entry.itemId}: lessonId ${entry.lessonId} does not match its topic lesson`);
    }
    if (!lesson.guidedPractice.prompt) throw new Error(`${entry.topicId}: quiz without guided practice`);
    const covered = new Set(lesson.covers.map((c) => c.concept));
    for (const concept of entry.taughtConcepts) {
      if (!covered.has(concept)) throw new Error(`${entry.itemId}: untaught concept "${concept}" not in lesson covers`);
    }
    if (entry.taughtConcepts.length === 0) throw new Error(`${entry.itemId}: no taughtConcepts`);
    counts.set(entry.topicId, (counts.get(entry.topicId) ?? 0) + 1);
  }
  for (const lesson of lessons) {
    const n = counts.get(lesson.topicId) ?? 0;
    if (n !== 10) throw new Error(`${lesson.topicId}: expected 10 puzzles, found ${n}`);
    if (lesson.covers.length === 0) throw new Error(`${lesson.topicId}: empty covers checklist`);
    if (lesson.vocabulary.length === 0) throw new Error(`${lesson.topicId}: no vocabulary taught`);
    const teachText = [lesson.title, lesson.story, lesson.demo, lesson.workedExample,
      lesson.guidedPractice.prompt, lesson.guidedPractice.hint, lesson.guidedPractice.answer,
      ...lesson.covers.map((c) => c.label)].join(" ").toLowerCase();
    for (const { term } of lesson.vocabulary) {
      if (!teachText.includes(term.toLowerCase())) {
        throw new Error(`${lesson.topicId}: vocabulary term "${term}" not used in lesson text`);
      }
    }
  }
  if (quizMap.length !== 70) throw new Error(`soil station: expected 70 puzzles, found ${quizMap.length}`);
  const seen = new Set<string>();
  for (const entry of quizMap) {
    if (seen.has(entry.itemId)) throw new Error(`${entry.itemId}: duplicate quiz-map entry`);
    seen.add(entry.itemId);
  }
}

/** Schema-v1 problems for the shipped records + lessons (kit gate). */
export function soilSchemaProblems(
  records: readonly SubjectItem[],
  lessons: readonly Lesson[] = SOIL_LESSON_RECORDS,
): string[] {
  return coverageProblems(records, lessons);
}
