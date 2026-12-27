/**
 * Wildlife records validator — build-time check, run from
 * prebuild. Shared record checks plus the kit coverage
 * validator (teach-first: every puzzle tests only concepts
 * its lesson covers, plate alt/bytes inside budget, dark
 * records explicit). Plate alt/bytes join only in the
 * validator input; the strict record schema has no plate.
 */
import { resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { validateSubjectRecords } from "../kit/validate-helpers.ts";
import { assertCoverage } from "../kit/coverage-validator.ts";
import { WILDLIFE_RECORDS, SubjectItemSchema } from "./items.ts";
import { WILDLIFE_LESSONS } from "./lessons.ts";
import { clueSceneFor } from "./scenes.ts";

export function validateWildlifeRecords(records: readonly unknown[]): void {
  validateSubjectRecords(records, SubjectItemSchema);
}

export function validateWildlifeCoverage(): void {
  const withPlates = WILDLIFE_RECORDS.map((record) => {
    const scene = clueSceneFor(record.id);
    return scene
      ? { ...record, plate: { alt: scene.alt, bytes: scene.bytes } }
      : { ...record };
  });
  assertCoverage(withPlates, WILDLIFE_LESSONS);
  for (const record of WILDLIFE_RECORDS) {
    if (record.released !== false) {
      throw new Error(`${record.id}: released must be explicitly false while dark`);
    }
    if (!clueSceneFor(record.id)) {
      throw new Error(`${record.id}: missing storybook plate`);
    }
  }
}

const isMain =
  process.argv[1] !== undefined &&
  resolve(process.argv[1]) === fileURLToPath(import.meta.url);

if (isMain) {
  try {
    validateWildlifeRecords(WILDLIFE_RECORDS);
    validateWildlifeCoverage();
    console.log(
      `wildlife records: ${WILDLIFE_RECORDS.length} valid, coverage ok, all dark`,
    );
  } catch (error) {
    console.error(error instanceof Error ? error.message : String(error));
    process.exitCode = 1;
  }
}
