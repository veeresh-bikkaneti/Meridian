/**
 * Field Plan validator: record schema + strict station-local
 * coverage check. field-plan is not yet in the shared station
 * enum (integrator request, prompt 07), so coverage fields live
 * in curriculum/coverage-map.ts and are checked here with the
 * same rules the shared validator applies: every record has a
 * lesson, taught concepts are covered, dark records stay dark.
 */
import { resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { validateSubjectRecords } from "../kit/validate-helpers.ts";
import { FIELD_PLAN_RECORDS, SubjectItemSchema } from "./items.ts";
import { FIELD_PLAN_LESSONS } from "./curriculum/topics.ts";
import { FIELD_PLAN_COVERAGE } from "./curriculum/coverage-map.ts";

export function validateFieldPlanRecords(records: readonly unknown[]): void {
  validateSubjectRecords(records, SubjectItemSchema);
}
export function fieldPlanCoverageProblems(): string[] {
  const problems: string[] = [];
  const lessonById = new Map(FIELD_PLAN_LESSONS.map((l) => [l.id, l]));
  const entryById = new Map(FIELD_PLAN_COVERAGE.map((e) => [e.id, e]));
  if (FIELD_PLAN_COVERAGE.length !== FIELD_PLAN_RECORDS.length) {
    problems.push("coverage map size != record count");
  }
  for (const record of FIELD_PLAN_RECORDS) {
    const entry = entryById.get(record.id);
    if (!entry) { problems.push(`${record.id}: missing coverage entry`); continue; }
    if (record.released !== false || entry.released !== false) {
      problems.push(`${record.id}: must stay dark (released: false)`);
    }
    const lesson = lessonById.get(entry.lessonId);
    if (!lesson) { problems.push(`${record.id}: orphan lessonId ${entry.lessonId}`); continue; }
    if (lesson.topicId !== entry.topicId) problems.push(`${record.id}: topic mismatch`);
    for (const concept of entry.taughtConcepts) {
      if (!lesson.covers.includes(concept)) {
        problems.push(`${record.id}: untaught concept "${concept}"`);
      }
    }
    if (!/^[0-9a-f]{64}$/.test(entry.contentHash)) problems.push(`${record.id}: bad contentHash`);
  }
  return problems;
}
export function validateFieldPlanCoverage(): void {
  const problems = fieldPlanCoverageProblems();
  if (problems.length > 0) throw new Error(`field-plan coverage failed:\n- ${problems.join("\n- ")}`);
}
const isMain =
  process.argv[1] !== undefined &&
  resolve(process.argv[1]) === fileURLToPath(import.meta.url);
if (isMain) {
  try {
    validateFieldPlanRecords(FIELD_PLAN_RECORDS);
    validateFieldPlanCoverage();
    console.log(`field-plan records: ${FIELD_PLAN_RECORDS.length} valid, local coverage ok (shared schema blocked: integrator)`);
  } catch (error) {
    console.error(error instanceof Error ? error.message : String(error));
    process.exitCode = 1;
  }
}
