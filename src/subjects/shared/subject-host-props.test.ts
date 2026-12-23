/**
 * Subject pair tests: the prop-builder whitelist (mirrors
 * detective-host-props.test), signal edges, and the host wiring
 * guard (shared dialogue clip, no recorded manifest lines).
 */
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import test from "node:test";

import {
  SUBJECT_HOST_PROP_KEYS,
  buildSubjectDetectiveHostProps,
  subjectSignalsFor,
  type SubjectCaseSignal,
  type SubjectDetectiveHostProps,
} from "./subject-host-props.ts";

const REST: SubjectDetectiveHostProps = { solved: false, wrongPick: false, finished: false };

/* ------------------------------------------------------------------ */
/* Prop builder                                                        */
/* ------------------------------------------------------------------ */

test("prop builder: exactly the whitelisted keys, values pass through", () => {
  const built = buildSubjectDetectiveHostProps({ solved: true, wrongPick: false, finished: true });
  assert.deepEqual(Object.keys(built), [...SUBJECT_HOST_PROP_KEYS]);
  assert.deepEqual(built, { solved: true, wrongPick: false, finished: true });
  // The whitelist is booleans only — no item, answer, choice or band
  // field exists in the shape to smuggle evaluation data through.
  assert.deepEqual([...SUBJECT_HOST_PROP_KEYS], ["solved", "wrongPick", "finished"]);
  for (const value of Object.values(built)) assert.equal(typeof value, "boolean");
});

test("signals: edges only — correct, wrong, and correct+finished on a last-item solve", () => {
  assert.deepEqual(subjectSignalsFor(REST, REST), []);
  assert.deepEqual(subjectSignalsFor(REST, { ...REST, wrongPick: true }), ["wrong"]);
  assert.deepEqual(subjectSignalsFor({ ...REST, wrongPick: true }, REST), []);
  assert.deepEqual(subjectSignalsFor(REST, { ...REST, solved: true }), ["correct"]);
  // A last-item solve carries BOTH signals, correct first; the
  // host shows the finished clip for that final beat.
  assert.deepEqual(
    subjectSignalsFor(REST, { solved: true, wrongPick: false, finished: true }),
    ["correct", "finished"],
  );
  assert.deepEqual(
    subjectSignalsFor({ solved: true, wrongPick: false, finished: true }, REST),
    [],
  );
});

test("host plays the shared dialogue clip, never a recorded manifest line", () => {
  const host = readFileSync(new URL("./SubjectDetectiveHost.tsx", import.meta.url), "utf8");
  assert.ok(host.includes("PairClip"));
  assert.ok(!host.includes("createDetectiveSpeech"));
  assert.ok(!host.includes("lets-find-clues") && !host.includes("win-holmes"));
});
