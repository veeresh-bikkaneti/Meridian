/**
 * Envirothon schema v1 freeze (prompt 07, integrator-owned shared file).
 *
 * One concern: the shapes. Teach-first coverage fields every Envirothon
 * puzzle must carry (topicId / tier / lessonId / taughtConcepts), the
 * lesson record those fields point at, the official-source citation and
 * the educator verdict. Validation logic lives in coverage-validator.ts;
 * this module imports only zod, does no I/O, and is entry-neutral
 * (nothing eager-imports it — station chunks pull it in lazily).
 *
 * Security posture (owner SOC standard, 2026-12-22): schemas are
 * .strict(), so an untrusted record carrying extra fields — a child's
 * name, an email, a tracking id (COPPA) — is rejected, never stored.
 * Citations must be https; no http, no javascript: URLs reach a child.
 */
import { z } from "zod";

/** The six Envirothon stations (Nebraska adds Range to the NCF five). */
export const ENVIROTHON_STATIONS = [
  "soil",
  "water",
  "forest",
  "wildlife",
  "range",
  "current-issue",
] as const;
export type EnvirothonStation = (typeof ENVIROTHON_STATIONS)[number];

/** Beginner-to-master ladder tier (owner voice 2026-12-22). */
export const LADDER_TIERS = ["beginner", "explorer", "field-ready", "master"] as const;
export type LadderTier = (typeof LADDER_TIERS)[number];

const SLUG = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;
/** topicId: "<station>:<topic-slug>", e.g. "soil:texture-triangle". */
export const TopicIdSchema = z
  .string()
  .regex(/^(soil|water|forest|wildlife|range|current-issue):[a-z0-9]+(?:-[a-z0-9]+)*$/, {
    message: "topicId must be <station>:<topic-slug>",
  });
export const ConceptIdSchema = z.string().regex(SLUG, { message: "concept id must be a slug" });

/** Official-source citation: sourced, not manufactured. https only. */
export const SourceCitationSchema = z
  .object({
    agency: z.string().min(2), // e.g. "USDA NRCS", "USGS", "Nebraska NRD"
    title: z.string().min(4),
    url: z.string().url().refine((u) => u.startsWith("https://"), {
      message: "citation url must be https",
    }),
  })
  .strict();
export type SourceCitation = z.infer<typeof SourceCitationSchema>;

/** Educator gate verdict. UNVERIFIED is the only honest default. */
export const EducatorVerdictSchema = z.enum(["UNVERIFIED", "VERIFIED", "REJECTED"]);
export type EducatorVerdict = z.infer<typeof EducatorVerdictSchema>;

/**
 * The coverage fields frozen onto every Envirothon puzzle record.
 * Optional on the shared SubjectItem (older subjects predate them);
 * coverage-validator.ts makes them required for Envirothon sets.
 */
export const CoverageFieldsSchema = z.object({
  topicId: TopicIdSchema,
  tier: z.enum(LADDER_TIERS),
  lessonId: z.string().min(1),
  taughtConcepts: z.array(ConceptIdSchema).min(1),
  source: SourceCitationSchema,
  educatorVerdict: EducatorVerdictSchema,
  /** sha256 hex of the canonical record, set when the educator packet is cut. */
  contentHash: z.string().regex(/^[0-9a-f]{64}$/).optional(),
});
export type CoverageFields = z.infer<typeof CoverageFieldsSchema>;

/** One vocabulary term: taught in the lesson before it may be tested. */
export const VocabularyTermSchema = z
  .object({
    conceptId: ConceptIdSchema,
    term: z.string().min(1),
    plainMeaning: z.string().min(4),
  })
  .strict();

/**
 * Lesson film descriptor (council verdict 2026-12-22): one film per
 * topic, 75-90s target, 120s hard cap, WebVTT captions + transcript
 * required, narrated file inside the lazy budget. Bytes are checked
 * by the validator; paths are station-owned and lazy-loaded.
 */
export const LessonFilmSchema = z
  .object({
    durationSec: z.number().min(30).max(120),
    chapters: z.tuple([z.literal("wonder"), z.literal("discover"), z.literal("try-it")]),
    captionsVtt: z.string().min(1),
    transcript: z.string().min(1),
    narratedBytes: z.number().int().positive().max(1_160_000),
    cardLoopBytes: z.number().int().positive().max(160_000),
  })
  .strict();
export type LessonFilm = z.infer<typeof LessonFilmSchema>;

/**
 * One topic lesson. Teach-first by construction: a lesson without a
 * "what this covers" checklist, vocabulary and guided practice cannot
 * parse, so a quiz section can never exist lesson-less.
 */
export const LessonSchema = z
  .object({
    id: z.string().min(1),
    station: z.enum(ENVIROTHON_STATIONS),
    topicId: TopicIdSchema,
    title: z.string().min(4),
    /** "What this lesson covers" — the only concepts its quiz may test. */
    covers: z.array(ConceptIdSchema).min(1),
    vocabulary: z.array(VocabularyTermSchema).max(3),
    guidedPractice: z
      .object({
        workedExample: z.string().min(4),
        tryWithHints: z.string().min(4),
      })
      .strict(),
    film: LessonFilmSchema.optional(),
    source: SourceCitationSchema,
    educatorVerdict: EducatorVerdictSchema,
  })
  .strict()
  .superRefine((lesson, ctx) => {
    if (!lesson.topicId.startsWith(`${lesson.station}:`)) {
      ctx.addIssue({ code: "custom", message: "topicId station must match lesson station" });
    }
    for (const term of lesson.vocabulary) {
      if (!lesson.covers.includes(term.conceptId)) {
        ctx.addIssue({
          code: "custom",
          message: `vocabulary concept "${term.conceptId}" is not in covers[]`,
        });
      }
    }
    if (new Set(lesson.covers).size !== lesson.covers.length) {
      ctx.addIssue({ code: "custom", message: "covers[] has duplicate concepts" });
    }
  });
export type Lesson = z.infer<typeof LessonSchema>;
