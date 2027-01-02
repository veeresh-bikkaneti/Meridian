/**
 * Current Issue validator: record schema + teach-first coverage
 * (assertCoverage) + yearly verification expiry (fail-closed).
 */
import { resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { validateSubjectRecords } from "../kit/validate-helpers.ts";
import { assertCoverage } from "../kit/coverage-validator.ts";
import { CURRENT_ISSUE_RECORDS, SubjectItemSchema } from "./items.ts";
import { CURRENT_ISSUE_LESSONS } from "./curriculum/topics.ts";
import { CURRENT_ISSUE_VERIFICATION, isVerificationExpired } from "./curriculum/expiry.ts";

export function validateCurrentIssueRecords(records: readonly unknown[]): void {
  validateSubjectRecords(records, SubjectItemSchema);
}
export function validateCurrentIssueCoverage(now: Date = new Date()): void {
  assertCoverage(CURRENT_ISSUE_RECORDS, CURRENT_ISSUE_LESSONS);
  if (isVerificationExpired(CURRENT_ISSUE_VERIFICATION, now)) {
    throw new Error("current-issue verification expired or missing — re-verify the annual theme");
  }
}
const isMain =
  process.argv[1] !== undefined &&
  resolve(process.argv[1]) === fileURLToPath(import.meta.url);
if (isMain) {
  try {
    validateCurrentIssueRecords(CURRENT_ISSUE_RECORDS);
    validateCurrentIssueCoverage();
    console.log(`current-issue records: ${CURRENT_ISSUE_RECORDS.length} valid, coverage ok`);
  } catch (error) {
    console.error(error instanceof Error ? error.message : String(error));
    process.exitCode = 1;
  }
}
