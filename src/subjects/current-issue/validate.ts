/**
 * Current Issue records validator — build-time check, run from prebuild.
 * Thin wrapper: the checks live once in ../kit/validate-helpers.ts
 * (validateSubjectRecords); this file names the records + schema.
 */
import { resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { validateSubjectRecords } from "../kit/validate-helpers.ts";
import { CURRENT_ISSUE_RECORDS, SubjectItemSchema } from "./items.ts";

export function validateCurrentIssueRecords(records: readonly unknown[]): void {
  validateSubjectRecords(records, SubjectItemSchema);
}

const isMain =
  process.argv[1] !== undefined &&
  resolve(process.argv[1]) === fileURLToPath(import.meta.url);

if (isMain) {
  try {
    validateCurrentIssueRecords(CURRENT_ISSUE_RECORDS);
    console.log(`current-issue records: ${CURRENT_ISSUE_RECORDS.length} valid`);
  } catch (error) {
    console.error(error instanceof Error ? error.message : String(error));
    process.exitCode = 1;
  }
}
