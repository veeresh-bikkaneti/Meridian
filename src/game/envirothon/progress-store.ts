/**
 * Envirothon progress store — the on-device adapter behind the
 * ProgressPort (progression.ts). One local document under
 * ENVIROTHON_PROGRESS_KEY naming each topic's ladder progress;
 * no identity fields exist in the shape (COPPA: on-device only).
 *
 * The domain may not touch browser storage directly (layer rule):
 * bytes arrive through the storage slot (src/game/storage-slot.ts),
 * registered from above at startup. Reads fail closed — a missing,
 * corrupt or off-schema document reads as no progress, never a
 * crash — and writes never throw. With no backend registered
 * (server, blocked storage) an in-memory document carries the
 * session, so the lesson gate still works for that visit.
 */
import { z } from "zod";
import { resolveLocal, type GameStorageBackend } from "../storage-slot.ts";
import {
  ENVIROTHON_PROGRESS_KEY,
  TIER_ORDER,
  type ProgressPort,
  type TopicProgress,
} from "./progression.ts";

const TierSchema = z.enum(["beginner", "explorer", "field-ready", "master"]);
const TopicProgressSchema = z
  .object({
    lessonDone: z.boolean(),
    practiceDone: z.boolean(),
    tierBest: z.partialRecord(TierSchema, z.number().min(0).max(1)),
    streak: z.number().int().min(0),
    streakTier: TierSchema.nullable(),
    earnedUnlocks: z.array(TierSchema),
    revisitStep: z.number().int().min(0),
    revisitDueAt: z.number().nullable(),
  })
  .strict();
const DocumentSchema = z.object({ topics: z.record(z.string(), TopicProgressSchema) }).strict();

type ProgressDocument = z.infer<typeof DocumentSchema>;

function parseDocument(raw: string | null): ProgressDocument {
  if (raw === null) return { topics: {} };
  try {
    const result = DocumentSchema.safeParse(JSON.parse(raw));
    if (result.success) return result.data;
  } catch {
    // Corrupt bytes fail closed to empty, like every other store.
  }
  return { topics: {} };
}

/**
 * Build a ProgressPort over an explicit backend (tests) or the
 * registered slot backend (the app). The document is re-read on
 * every load/save so two stations sharing the key never clobber
 * each other's topics.
 */
export function createEnvirothonProgressPort(backend?: GameStorageBackend): ProgressPort {
  let memory: ProgressDocument = { topics: {} };
  const read = (): ProgressDocument => {
    const store = backend ?? resolveLocal();
    if (!store) return memory;
    try {
      return parseDocument(store.getItem(ENVIROTHON_PROGRESS_KEY));
    } catch {
      return memory;
    }
  };
  const write = (doc: ProgressDocument): void => {
    memory = doc;
    const store = backend ?? resolveLocal();
    if (!store) return;
    try {
      store.setItem(ENVIROTHON_PROGRESS_KEY, JSON.stringify(doc));
    } catch {
      // Blocked or full storage: the memory copy carries the session.
    }
  };
  return {
    load(topicId: string): TopicProgress | null {
      const found = read().topics[topicId];
      return found ? { ...found, tierBest: { ...found.tierBest }, earnedUnlocks: [...found.earnedUnlocks] } : null;
    },
    save(topicId: string, progress: TopicProgress): void {
      const doc = read();
      // Only ladder tiers are ever stored; anything else is dropped
      // rather than persisted under a name the reader would reject.
      const earnedUnlocks = progress.earnedUnlocks.filter((t) => TIER_ORDER.includes(t));
      write({ topics: { ...doc.topics, [topicId]: { ...progress, earnedUnlocks } } });
    },
  };
}

/** The app-wide port both stations share. */
export const envirothonProgressPort: ProgressPort = createEnvirothonProgressPort();
