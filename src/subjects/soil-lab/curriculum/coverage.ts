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
    const teachText = [lesson.title, lesson.story, lesson.demo, ...lesson.teach, ...lesson.shortTake,
      lesson.deepDive.title, ...lesson.deepDive.paragraphs, lesson.masterNote, lesson.workedExample,
      lesson.guidedPractice.prompt, lesson.guidedPractice.hint, lesson.guidedPractice.answer,
      ...lesson.covers.map((c) => c.label)].join(" ").toLowerCase();
    for (const { term } of [...lesson.vocabulary, ...lesson.moreWords]) {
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

/** Key terms each concept must actually teach in plain words. A lesson
 * that only lists a concept id without teaching its term fails. */
export const CONCEPT_TERMS: Record<string, string[]> = {
  "formation-factors": ["climate", "parent material", "time"],
  "horizon-order": ["topsoil", "bedrock"],
  "landscape-position": ["hilltop", "hollow"],
  "particle-sizes": ["gritty", "ribbon"],
  "triangle-reading": ["triangle"],
  "parts-sum": ["100"],
  "permeability": ["permeability"],
  "mottles": ["mottles"],
  "drainage-classes": ["poorly drained"],
  "ph-steps": ["ten times"],
  "lime": ["lime"],
  "erosion-types": ["sheet erosion", "gullies"],
  "contour-terraces": ["terraces", "contour"],
  "buffer-strips": ["buffer"],
  "subclass-letters": ["erosion is the main hazard", "water in or on the soil"],
  "suitability": ["septic"],
  "prime-farmland": ["prime farmland"],
  "web-soil-survey": ["web soil survey"],
  "site-evaluation": ["auger"],
  "soil-orders": ["soil orders", "mollisols"],
  "npk-nutrients": ["nitrogen (n)", "phosphorus (p)", "potassium (k)"],
  "nitrogen-cycle": ["nitrogen cycle", "nitrate"],
  "carbon-cycle": ["carbon cycle", "carbon dioxide"],
  "cation-exchange": ["cation exchange capacity (cec)"],
  "roman-classes": ["roman numerals i to viii"],
};
export function untaughtTermProblems(lessons: readonly SoilLesson[]): string[] {
  const problems: string[] = [];
  for (const lesson of lessons) {
    const text = [lesson.story, lesson.demo, ...lesson.teach, ...lesson.shortTake, lesson.deepDive.title, ...lesson.deepDive.paragraphs, lesson.masterNote].join(" ").toLowerCase();
    for (const { concept } of lesson.covers)
      for (const term of CONCEPT_TERMS[concept] ?? [])
        if (!text.includes(term)) problems.push(`${lesson.topicId}: concept ${concept} never teaches "${term}"`);
  }
  return problems;
}
/** Learner-facing leak gate: audit tags, raw URLs, or an exact quiz
 * answer copied into a lesson example/practice all fail. */
export function learnerTextProblems(
  lessons: readonly SoilLesson[],
  records: readonly SubjectItem[],
): string[] {
  const problems: string[] = [];
  for (const lesson of lessons) {
    const all = [lesson.title, lesson.story, lesson.demo, ...lesson.teach, ...lesson.shortTake,
      lesson.deepDive.title, ...lesson.deepDive.paragraphs, lesson.masterNote, lesson.workedExample,
      lesson.guidedPractice.prompt, lesson.guidedPractice.hint, lesson.guidedPractice.answer,
      ...lesson.covers.map((c) => c.label),
      ...[...lesson.vocabulary, ...lesson.moreWords].flatMap((v) => [v.term, v.plain])].join(" ");
    if (/https?:\/\//.test(all)) problems.push(`${lesson.topicId}: raw URL in learner text`);
    if (/\[(High|Moderate|Low|Inferred|Tested)/.test(all)) problems.push(`${lesson.topicId}: audit tag in learner text`);
    const examples = `${lesson.workedExample} ${lesson.guidedPractice.prompt}`.toLowerCase();
    for (const r of records.filter((x) => x.topicId === lesson.topicId)) {
      const answer = r.answer.correct.toLowerCase();
      if (answer.length > 12 && examples.includes(answer))
        problems.push(`${lesson.topicId}: example leaks exact answer for ${r.id}`);
    }
  }
  return problems;
}
