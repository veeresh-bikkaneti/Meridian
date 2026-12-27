/**
 * Water progress persistence — on-device only, injected storage port.
 * One shared store key for every station; this adapter preserves other
 * stations' entries, migrates the legacy "field" tier name, and resets
 * only a corrupt Water entry instead of crashing. No names, no
 * personal data: topic progress only.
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

const TIERS: readonly Tier[] = ["beginner", "explorer", "field-ready", "master"];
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

type StoreShape = Record<string, unknown>;

/**
 * ProgressPort over the shared store. Corrupt JSON, wrong shapes and
 * unknown versions reset only the Water entry; storage failures fall
 * back to memory for the session so play never stops.
 */
export function createWaterProgressPort(storage: KeyValuePort | null): ProgressPort {
  const memory = new Map<string, TopicProgress>();
  const readStore = (): StoreShape => {
    if (!storage) return {};
    try {
      const raw = storage.read(ENVIROTHON_PROGRESS_KEY);
      if (!raw) return {};
      const parsed: unknown = JSON.parse(raw);
      if (parsed === null || typeof parsed !== "object" || Array.isArray(parsed)) return {};
      const store = parsed as StoreShape;
      if (store.version !== undefined && store.version !== 1) return {};
      return store;
    } catch {
      return {};
    }
  };
  return {
    load(topicId) {
      const cached = memory.get(topicId);
      if (cached) return cached;
      const store = readStore();
      const entries = store.entries;
      if (entries === null || typeof entries !== "object" || Array.isArray(entries)) return null;
      const parsed = parseProgress((entries as StoreShape)[topicId]);
      if (parsed) memory.set(topicId, parsed);
      return parsed;
    },
    save(topicId, progress) {
      memory.set(topicId, progress);
      if (!storage) return;
      try {
        const store = readStore();
        const entries = store.entries !== null && typeof store.entries === "object"
          && !Array.isArray(store.entries) ? { ...(store.entries as StoreShape) } : {};
        entries[topicId] = progress;
        storage.write(ENVIROTHON_PROGRESS_KEY, JSON.stringify({ version: 1, entries }));
      } catch {
        // Storage full or unavailable: keep playing from memory.
      }
    },
  };
}

export { emptyProgress };
