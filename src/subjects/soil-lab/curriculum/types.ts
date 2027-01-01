/**
 * Soil Lab curriculum types — Separation of Concerns (owner SOC
 * standard): lesson content, quiz mapping, media scripts, progress
 * rules and educator material are separate modules with one job
 * each. Nothing here imports screens, storage, network or audio;
 * progress rules + persistence port live in src/game/envirothon/progression.ts, so no
 * raw storage, no PII, no telemetry (COPPA) can creep in here.
 */
import type { LadderTier } from "../../kit/lesson-schema.ts";

/** Canonical ladder tier (schema v1); progression rules live in src/game/envirothon/. */
export type SoilTier = LadderTier;

export interface SoilLesson {
  topicId: string;
  title: string;
  /** Explicit "What this lesson covers" checklist, shown before practice. */
  covers: { concept: string; label: string }[];
  story: string;
  demo: string;
  /** Plain-language quick version, three short sentences. */
  shortTake: string[];
  /** Lesson-only deeper reading (not narrated). */
  deepDive: { title: string; paragraphs: string[] };
  /** Master-level synthesis reading (not narrated). */
  masterNote: string;
  /** Plain teach-first paragraphs: every tested fact, before quiz. */
  teach: string[];
  /** Core vocabulary (kit schema caps this at three terms). */
  vocabulary: { term: string; plain: string }[];
  /** Extra lesson-only glossary terms beyond the schema cap. */
  moreWords: { term: string; plain: string }[];
  workedExample: string;
  guidedPractice: { prompt: string; hint: string; answer: string; choices: string[] };
  source: { agency: string; title: string; url: string };
}

export interface QuizMapEntry {
  itemId: string;
  topicId: string;
  tier: SoilTier;
  lessonId: string;
  taughtConcepts: string[];
  soilHealth: boolean;
  source: { agency: string; title: string; url: string };
}
