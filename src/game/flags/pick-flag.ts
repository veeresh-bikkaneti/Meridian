/**
 * Pick the flag — the Phase-2 card surface's pure dealing logic
 * (issue #680; owner design #344 Q2/Q7/Q8).
 *
 * The one flag rule gains its single owner carve-out here: on this
 * no-map card surface the flag itself is the question. Everything
 * else about the rule holds — options come only from the
 * licence-verified registry (keys-only consumer: flagKey + land name,
 * no clue files, no pack sidecar fetch), a flagless land can never
 * be a target or an option because it has no registry entry, and
 * the surface keeps its own tiny store, outside session score and
 * challenges (Q8).
 */
import { allFlagKeys, flagEntry } from "../../lib/flag-registry.ts";

/** Cards per round: the target plus three same-kind distractors. */
export const PICK_FLAG_OPTION_COUNT = 4;

export interface FlagCardEntry {
  flagKey: string;
  land: string;
  kind: "country" | "state";
}

export interface PickFlagRound {
  targetKey: string;
  /** Flag keys in display order; always contains targetKey once. */
  optionKeys: string[];
  /** The player's latest pick, or null before the first pick. */
  pickedKey: string | null;
}

export interface PickFlagState {
  /** Flag keys still to deal in this set, target first. Empty
   *  exactly when the set is finished (the end screen). */
  queue: string[];
  round: PickFlagRound | null;
  /** Rounds finished in this set (position, never a score). */
  finished: number;
  /** The set's last target, carried only by the finished state
   *  so Play again never deals it first again. */
  lastTargetKey?: string;
}

/**
 * Every playable card, from the verified registry alone. A US-state
 * key ("us-tx") deals against states, a country key against
 * countries, so no round is settled by kind alone.
 */
export function flagCardEntries(): FlagCardEntry[] {
  return allFlagKeys().flatMap((flagKey) => {
    const entry = flagEntry(flagKey);
    if (!entry) return [];
    return [
      {
        flagKey,
        land: entry.land,
        kind: flagKey.startsWith("us-") ? ("state" as const) : ("country" as const),
      },
    ];
  });
}

function shuffled<T>(items: readonly T[], rng: () => number): T[] {
  const out = [...items];
  for (let i = out.length - 1; i > 0; i--) {
    const j = Math.floor(rng() * (i + 1));
    [out[i], out[j]] = [out[j]!, out[i]!];
  }
  return out;
}

/** Deal one round for the queue's head target. */
export function dealPickFlagRound(
  entries: readonly FlagCardEntry[],
  targetKey: string,
  rng: () => number = Math.random,
): PickFlagRound {
  const target = entries.find((e) => e.flagKey === targetKey);
  if (!target) throw new Error(`pick-flag: unknown target ${targetKey}`);
  const sameKind = entries.filter((e) => e.kind === target.kind && e.flagKey !== targetKey);
  const distractors = shuffled(sameKind, rng).slice(0, PICK_FLAG_OPTION_COUNT - 1);
  return {
    targetKey,
    optionKeys: shuffled([targetKey, ...distractors.map((d) => d.flagKey)], rng),
    pickedKey: null,
  };
}

/** A fresh set: every verified flag once, shuffled, first round dealt. */
export function freshPickFlagState(
  entries: readonly FlagCardEntry[],
  rng: () => number = Math.random,
): PickFlagState {
  const queue = shuffled(
    entries.map((e) => e.flagKey),
    rng,
  );
  return {
    queue,
    round: queue[0] ? dealPickFlagRound(entries, queue[0], rng) : null,
    finished: 0,
  };
}

/**
 * Advance after a finished round. Advancing past the last flag
 * finishes the set — queue empty, no round — so the screen
 * shows the end screen (PT-2) instead of silently starting
 * again at flag 1. Play again is the only way into a new set.
 */
export function nextPickFlagState(
  entries: readonly FlagCardEntry[],
  state: PickFlagState,
  rng: () => number = Math.random,
): PickFlagState {
  const queue = state.queue.slice(1);
  if (queue.length > 0) {
    return {
      queue,
      round: dealPickFlagRound(entries, queue[0]!, rng),
      finished: state.finished + 1,
    };
  }
  return {
    queue: [],
    round: null,
    finished: state.finished + 1,
    lastTargetKey: state.round?.targetKey,
  };
}

/**
 * Play again from the end screen: a fresh set, reshuffled,
 * never repeating the finished set's last target first when
 * the set allows it.
 */
export function playAgainPickFlagState(
  entries: readonly FlagCardEntry[],
  state: PickFlagState,
  rng: () => number = Math.random,
): PickFlagState {
  const fresh = freshPickFlagState(entries, rng);
  if (fresh.queue.length > 1 && fresh.queue[0] === state.lastTargetKey) {
    [fresh.queue[0], fresh.queue[1]] = [fresh.queue[1]!, fresh.queue[0]!];
    fresh.round = dealPickFlagRound(entries, fresh.queue[0]!, rng);
  }
  return fresh;
}

/**
 * Validate a stored state against the live entry set. Anything
 * malformed — or naming a flag that is no longer verified — reads
 * as null, and the caller deals a fresh cycle instead of trusting it.
 */
export function parsePickFlagState(
  value: unknown,
  entries: readonly FlagCardEntry[],
): PickFlagState | null {
  if (!value || typeof value !== "object") return null;
  const s = value as Record<string, unknown>;
  const kindByKey = new Map(entries.map((e) => [e.flagKey, e.kind]));
  // The finished set (the end screen): no queue, no round, every
  // flag finished. Anything emptier or partial reads as corrupt.
  if (Array.isArray(s.queue) && s.queue.length === 0) {
    if (
      s.round !== null ||
      s.finished !== entries.length ||
      (s.lastTargetKey !== undefined &&
        (typeof s.lastTargetKey !== "string" || !kindByKey.has(s.lastTargetKey)))
    ) {
      return null;
    }
    return {
      queue: [],
      round: null,
      finished: entries.length,
      lastTargetKey: s.lastTargetKey as string | undefined,
    };
  }
  if (
    !Array.isArray(s.queue) ||
    s.queue.length === 0 ||
    !s.queue.every((k) => typeof k === "string" && kindByKey.has(k)) ||
    new Set(s.queue).size !== s.queue.length ||
    typeof s.finished !== "number" ||
    !Number.isInteger(s.finished) ||
    s.finished < 0 ||
    s.finished + s.queue.length > entries.length
  ) {
    return null;
  }
  const queue = s.queue as string[];
  const round = s.round as Record<string, unknown> | null;
  if (!round || typeof round !== "object") return null;
  if (
    round.targetKey !== queue[0] ||
    !Array.isArray(round.optionKeys) ||
    round.optionKeys.length !== PICK_FLAG_OPTION_COUNT ||
    !round.optionKeys.every(
      (k) => typeof k === "string" && kindByKey.get(k) === kindByKey.get(queue[0]!),
    ) ||
    new Set(round.optionKeys).size !== PICK_FLAG_OPTION_COUNT ||
    !round.optionKeys.includes(round.targetKey) ||
    (round.pickedKey !== null &&
      (typeof round.pickedKey !== "string" || !round.optionKeys.includes(round.pickedKey)))
  ) {
    return null;
  }
  return {
    queue,
    finished: s.finished,
    round: {
      targetKey: round.targetKey as string,
      optionKeys: round.optionKeys as string[],
      pickedKey: round.pickedKey as string | null,
    },
  };
}
