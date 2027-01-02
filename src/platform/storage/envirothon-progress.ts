/** Envirothon ProgressPort adapter — the only storage touch for topic
 * progress, canonical home for every station. Stored shape is
 * { topics: { "<station>:<slug>": progress },
 *   narration?: { "<station>:<slug>": seconds } } — the narration
 * listening position per topic, absent in older saves, which read
 * exactly as before. The pre-ruling flat
 * shape still reads and migrates on the next write. Strict parse at
 * the boundary; corrupt entries drop one by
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
  ENVIROTHON_PROGRESS_KEY, emptyProgress,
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
  // Optional: saves from before the read-more choice still parse,
  // and a saved choice must round-trip or strict parse would drop
  // the whole topic record (completed lessons and scores included).
  readMoreOpen: z.boolean().optional(),
}).strict();
const StoreSchema = z.record(z.string(), z.unknown());
const TOPIC_ID = /^(soil|water|forest|wildlife|range|current-issue|field-plan):[a-z0-9-]+$/;

export interface EnvirothonProgressStore extends ProgressPort {
  /** Saved narration listening position in seconds, or null. */
  loadNarrationPosition(topicId: string): number | null;
  /** Save (or clear, with null) the narration position for a topic. */
  saveNarrationPosition(topicId: string, seconds: number | null): void;
  /** True when storage refused a write/read; UI shows a friendly notice. */
  storageNotice(): boolean;
  clearStation(station: string): void;
  clearAll(): void;
}

/** Record the read-more choice on the latest stored progress, so a
 * toggle can never overwrite completed lessons or quiz scores with
 * a stale snapshot captured at render time. */
export function saveReadMoreOpen(store: ProgressPort, topicId: string, open: boolean): void {
  const latest = store.load(topicId) ?? emptyProgress();
  store.save(topicId, { ...latest, readMoreOpen: open });
}

export function createEnvirothonProgressStore(backend?: StorageBackend): EnvirothonProgressStore {
  let memory: Record<string, TopicProgress> = {};
  let narration: Record<string, number> = {};
  let notice = false;
  let lastRaw: string | null | undefined; // undefined = never read
  const parse = (raw: string | null): Record<string, TopicProgress> => {
    const next: Record<string, TopicProgress> = {};
    narration = {};
    if (!raw) return next;
    let decoded: unknown;
    try { decoded = JSON.parse(raw); } catch { notice = true; return next; }
    const parsed = StoreSchema.safeParse(decoded);
    if (!parsed.success) { notice = true; return next; }
    // Canonical stored shape (rock ruling): { topics: { "<station>:<slug>": progress } }
    // so all stations share one non-destructive store. The legacy
    // flat shape { "<station>:<slug>": progress } written before the
    // ruling still reads, and a hybrid record keeps both halves —
    // migration happens on the next persist, never by dropping data.
    const collect = (entries: Record<string, unknown>) => {
      for (const [topicId, value] of Object.entries(entries)) {
        // One unknown station entry drops alone; neighbours survive.
        if (!TOPIC_ID.test(topicId)) { notice = true; continue; }
        const entry = TopicProgressSchema.safeParse(value);
        if (entry.success) next[topicId] = entry.data;
        else notice = true;
      }
    };
    const { topics, narration: savedNarration, ...legacy } = parsed.data;
    collect(legacy);
    if (topics !== undefined) {
      const nested = StoreSchema.safeParse(topics);
      if (nested.success) collect(nested.data);
      else notice = true;
    }
    // Listening positions: one corrupt entry drops alone, exactly
    // like progress; a position is seconds into one topic's audio.
    if (savedNarration !== undefined) {
      const nested = StoreSchema.safeParse(savedNarration);
      if (nested.success) {
        for (const [topicId, value] of Object.entries(nested.data)) {
          if (TOPIC_ID.test(topicId) && typeof value === "number"
            && Number.isFinite(value) && value > 0 && value <= 3600) {
            narration[topicId] = value;
          } else notice = true;
        }
      } else notice = true;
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
      const raw = JSON.stringify(
        Object.keys(narration).length ? { topics: memory, narration } : { topics: memory });
      backend.setItem(ENVIROTHON_PROGRESS_KEY, raw);
      lastRaw = raw;
    } catch { notice = true; }
  };
  return {
    load: (topicId) => sync()[topicId] ?? null,
    save: (topicId, progress) => {
      // A topicId outside the canonical station set never enters
      // the shared store; it would only drop again on next read.
      if (!TOPIC_ID.test(topicId)) { notice = true; return; }
      sync(); memory = { ...memory, [topicId]: progress }; persist();
    },
    loadNarrationPosition: (topicId) => { sync(); return narration[topicId] ?? null; },
    saveNarrationPosition: (topicId, seconds) => {
      if (!TOPIC_ID.test(topicId)) { notice = true; return; }
      sync();
      narration = { ...narration };
      if (seconds !== null && Number.isFinite(seconds) && seconds > 0) {
        narration[topicId] = Math.min(seconds, 3600);
      } else delete narration[topicId];
      persist();
    },
    storageNotice: () => notice,
    clearStation: (station) => {
      sync();
      memory = Object.fromEntries(Object.entries(memory).filter(([id]) => !id.startsWith(`${station}:`)));
      narration = Object.fromEntries(Object.entries(narration).filter(([id]) => !id.startsWith(`${station}:`)));
      persist();
    },
    clearAll: () => {
      memory = {}; narration = {}; lastRaw = null;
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
