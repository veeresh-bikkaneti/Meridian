/**
 * Water progress persistence — on-device only, injected storage port.
 * One shared store key for every station; this adapter preserves other
 * stations' entries, migrates the legacy "field" tier name, and resets
 * only a corrupt Water entry instead of crashing. A store that cannot
 * be parsed (corrupt JSON, non-object, unknown version) is never
 * overwritten, so other stations survive; play continues from memory.
 * The memory cache never revives progress cleared from storage.
 * No names, no personal data: topic progress plus resume spot only.
 */
import {
  ENVIROTHON_PROGRESS_KEY,
  emptyProgress,
  type ProgressPort,
  type TopicProgress,
} from "../../game/envirothon/progression.ts";
import type { Tier } from "./lessons.ts";

export { ENVIROTHON_PROGRESS_KEY };

/** Minimal storage the platform port must provide (injected, never raw). */
export interface KeyValuePort {
  read(key: string): string | null;
  write(key: string, value: string): void;
}

/** Where the learner left off, so a reload resumes mid-flow. */
export interface WaterResume {
  phase: "checklist" | "lesson" | "practice" | "quiz" | "recap";
  tier: Tier;
  updatedAt: number;
  /** Quiz position, so a reload cannot re-answer a scored question
   *  and farm the streak. picked = the choice already answered at
   *  qIndex (feedback showing), or null when qIndex is unanswered. */
  qIndex?: number;
  picked?: string | null;
  correctCount?: number;
}

export interface WaterProgressPort extends ProgressPort {
  loadResume(topicId: string): WaterResume | null;
  saveResume(topicId: string, resume: WaterResume): void;
}

const TIERS: readonly Tier[] = ["beginner", "explorer", "field-ready", "master"];
const PHASES: readonly WaterResume["phase"][] = ["checklist", "lesson", "practice", "quiz", "recap"];
const migrateTier = (value: unknown): Tier | null =>
  value === "field" ? "field-ready" : TIERS.includes(value as Tier) ? (value as Tier) : null;

function parseProgress(raw: unknown): TopicProgress | null {
  if (raw === null || typeof raw !== "object" || Array.isArray(raw)) return null;
  const p = raw as Record<string, unknown>;
  if (typeof p.lessonDone !== "boolean" || typeof p.practiceDone !== "boolean") return null;
  const tierBest: TopicProgress["tierBest"] = {};
  if (p.tierBest !== null && typeof p.tierBest === "object" && !Array.isArray(p.tierBest)) {
    for (const [key, value] of Object.entries(p.tierBest as Record<string, unknown>)) {
      const tier = migrateTier(key);
      if (tier && typeof value === "number" && Number.isFinite(value)) {
        tierBest[tier] = Math.min(1, Math.max(0, value));
      }
    }
  }
  const earnedUnlocks = Array.isArray(p.earnedUnlocks)
    ? [...new Set(p.earnedUnlocks.map(migrateTier).filter((t): t is Tier => t !== null))]
    : [];
  const num = (v: unknown, fallback: number) =>
    typeof v === "number" && Number.isFinite(v) ? v : fallback;
  return {
    lessonDone: p.lessonDone,
    practiceDone: p.practiceDone,
    tierBest,
    streak: Math.max(0, Math.floor(num(p.streak, 0))),
    streakTier: migrateTier(p.streakTier),
    earnedUnlocks,
    revisitStep: Math.max(0, Math.floor(num(p.revisitStep, 0))),
    revisitDueAt: typeof p.revisitDueAt === "number" && Number.isFinite(p.revisitDueAt)
      ? p.revisitDueAt : null,
  };
}

function parseResume(raw: unknown): WaterResume | null {
  if (raw === null || typeof raw !== "object" || Array.isArray(raw)) return null;
  const r = raw as Record<string, unknown>;
  const tier = migrateTier(r.tier);
  if (!tier || !PHASES.includes(r.phase as WaterResume["phase"])) return null;
  const count = (v: unknown) =>
    typeof v === "number" && Number.isFinite(v) ? Math.max(0, Math.floor(v)) : 0;
  const resume: WaterResume = {
    phase: r.phase as WaterResume["phase"],
    tier,
    updatedAt: typeof r.updatedAt === "number" && Number.isFinite(r.updatedAt) ? r.updatedAt : 0,
  };
  // Quiz position rides along when present; resumes saved before it
  // existed keep their old shape and start the tier at question 1.
  if ("qIndex" in r || "picked" in r || "correctCount" in r) {
    resume.qIndex = count(r.qIndex);
    resume.picked = typeof r.picked === "string" && r.picked ? r.picked : null;
    resume.correctCount = Math.min(count(r.correctCount), resume.qIndex + 1);
  }
  return resume;
}

