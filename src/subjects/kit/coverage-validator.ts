/**
 * Coverage validator (prompt 07, integrator-owned shared file).
 *
 * One concern: prove, from data alone, that every Envirothon puzzle
 * tests only what its lesson taught (teach-first), carries an official
 * citation, and cannot go live UNVERIFIED. "Live" is fail-closed:
 * released !== false is dealt to a child (absent released included),
 * so a live puzzle needs BOTH its own and its lesson's educator
 * verdict VERIFIED. Unknown fields on a record are rejected, never
 * stripped (COPPA). Pure functions — no I/O, no network, no storage —
 * so station validators and CI call it the same way. Returns every
 * problem found; assertCoverage throws on any.
 */
import {
  CoverageFieldsSchema,
  LessonSchema,
  type Lesson,
} from "./lesson-schema.ts";
import { SubjectItemSchema } from "./subject-item.ts";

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

/**
 * Unknown-key allowlists (finding: SubjectItem was a plain object, so
 * a childName field was silently stripped). The record allowlist is
 * derived from SubjectItemSchema.shape — one source of truth — plus
 * the validator-only plate slice. Nested slices this validator reads
 * (answer, plate, media, standard, provenance) are checked the same
 * way; source is already .strict() in lesson-schema.ts.
 */
const RECORD_KEYS = new Set([...Object.keys(SubjectItemSchema.shape), "plate"]);
const ANSWER_KEYS = new Set([
  "prompt", "choices", "correct", "derivation", "value", "kind", "followUp",
]);
const NESTED_KEYS: Readonly<Record<string, ReadonlySet<string>>> = {
  plate: new Set(["alt", "bytes"]),
  standard: new Set(["code", "source"]),
  provenance: new Set(["source", "verifiedOn"]),
};
const MEDIA_KEYS = new Set(["id", "kind", "revealsAnswer"]);

function unknownKeyProblems(id: string, record: CoverageRecord): string[] {
  const problems: string[] = [];
  const check = (label: string, value: unknown, allowed: ReadonlySet<string>): void => {
    if (value === null || typeof value !== "object" || Array.isArray(value)) return;
    for (const key of Object.keys(value)) {
      if (!allowed.has(key)) {
        problems.push(
          `${id}: unknown field "${label}${key}" — Envirothon records reject extra fields (no personal data)`,
        );
      }
    }
  };
  check("", record, RECORD_KEYS);
  check("answer.", record.answer, ANSWER_KEYS);
  check(
    "answer.followUp.",
    (record.answer as { followUp?: unknown } | undefined)?.followUp,
    ANSWER_KEYS,
  );
  const raw = record as unknown as Record<string, unknown>;
  for (const [field, allowed] of Object.entries(NESTED_KEYS)) {
    check(`${field}.`, raw[field], allowed);
  }
  if (Array.isArray(raw.media)) {
    raw.media.forEach((item, i) => check(`media[${i}].`, item, MEDIA_KEYS));
  }
  return problems;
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
    problems.push(...unknownKeyProblems(id, record));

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

    // Fail-closed live gate: absent released is dealt (subject-item.ts),
    // so anything except an explicit false is live and must be VERIFIED
    // — the puzzle AND the lesson it tests from.
    const live = record.released !== false;
    if (live && educatorVerdict !== "VERIFIED") {
      problems.push(
        `${id}: live puzzle (released !== false) is ${educatorVerdict} — educator gate before flip`,
      );
    }
    if (live && lesson && lesson.educatorVerdict !== "VERIFIED") {
      problems.push(
        `${id}: live puzzle lesson ${lessonId} is ${lesson.educatorVerdict} — lesson educator gate before flip`,
      );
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
