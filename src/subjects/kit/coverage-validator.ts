/**
 * Coverage validator (prompt 07, integrator-owned shared file).
 *
 * One concern: prove, from data alone, that every Envirothon puzzle
 * tests only what its lesson taught (teach-first), carries an official
 * citation, and cannot go live UNVERIFIED. Pure functions — no I/O, no
 * network, no storage — so station validators and CI call it the same
 * way. Returns every problem found; assertCoverage throws on any.
 */
import {
  CoverageFieldsSchema,
  LessonSchema,
  type Lesson,
} from "./lesson-schema.ts";

/** The slice of a puzzle record this validator reads (structural). */
export interface CoverageRecord {
  id: string;
  released?: boolean;
  topicId?: unknown;
  tier?: unknown;
  lessonId?: unknown;
  taughtConcepts?: unknown;
  source?: unknown;
  educatorVerdict?: unknown;
  contentHash?: unknown;
  answer?: { choices?: string[]; correct?: string; kind?: string };
  plate?: { alt?: unknown; bytes?: unknown };
}

/** Plate budget: painted storybook plate, lazy, alt text required. */
export const PLATE_MIN_BYTES = 10_000;
export const PLATE_MAX_BYTES = 80_000;
/** Answer-balance: no correct-choice position may dominate a topic. */
export const ANSWER_BALANCE_MIN_SAMPLE = 8;
export const ANSWER_BALANCE_MAX_SHARE = 0.6;

export function coverageProblems(
  records: readonly CoverageRecord[],
  lessons: readonly unknown[],
): string[] {
  const problems: string[] = [];
  const lessonById = new Map<string, Lesson>();
  for (const raw of lessons) {
    const parsed = LessonSchema.safeParse(raw);
    if (!parsed.success) {
      const id = (raw as { id?: string })?.id ?? "(missing lesson id)";
      problems.push(`${id}: invalid lesson — ${parsed.error.issues[0]?.message ?? "schema"}`);
      continue;
    }
    if (lessonById.has(parsed.data.id)) problems.push(`${parsed.data.id}: duplicate lesson id`);
    lessonById.set(parsed.data.id, parsed.data);
  }

  const seen = new Set<string>();
  const positions = new Map<string, number[]>();
  for (const record of records) {
    const id = record.id ?? "(missing id)";
    if (seen.has(id)) problems.push(`${id}: duplicate id`);
    seen.add(id);

    const coverage = CoverageFieldsSchema.safeParse(record);
    if (!coverage.success) {
      problems.push(
        `${id}: missing/invalid coverage fields — ${coverage.error.issues
          .map((i) => `${i.path.join(".")}: ${i.message}`)
          .join("; ")}`,
      );
      continue;
    }
    const { topicId, lessonId, taughtConcepts, educatorVerdict } = coverage.data;

    const lesson = lessonById.get(lessonId);
    if (!lesson) {
      problems.push(`${id}: orphan — lessonId "${lessonId}" has no lesson (quiz before lesson)`);
    } else {
      if (lesson.topicId !== topicId) {
        problems.push(`${id}: topicId "${topicId}" != lesson topic "${lesson.topicId}"`);
      }
      for (const concept of taughtConcepts) {
        if (!lesson.covers.includes(concept)) {
          problems.push(`${id}: untaught concept "${concept}" not in lesson ${lessonId} covers[]`);
        }
      }
    }

    if (record.released === true && educatorVerdict !== "VERIFIED") {
      problems.push(`${id}: released puzzle is ${educatorVerdict} — educator gate before flip`);
    }

    if (record.plate !== undefined) {
      const { alt, bytes } = record.plate;
      if (typeof alt !== "string" || alt.trim().length < 8) {
        problems.push(`${id}: plate alt text missing or too short`);
      }
      if (typeof bytes !== "number" || bytes < PLATE_MIN_BYTES || bytes > PLATE_MAX_BYTES) {
        problems.push(`${id}: plate bytes ${String(bytes)} outside ${PLATE_MIN_BYTES}-${PLATE_MAX_BYTES}`);
      }
    }

    const choices = record.answer?.choices ?? [];
    const correctAt = record.answer?.correct ? choices.indexOf(record.answer.correct) : -1;
    if (choices.length > 1 && correctAt >= 0) {
      const key = `${topicId}|${coverage.data.tier}`;
      const list = positions.get(key) ?? [];
      list.push(correctAt);
      positions.set(key, list);
    }
  }

  for (const [key, list] of positions) {
    if (list.length < ANSWER_BALANCE_MIN_SAMPLE) continue;
    const counts = new Map<number, number>();
    for (const p of list) counts.set(p, (counts.get(p) ?? 0) + 1);
    for (const [pos, n] of counts) {
      if (n / list.length > ANSWER_BALANCE_MAX_SHARE) {
        problems.push(
          `${key}: answer balance — position ${pos} holds ${n}/${list.length} correct answers`,
        );
      }
    }
  }
  return problems;
}

export function assertCoverage(
  records: readonly CoverageRecord[],
  lessons: readonly unknown[],
): void {
  const problems = coverageProblems(records, lessons);
  if (problems.length > 0) {
    throw new Error(`coverage validation failed:\n- ${problems.join("\n- ")}`);
  }
}
