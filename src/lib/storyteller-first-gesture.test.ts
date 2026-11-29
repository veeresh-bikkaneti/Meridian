import { describe, it } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { decideFirstGesture } from "./storyteller-first-gesture.ts";

const here = dirname(fileURLToPath(import.meta.url));
const repoRoot = join(here, "..", "..");
const read = (rel: string) => readFileSync(join(repoRoot, rel), "utf8");

describe("storyteller-first-gesture (extracted to lib)", () => {
  it("the guards file no longer re-exports it; callers import the defining module", () => {
    // TD-06.4: storyteller-audio-guards carries only its own guards.
    assert.doesNotMatch(read("src/components/ui/storyteller-audio-guards.ts"), /decideFirstGesture/);
    assert.match(
      read("src/components/ui/storyteller.tsx"),
      /import \{ decideFirstGesture \} from "\.\.\/\.\.\/lib\/storyteller-first-gesture\.ts"/,
    );
  });
  it("decision table is unchanged", () => {
    assert.equal(decideFirstGesture({ alreadyDone: true, dismissed: false, celebrationActive: false, soundOn: true }), "ignore");
    assert.equal(decideFirstGesture({ alreadyDone: false, dismissed: false, celebrationActive: true, soundOn: true }), "ignore");
    assert.equal(decideFirstGesture({ alreadyDone: false, dismissed: false, celebrationActive: false, soundOn: false }), "keep-armed");
    assert.equal(decideFirstGesture({ alreadyDone: false, dismissed: false, celebrationActive: false, soundOn: true }), "consume");
  });
});
