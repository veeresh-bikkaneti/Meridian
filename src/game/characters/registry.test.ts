/**
 * Character registry (TD-06.19a): discovery from a fake glob map.
 *
 * Plain Node has no import.meta.glob, so every test passes its own
 * map — the same split as src/subjects/kit/registry.test.ts. The
 * seam guard at the bottom reads the registry source: the glob must
 * stay lazy, or every character rig would load at discovery time.
 */
import { readFileSync } from "node:fs";
import { it } from "node:test";
import assert from "node:assert/strict";
import {
  discoverCharacters,
  type CharacterModuleLoader,
} from "./registry.ts";
import type { CharacterModule } from "./contract.ts";

function character(
  id: string,
  displayName: string,
  loadCalls: { n: number },
): CharacterModule {
  return {
    id,
    displayName,
    voice: `${id}-voice`,
    load: () => {
      loadCalls.n += 1;
      return Promise.resolve({
        poses: { idle: { shoulderL: [0, 0, -6] } },
        restPose: "idle",
      });
    },
  };
}

function globOf(
  entries: Record<string, CharacterModule>,
): Record<string, CharacterModuleLoader> {
  const out: Record<string, CharacterModuleLoader> = {};
  for (const [path, mod] of Object.entries(entries)) {
    out[path] = () => Promise.resolve({ default: mod });
  }
  return out;
}

it("discovers holmes and watson by folder, sorted by id", async () => {
  const calls = { n: 0 };
  const found = await discoverCharacters(
    globOf({
      "./watson/index.ts": character("watson", "Watson", calls),
      "./holmes/index.ts": character("holmes", "Holmes", calls),
      "./__fixtures__/index.ts": character("fixture", "Fixture", calls),
    }),
  );
  assert.deepEqual(
    found.map((c) => c.id),
    ["holmes", "watson"],
  );
  assert.deepEqual(
    found.map((c) => c.displayName),
    ["Holmes", "Watson"],
  );
});

it("keeps rig load() lazy: not called at discovery, poses load on demand", async () => {
  const calls = { n: 0 };
  const found = await discoverCharacters(
    globOf({ "./holmes/index.ts": character("holmes", "Holmes", calls) }),
  );
  assert.equal(calls.n, 0);
  const rig = await found[0]!.load();
  assert.equal(calls.n, 1);
  assert.ok(rig.poses[rig.restPose], "restPose must be a key of poses");
});

it("throws on a duplicate character id", async () => {
  const calls = { n: 0 };
  await assert.rejects(
    discoverCharacters(
      globOf({
        "./a/holmes/index.ts": character("holmes", "Holmes", calls),
        "./b/holmes/index.ts": character("holmes", "Copy", calls),
      }),
    ),
    /duplicate character id "holmes"/,
  );
});

it("throws when the id does not match the folder", async () => {
  const calls = { n: 0 };
  await assert.rejects(
    discoverCharacters(
      globOf({ "./watson/index.ts": character("holmes", "Holmes", calls) }),
    ),
    /must match/,
  );
});

it("keeps the glob lazy: no eager flag in the registry source", () => {
  const source = readFileSync(new URL("./registry.ts", import.meta.url), "utf8");
  assert.doesNotMatch(source, /eager\s*:/);
  assert.match(source, /import\.meta\.glob\("\.\/\*\/index\.ts"\)/);
});
