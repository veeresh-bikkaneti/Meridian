/** Envirothon ProgressPort adapter — the only storage touch for topic
 * progress. Strict parse at the boundary; corrupt entries drop one by
 * one, valid neighbours survive; blocked/quota storage keeps the
 * session playable in memory and reports `storageNotice`. On-device
 * only: canonical topicIds + progress values, no identity fields.
 * The cache re-reads the backing key whenever it changes under us,
 * so the global Start-over reset (which removes the key in the
 * same page) can never be undone by a later save resurrecting the
 * cleared progress; the browser singleton also drops its cache on
 * the history-reset event. */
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
  let lastRaw: string | null | undefined; // undefined = never read
  const parse = (raw: string | null): Record<string, TopicProgress> => {
    const next: Record<string, TopicProgress> = {};
    if (!raw) return next;
    const parsed = StoreSchema.safeParse(JSON.parse(raw));
    if (!parsed.success) { notice = true; return next; }
    for (const [topicId, value] of Object.entries(parsed.data)) {
      // One unknown station entry drops alone; neighbours survive.
      if (!TOPIC_ID.test(topicId)) { notice = true; continue; }
      const entry = TopicProgressSchema.safeParse(value);
      if (entry.success) next[topicId] = entry.data;
      else notice = true;
    }
    return next;
  };
  // Sync with the backing key before every read/write: an external
  // removal (global reset) or write replaces the cache wholesale.
  // Blocked storage keeps the in-memory session and says so.
  const sync = (): Record<string, TopicProgress> => {
    if (!backend) return memory;
    try {
      const raw = backend.getItem(ENVIROTHON_PROGRESS_KEY);
      if (raw !== lastRaw) {
        lastRaw = raw;
        memory = parse(raw);
      }
    } catch { notice = true; }
    return memory;
  };
  const persist = () => {
    if (!backend) { notice = true; return; }
    try {
      const raw = JSON.stringify(memory);
      backend.setItem(ENVIROTHON_PROGRESS_KEY, raw);
      lastRaw = raw;
    } catch { notice = true; }
  };
  return {
    load: (topicId) => sync()[topicId] ?? null,
    save: (topicId, progress) => { sync(); memory = { ...memory, [topicId]: progress }; persist(); },
    storageNotice: () => notice,
    clearStation: (station) => {
      sync();
      memory = Object.fromEntries(Object.entries(memory).filter(([id]) => !id.startsWith(`${station}:`)));
      persist();
    },
    clearAll: () => {
      memory = {}; lastRaw = null;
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
  // Global Start-over: drop the cached progress with the key, in
  // the same page, so nothing cleared can be written back.
  try {
    window.addEventListener("meridian:history-reset", () => browserStore?.clearAll());
  } catch { /* no window: the backing-key sync still guards saves */ }
  return browserStore;
}
