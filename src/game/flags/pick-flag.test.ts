import { strict as assert } from "node:assert";
import { readFileSync } from "node:fs";
import { test } from "node:test";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import {
  PICK_FLAG_OPTION_COUNT,
  dealPickFlagRound,
  flagCardEntries,
  freshPickFlagState,
  nextPickFlagState,
  parsePickFlagState,
  playAgainPickFlagState,
} from "./pick-flag.ts";

const PUBLIC_DIR = join(dirname(fileURLToPath(import.meta.url)), "..", "..", "..", "public");

/** Deterministic rng so dealing assertions never flake. */
function seeded(seed: number): () => number {
  let s = seed;
  return () => {
    s = (s * 1103515245 + 12345) % 2147483648;
    return s / 2147483648;
  };
}

test("entries are exactly the pack's licence-verified flags", () => {
  const meta = JSON.parse(
    readFileSync(join(PUBLIC_DIR, "packs/capitals/loop-meta.json"), "utf8"),
  ) as Record<string, { flagKey?: string; subject: { name: string } }>;
  const packKeys = Object.values(meta)
    .map((e) => e.flagKey)
    .filter((k): k is string => typeof k === "string")
    .sort();
  const entries = flagCardEntries();
  assert.deepEqual(
    entries.map((e) => e.flagKey).sort(),
    packKeys,
    "card set must match the pack sidecar's verified flagKeys",
  );
  // Flagless lands (size-held and the licence-held one) never deal.
  for (const key of ["us-ms", "us-ny", "us-ne"]) {
    assert.ok(!entries.some((e) => e.flagKey === key), `${key} is flagless and must not be a card`);
  }
  assert.ok(entries.every((e) => e.land.length > 0));
});

test("a round holds the target once plus same-kind distractors", () => {
  const entries = flagCardEntries();
  for (const targetKey of ["fr", "us-tx", "us"]) {
    const round = dealPickFlagRound(entries, targetKey, seeded(7));
    assert.equal(round.optionKeys.length, PICK_FLAG_OPTION_COUNT);
    assert.equal(new Set(round.optionKeys).size, PICK_FLAG_OPTION_COUNT);
    assert.equal(round.optionKeys.filter((k) => k === targetKey).length, 1);
    const target = entries.find((e) => e.flagKey === targetKey)!;
    for (const key of round.optionKeys) {
      assert.equal(
        entries.find((e) => e.flagKey === key)!.kind,
        target.kind,
        `${key} must share ${targetKey}'s kind`,
      );
    }
    assert.equal(round.pickedKey, null);
  }
});

test("the set deals every flag once, then finishes instead of restarting (PT-2)", () => {
  const entries = flagCardEntries();
  let state = freshPickFlagState(entries, seeded(11));
  const dealt: string[] = [];
  for (let i = 0; i < entries.length; i++) {
    dealt.push(state.round!.targetKey);
    state = nextPickFlagState(entries, state, seeded(100 + i));
  }
  assert.equal(new Set(dealt).size, entries.length);
  // Past the last flag the set is finished — the end screen's
  // state — never a silent restart at flag 1.
  assert.deepEqual(state.queue, []);
  assert.equal(state.round, null);
  assert.equal(state.finished, entries.length);
  assert.equal(state.lastTargetKey, dealt[dealt.length - 1]);
  // Play again deals a fresh set that does not repeat the last
  // target first.
  const again = playAgainPickFlagState(entries, state, seeded(7));
  assert.equal(again.finished, 0);
  assert.equal(again.queue.length, entries.length);
  assert.ok(again.round!.targetKey !== dealt[dealt.length - 1]);
});

test("a stored finished set resumes on the end screen; partial empties do not", () => {
  const entries = flagCardEntries();
  const done = {
    queue: [],
    round: null,
    finished: entries.length,
    lastTargetKey: entries[0]!.flagKey,
  };
  assert.deepEqual(parsePickFlagState(JSON.parse(JSON.stringify(done)), entries), done);
  assert.equal(
    parsePickFlagState({ queue: [], round: null, finished: entries.length - 1 }, entries),
    null,
    "an empty queue short of the full set is corrupt, not finished",
  );
  assert.equal(
    parsePickFlagState({ ...done, lastTargetKey: "us-ms" }, entries),
    null,
    "a finished set naming a flagless last target must never resume",
  );
});

test("stored state round-trips and corrupt state reads as null", () => {
  const entries = flagCardEntries();
  const state = freshPickFlagState(entries, seeded(3));
  state.round!.pickedKey = state.round!.optionKeys[0]!;
  assert.deepEqual(parsePickFlagState(JSON.parse(JSON.stringify(state)), entries), state);
  assert.equal(parsePickFlagState(null, entries), null);
  assert.equal(parsePickFlagState({ queue: [] }, entries), null);
  const flagless = JSON.parse(JSON.stringify(state)) as typeof state;
  flagless.queue[0] = "us-ms";
  assert.equal(
    parsePickFlagState(flagless, entries),
    null,
    "a stored flagless target must never resume",
  );
  const leaked = JSON.parse(JSON.stringify(state)) as typeof state;
  leaked.round!.optionKeys = leaked.round!.optionKeys.slice(1);
  assert.equal(parsePickFlagState(leaked, entries), null);
  const overrun = JSON.parse(JSON.stringify(state)) as typeof state;
  overrun.finished = entries.length;
  assert.equal(
    parsePickFlagState(overrun, entries),
    null,
    "a finished count beyond the set size must never resume",
  );
  const mixed = JSON.parse(JSON.stringify(state)) as typeof state;
  const target = entries.find((e) => e.flagKey === mixed.round!.targetKey)!;
  const otherKind = entries.find(
    (e) => e.kind !== target.kind && !mixed.round!.optionKeys.includes(e.flagKey),
  )!;
  const firstDistractor = mixed.round!.optionKeys.findIndex((k) => k !== target.flagKey);
  mixed.round!.optionKeys[firstDistractor] = otherKind.flagKey;
  assert.equal(
    parsePickFlagState(mixed, entries),
    null,
    "stored options mixing country and state flags must never resume",
  );
});
