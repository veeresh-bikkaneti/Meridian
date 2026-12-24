/**
 * Shared subject-item contract: the one validated record shape every
 * subject's items.ts builds on, plus its two projections. Lives in
 * the kit (content layer) so sibling subjects share it without
 * reaching into another subject's internals.
 */
import { z } from "zod";
import {
  ConceptIdSchema,
  EducatorVerdictSchema,
  LADDER_TIERS,
  SourceCitationSchema,
  TopicIdSchema,
} from "./lesson-schema.ts";

const GroupSchema = z.enum(["7-10", "10-18", "18+"]);

const StandardSchema = z.union([
  z.object({ code: z.string(), source: z.string() }).strict(),
  z.literal("UNVERIFIED"),
]);

const ProvenanceSchema = z.union([
  z.literal("UNVERIFIED"),
  z
    .object({ source: z.string(), verifiedOn: z.string().regex(/^[0-9]{4}-[0-9]{2}-[0-9]{2}$/) })
    .strict(),
]);

const MediaSchema = z.array(
  z
    .object({
      id: z.string().min(1),
      kind: z.enum(["clip", "still"]),
      revealsAnswer: z.boolean(),
    })
    .strict(),
);

const answerFields = {
  prompt: z.string().min(1),
  choices: z.array(z.string()),
  correct: z.string().min(1),
  derivation: z.string().min(1),
  value: z.number().optional(),
  kind: z.enum(["choice", "number"]).optional(),
};

/**
 * Answer shape (local mirror of src/subjects/shared/answer.ts: AnswerEntry
 * — importing it from this Content file would be an upward import).
 * kind discriminates: "number" asks the player to type a number (value
 * required, choices may be empty); anything else picks from choices.
 * followUp is one level only: a follow-up has no follow-up of its own.
 */
function refineAnswer(
  answer: { kind?: "choice" | "number"; value?: number; choices: string[]; correct: string },
  ctx: z.RefinementCtx,
): void {
  if (answer.kind === "number") {
    if (answer.value === undefined) {
      ctx.addIssue({ code: "custom", message: "number answer requires value" });
    }
  } else {
    if (answer.choices.length === 0) {
      ctx.addIssue({ code: "custom", message: "choice answer requires choices" });
    }
    if (!answer.choices.includes(answer.correct)) {
      ctx.addIssue({ code: "custom", message: "correct must be one of choices" });
    }
  }
}

const AnswerBaseSchema = z.object(answerFields).strict().superRefine(refineAnswer);

export const AnswerSchema = z
  .object({ ...answerFields, followUp: z.lazy(() => AnswerBaseSchema).optional() })
  .strict()
  .superRefine(refineAnswer);

/** The one validated record shape for a subject item (contract I2 + Phase 3).
 * .strict() (owner SOC standard): an extra field on a content record —
 * a child's name, an email, a tracking id — is rejected, never silently
 * stripped and stored. coverage-validator.ts enforces the same
 * unknown-key rule for Envirothon record sets. */
export const SubjectItemSchema = z.object({
  id: z.string().min(1),
  group: GroupSchema,
  // Per-puzzle dark switch, mirroring the subject module's
  // `released` (kit/types.ts): absent or true deals the puzzle;
  // false holds the record out of every player surface while it
  // waits for educator review. Math's projections (mathUnits,
  // the answer lookup) are the readers today — screens never see
  // a dark record, and no other subject sets the field yet.
  released: z.boolean().optional(),
  objective: z.string().min(1),
  standard: StandardSchema,
  why: z.string().min(1),
  buildsOn: z.array(z.string()),
  useElsewhere: z.array(z.string()),
  answer: AnswerSchema,
  // Envirothon schema v1 freeze (prompt 07): teach-first coverage
  // fields. Optional here so pre-Envirothon subjects keep parsing;
  // kit/coverage-validator.ts makes them required for Envirothon
  // record sets. See docs/envirothon/schema-freeze.md.
  topicId: TopicIdSchema.optional(),
  tier: z.enum(LADDER_TIERS).optional(),
  lessonId: z.string().min(1).optional(),
  taughtConcepts: z.array(ConceptIdSchema).min(1).optional(),
  source: SourceCitationSchema.optional(),
  educatorVerdict: EducatorVerdictSchema.optional(),
  contentHash: z.string().regex(/^[0-9a-f]{64}$/).optional(),
  provenance: ProvenanceSchema,
  media: MediaSchema,
  leadPolicy: z.literal("answer-not-in-lead"),
}).strict();

export type SubjectItem = z.infer<typeof SubjectItemSchema>;
export type SubjectAnswer = z.infer<typeof AnswerSchema>;
export type UnitItem = Omit<
  SubjectItem,
  | "answer"
  | "provenance"
  | "media"
  | "leadPolicy"
  | "released"
  | "topicId"
  | "tier"
  | "lessonId"
  | "taughtConcepts"
  | "source"
  | "educatorVerdict"
  | "contentHash"
>;
export type AgeGroup = SubjectItem["group"];

/** Projection of a record to its UnitItem (contract I2) shape. */
export function toUnitItem(record: SubjectItem): UnitItem {
  return {
    id: record.id,
    group: record.group,
    objective: record.objective,
    standard:
      record.standard === "UNVERIFIED"
        ? "UNVERIFIED"
        : { code: record.standard.code, source: record.standard.source },
    why: record.why,
    buildsOn: [...record.buildsOn],
    useElsewhere: [...record.useElsewhere],
  };
}

/** Projection of a record's answer to the shared answer shape. */
export function toAnswerEntry(record: SubjectItem): SubjectAnswer {
  return projectAnswer(record.answer);
}

function projectAnswer(answer: SubjectAnswer): SubjectAnswer {
  const out: SubjectAnswer = {
    prompt: answer.prompt,
    choices: [...answer.choices],
    correct: answer.correct,
    derivation: answer.derivation,
  };
  if (answer.value !== undefined) out.value = answer.value;
  if (answer.kind !== undefined) out.kind = answer.kind;
  if (answer.followUp !== undefined) out.followUp = projectAnswer(answer.followUp);
  return out;
}