type StoreShape = Record<string, unknown>;
/** ok: parsed (or empty) store, safe to write. corrupt: bytes we do not
 *  understand — never overwrite. unavailable: storage threw. */
type StoreRead =
  | { kind: "ok"; entries: StoreShape }
  | { kind: "corrupt" }
  | { kind: "unavailable" };

export function createWaterProgressPort(storage: KeyValuePort | null): WaterProgressPort {
  const memory = new Map<string, TopicProgress>();
  const resumeMemory = new Map<string, WaterResume>();
  // Topics whose latest save could not reach storage; only these may
  // be served from memory when storage does not hold the entry.
  const memoryOnly = new Set<string>();

  const readStore = (): StoreRead => {
    if (!storage) return { kind: "unavailable" };
    let raw: string | null;
    try {
      raw = storage.read(ENVIROTHON_PROGRESS_KEY);
    } catch {
      return { kind: "unavailable" };
    }
    if (!raw) return { kind: "ok", entries: {} };
    try {
      const parsed: unknown = JSON.parse(raw);
      if (parsed === null || typeof parsed !== "object" || Array.isArray(parsed)) {
        return { kind: "corrupt" };
      }
      const store = parsed as StoreShape;
      if (store.version !== undefined && store.version !== 1) return { kind: "corrupt" };
      const entries = store.entries;
      if (entries !== undefined
        && (entries === null || typeof entries !== "object" || Array.isArray(entries))) {
        return { kind: "corrupt" };
      }
      return { kind: "ok", entries: (entries as StoreShape | undefined) ?? {} };
    } catch {
      return { kind: "corrupt" };
    }
  };

  /** Merge one topic entry into the store; false when storage was left
   *  untouched (corrupt or unavailable) and memory is the only copy. */
  const writeEntry = (topicId: string, patch: StoreShape): boolean => {
    const read = readStore();
    if (read.kind !== "ok" || !storage) {
      memoryOnly.add(topicId);
      return false;
    }
    const entries = { ...read.entries };
    const prior = entries[topicId];
    const priorObj = prior !== null && typeof prior === "object" && !Array.isArray(prior)
      ? prior as StoreShape : {};
    entries[topicId] = { ...priorObj, ...patch };
    try {
      storage.write(ENVIROTHON_PROGRESS_KEY, JSON.stringify({ version: 1, entries }));
    } catch {
      memoryOnly.add(topicId);
      return false;
    }
    memoryOnly.delete(topicId);
    return true;
  };

  const entryOf = (topicId: string): { entry: StoreShape | null; fromMemory: boolean } => {
    const read = readStore();
    if (read.kind === "ok") {
      const entry = read.entries[topicId];
      if (entry !== null && typeof entry === "object" && !Array.isArray(entry)) {
        return { entry: entry as StoreShape, fromMemory: false };
      }
      // Storage is readable and holds no entry: cleared elsewhere.
      // Drop the cache instead of reviving it — unless our own save
      // never reached storage, in which case memory is the only copy.
      if (!memoryOnly.has(topicId)) {
        memory.delete(topicId);
        resumeMemory.delete(topicId);
        return { entry: null, fromMemory: false };
      }
      return { entry: null, fromMemory: true };
    }
    if (read.kind === "corrupt" && !memoryOnly.has(topicId)) {
      memory.delete(topicId);
      resumeMemory.delete(topicId);
      return { entry: null, fromMemory: false };
    }
    return { entry: null, fromMemory: true };
  };

  return {
    load(topicId) {
      const { entry, fromMemory } = entryOf(topicId);
      if (entry) {
        const parsed = parseProgress(entry);
        if (parsed) memory.set(topicId, parsed);
        return parsed;
      }
      return fromMemory ? memory.get(topicId) ?? null : null;
    },
    save(topicId, progress) {
      memory.set(topicId, progress);
      writeEntry(topicId, { ...progress });
    },
    loadResume(topicId) {
      const { entry, fromMemory } = entryOf(topicId);
      if (entry) {
        const parsed = parseResume(entry.resume);
        if (parsed) resumeMemory.set(topicId, parsed);
        return parsed;
      }
      return fromMemory ? resumeMemory.get(topicId) ?? null : null;
    },
    saveResume(topicId, resume) {
      resumeMemory.set(topicId, resume);
      writeEntry(topicId, { resume });
    },
  };
}

export { emptyProgress };
