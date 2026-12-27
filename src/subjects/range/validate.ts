/**
 * Range coverage gate. Pure aside from the data it reads.
 * The build does not call this file yet; the station tests do.
 */
import { coverageProblems } from "../kit/coverage-validator.ts";
import { SubjectItemSchema } from "../kit/subject-item.ts";
import { findGiveaway } from "../kit/validate-helpers.ts";
import { RANGE_LESSONS } from "./lessons.ts";
import { RANGE_RECORDS } from "./items.ts";
import { RANGE_PLATES } from "./plates.ts";
import type { Lesson } from "../kit/lesson-schema.ts";
import type { SubjectItem } from "../kit/subject-item.ts";

export const AUDIT_LEAK = /https?:\/\/|\[(?:High|Moderate|Low|Inferred|Tested)\b/i;

const TIERS = ["beginner", "explorer", "field-ready", "master"] as const;
const EXPECTED = { beginner: 3, explorer: 3, "field-ready": 2, master: 2 };

export interface PlateSlice {
  alt: string;
  bytes: number;
}

export function playerStrings(record: SubjectItem): string[] {
  return [
    record.objective,
    record.why,
    record.answer.prompt,
    record.answer.correct,
    record.answer.derivation,
    ...record.answer.choices,
  ];
}

export function balanceProblems(
  records: readonly { id: string; topicId?: string; answer?: { choices?: string[]; correct?: string } }[],
  keyOf: (record: { topicId?: string }) => string,
): string[] {
  const buckets = new Map<string, number[]>();
  for (const record of records) {
    const choices = record.answer?.choices ?? [];
    const at = record.answer?.correct ? choices.indexOf(record.answer.correct) : -1;
    if (choices.length < 2 || at < 0) continue;
    const key = keyOf(record);
    const list = buckets.get(key) ?? [];
    list.push(at);
    buckets.set(key, list);
  }
  const problems: string[] = [];
  for (const [key, list] of buckets) {
    if (list.length < 8) continue;
    const counts = new Map<number, number>();
    for (const pos of list) counts.set(pos, (counts.get(pos) ?? 0) + 1);
    for (const [pos, n] of counts) {
      if (n / list.length > 0.6) {
        problems.push(`${key}: answer balance position ${pos} holds ${n}/${list.length}`);
      }
    }
  }
  return problems;
}

export function problemsFor(
  records: readonly SubjectItem[],
  lessons: readonly Lesson[],
  plates: ReadonlyMap<string, PlateSlice>,
): string[] {
  const problems: string[] = [];
  if (records.length !== 70) problems.push(`expected 70 records, found ${records.length}`);
  if (lessons.length !== 7) problems.push(`expected 7 lessons, found ${lessons.length}`);
  const seen = new Set<string>();
  const views = records.map((record) => {
    const parsed = SubjectItemSchema.safeParse(record);
    if (!parsed.success) problems.push(`${record.id}: schema ${parsed.error.issues[0]?.message ?? "invalid"}`);
    if (seen.has(record.id)) problems.push(`${record.id}: duplicate id`);
    seen.add(record.id);
    if (record.released !== false) problems.push(`${record.id}: released must be false`);
    const leak = playerStrings(record).find((text) => AUDIT_LEAK.test(text));
    if (leak) problems.push(`${record.id}: player text leaks audit material`);
    const give = findGiveaway(record.why, record.answer);
    if (give) problems.push(`${record.id}: lead gives away ${give}`);
    const plate = plates.get(record.id);
    return { ...record, plate: plate ? { alt: plate.alt, bytes: plate.bytes } : { alt: "", bytes: 0 } };
  });
  const byTopic = new Map<string, SubjectItem[]>();
  for (const record of records) {
    const list = byTopic.get(record.topicId ?? "") ?? [];
    list.push(record);
    byTopic.set(record.topicId ?? "", list);
  }
  if (byTopic.size !== 7) problems.push(`expected 7 topics, found ${byTopic.size}`);
  for (const [topicId, list] of byTopic) {
    if (list.length !== 10) problems.push(`${topicId}: expected 10 records, found ${list.length}`);
    for (const tier of TIERS) {
      const n = list.filter((record) => record.tier === tier).length;
      if (n !== EXPECTED[tier]) problems.push(`${topicId}: ${tier} count ${n}`);
    }
  }
  problems.push(...coverageProblems(views, lessons));
  problems.push(...balanceProblems(records, (record) => record.topicId ?? "station"));
  problems.push(...balanceProblems(records, () => "station"));
  return problems;
}

export function rangeProblems(): string[] {
  const plates = new Map(RANGE_PLATES.map((plate) => [plate.id, { alt: plate.alt, bytes: plate.bytes }]));
  return problemsFor(RANGE_RECORDS, RANGE_LESSONS, plates);
}

if (process.argv[1]?.endsWith("validate.ts")) {
  const problems = rangeProblems();
  if (problems.length > 0) {
    console.error(problems.join("\n"));
    process.exit(1);
  }
  console.log("range validate: 70 records, 7 lessons, coverage clear");
}
