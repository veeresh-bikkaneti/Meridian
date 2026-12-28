/** Pure Forest walk logic: practice, progress parsing, tier
 * messages and the speech generation guard. No DOM here. */
import { z } from "zod";
import type { LadderTier, TopicProgress } from "../../../game/envirothon/progression.ts";

export interface PracticeQuestion {
  prompt: string; choices: string[]; correct: string; hint: string;
}
/** One interactive practice per topic, numbers unlike the quiz. */
export const FOREST_PRACTICE: Record<string, PracticeQuestion> = {
  "forest:meet-the-forest": { prompt: "Practice: where would ferns that love damp shade grow best?", choices: ["Bright treetops", "The damp forest floor", "Dry bare rock"], correct: "The damp forest floor", hint: "Think shade plus moisture." },
  "forest:trunk-diameter": { prompt: "Practice: a trunk is 37.68 inches around. About how wide is it across?", choices: ["9 inches", "12 inches", "18 inches"], correct: "12 inches", hint: "Divide by 3.14." },
  "forest:tree-height": { prompt: "Practice: level ground, 35 feet away, 45 degree sighting, eyes 5 feet up. How tall?", choices: ["35 feet", "40 feet", "45 feet"], correct: "40 feet", hint: "Distance plus eye height." },
  "forest:succession": { prompt: "Practice: lichens slowly cover bare rock with no soil. Primary or secondary?", choices: ["Primary", "Secondary"], correct: "Primary", hint: "Is there soil yet?" },
  "forest:spacing-and-plots": { prompt: "Practice: 6 trees on a tenth-acre plot estimate how many per acre?", choices: ["16", "60", "600"], correct: "60", hint: "Multiply by 10." },
  "forest:basal-area-and-volume": { prompt: "Practice: about how much basal area does a 16-inch trunk have?", choices: ["0.55 square feet", "1.40 square feet", "2.20 square feet"], correct: "1.40 square feet", hint: "0.005454 times 256." },
  "forest:fire-and-stewardship": { prompt: "Practice: who should set a prescribed fire?", choices: ["Anyone with matches", "A trained crew with a plan", "Nobody ever"], correct: "A trained crew with a plan", hint: "Training, plan and weather checks." },
};

const TierSchema = z.enum(["beginner", "explorer", "field-ready", "master"]);
export const TopicProgressSchema = z.object({
  lessonDone: z.boolean(), practiceDone: z.boolean(),
  tierBest: z.partialRecord(TierSchema, z.number().min(0).max(1)),
  tierAttempts: z.partialRecord(TierSchema, z.object({
    seen: z.number().int().min(0), firstTry: z.number().int().min(0),
  })).optional(),
  streak: z.number().int().min(0).max(999),
  streakTier: TierSchema.nullable(),
  earnedUnlocks: z.array(TierSchema),
  revisitStep: z.number().int().min(0).max(99),
  revisitDueAt: z.number().nullable(),
});
/** Canonical stored shape (rock ruling): { topics: { "<station>:<slug>": progress } }.
 * Forest aligns to that contract now; the station-local parser and
 * lesson-speech retire onto #975's platform modules
 * (src/platform/storage/envirothon-progress.ts +
 * src/platform/audio/lesson-narration.ts) once #975 merges first
 * in the kanban merge order — no rival copy is made here. */
export const ProgressStoreSchema = z.unknown().transform(
  (v) => ({ topics: parseProgress(v) }),
);
/** Per-topic recovery: one corrupt station never discards others.
 * Reads the canonical { topics } shape, the legacy flat shape, and
 * a hybrid of both, preserving every station's valid entries. */
export function parseProgress(raw: unknown): Record<string, TopicProgress> {
  if (raw === null || typeof raw !== "object" || Array.isArray(raw)) return {};
  const out: Record<string, TopicProgress> = {};
  const collect = (entries: Record<string, unknown>) => {
    for (const [key, value] of Object.entries(entries)) {
      const parsed = TopicProgressSchema.safeParse(value);
      if (parsed.success) out[key] = parsed.data;
    }
  };
  const { topics, ...legacy } = raw as Record<string, unknown>;
  collect(legacy);
  if (topics !== null && typeof topics === "object" && !Array.isArray(topics)) {
    collect(topics as Record<string, unknown>);
  }
  return out;
}

export function endOfTierMessage(tier: LadderTier, right: number, total: number): string {
  const passed = total > 0 && right / total >= 0.8;
  if (tier === "master") return passed
    ? `Trail score: ${right} of ${total}. Mastered — the next topic can open.`
    : `Trail score: ${right} of ${total}. Master has ${total} questions, so reach 80% to master it. Try this tier again.`;
  return passed
    ? `Trail score: ${right} of ${total}. The next tier is open.`
    : `Trail score: ${right} of ${total}. Earn 80% or 3 in a row to open the next tier — try this tier again.`;
}

/** Stale speech callbacks from a stopped session are ignored. */
export class GenerationGuard {
  private current = 0;
  next(): number { this.current += 1; return this.current; }
  stop(): void { this.current += 1; }
  isCurrent(gen: number): boolean { return gen === this.current; }
}

export function numericAnswerMatches(input: string, correct: string): boolean {
  const a = Number(input.replace(/,/g, "").trim());
  const b = Number(correct.replace(/,/g, "").match(/-?[0-9]+(?:\.[0-9]+)?/)?.[0]);
  return Number.isFinite(a) && Number.isFinite(b) && Math.abs(a - b) < 0.51;
}
