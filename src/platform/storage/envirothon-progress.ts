/** Envirothon ProgressPort adapter — the only storage touch for topic
 * progress. Strict parse at the boundary; corrupt entries drop one by
 * one, valid neighbours survive; blocked/quota storage keeps the
 * session playable in memory and reports `storageNotice`. On-device
 * only: canonical topicIds + progress values, no identity fields. */
import { z } from "zod";
import {
  ENVIROTHON_PROGRESS_KEY,
  type ProgressPort,
  type TopicProgress,
} from "../../game/envirothon/progression.ts";
import type { StorageBackend } from "./storage.ts";

const Tier = z.enum(["beginner", "explorer", "field-ready", "master"]);
const TopicProgressSchema = z.object({
  lessonDone: z.boolean(),
  practiceDone: z.boolean(),
  tierBest: z.partialRecord(Tier, z.number().min(0).max(1)),
  tierAttempts: z.partialRecord(Tier, z.object({
    seen: z.number().int().min(0), firstTry: z.number().int().min(0),
  }).strict()).optional(),
  streak: z.number().int().min(0),
  streakTier: Tier.nullable(),
  earnedUnlocks: z.array(Tier),
  revisitStep: z.number().int().min(0),
  revisitDueAt: z.number().nullable(),
}).strict();
const StoreSchema = z.record(z.string(), z.unknown());
const TOPIC_ID = /^(soil|water|forest|wildlife|range|current-issue):[a-z0-9-]+$/;

export interface EnvirothonProgressStore extends ProgressPort {
  /** True when storage refused a write/read; UI shows a friendly notice. */
  storageNotice(): boolean;
  clearStation(station: string): void;
  clearAll(): void;
}

export function createEnvirothonProgressStore(backend?: StorageBackend): EnvirothonProgressStore {
  let memory: Record<string, TopicProgress> = {};
  let notice = false;
  let loaded = false;
  // True once a stored value was read or written. The global
  // Start over removes the key directly, same page; without this
  // check the cached memory would write cleared progress back.
  // Blocked storage never sets it, so the in-memory fallback for
  // a refused write is never mistaken for an external clear.
  let sawStored = false;
  const loadAll = (): Record<string, TopicProgress> => {
    if (loaded) {
      if (backend && sawStored) {
        try {
          if (backend.getItem(ENVIROTHON_PROGRESS_KEY) === null) {
            memory = {}; sawStored = false;
          }
        } catch { notice = true; }
      }
      return memory;
    }
    loaded = true;
    if (!backend) return memory;
    try {
      const raw = backend.getItem(ENVIROTHON_PROGRESS_KEY);
      if (!raw) return memory;
      sawStored = true;
      const parsed = StoreSchema.safeParse(JSON.parse(raw));
      if (!parsed.success) { notice = true; return memory; }
      for (const [topicId, value] of Object.entries(parsed.data)) {
        // One unknown station entry drops alone; neighbours survive.
        if (!TOPIC_ID.test(topicId)) { notice = true; continue; }
        const entry = TopicProgressSchema.safeParse(value);
        if (entry.success) memory[topicId] = entry.data;
        else notice = true;
      }
    } catch { notice = true; }
    return memory;
  };
  const persist = () => {
    if (!backend) { notice = true; return; }
    try { backend.setItem(ENVIROTHON_PROGRESS_KEY, JSON.stringify(memory)); sawStored = true; }
    catch { notice = true; }
  };
  return {
    load: (topicId) => loadAll()[topicId] ?? null,
    save: (topicId, progress) => { loadAll(); memory = { ...memory, [topicId]: progress }; persist(); },
    storageNotice: () => notice,
    clearStation: (station) => {
      loadAll();
      memory = Object.fromEntries(Object.entries(memory).filter(([id]) => !id.startsWith(`${station}:`)));
      persist();
    },
    clearAll: () => {
      memory = {}; loaded = true; sawStored = false;
      if (!backend) return;
      try { backend.removeItem(ENVIROTHON_PROGRESS_KEY); } catch { notice = true; }
    },
  };
}

/** Browser store over localStorage when present (same-origin only).
 * One session singleton: the blocked-storage in-memory fallback
 * must survive between clicks, never reset per call. */
let browserStore: EnvirothonProgressStore | null = null;
export function browserEnvirothonProgressStore(): EnvirothonProgressStore {
  if (browserStore) return browserStore;
  let backend: StorageBackend | undefined;
  try { backend = window.localStorage; } catch { backend = undefined; }
  browserStore = createEnvirothonProgressStore(backend);
  return browserStore;
}
