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
import type { CharacterModule, CharacterRig } from "./contract.ts";
import { HOLMES_POSES_3D, WATSON_POSES_3D } from "../loop/detective/pair3d-poses.ts";
import holmesModule from "./holmes/index.ts";
import watsonModule from "./watson/index.ts";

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

it("discovers the real holmes and watson folders, without calling load()", async () => {
  // Plain Node has no import.meta.glob, so the map is built from the
  // real index modules; the production glob stays pinned lazy by the
  // source test at the bottom of this file.
  const calls = { n: 0 };
  const counted = (mod: CharacterModule): CharacterModule => ({
    ...mod,
    load: () => {
      calls.n += 1;
      return mod.load();
    },
  });
  const found = await discoverCharacters({
    "./watson/index.ts": () =>
      Promise.resolve({ default: counted(watsonModule) }),
    "./holmes/index.ts": () =>
      Promise.resolve({ default: counted(holmesModule) }),
  });
  assert.deepEqual(
    found.map((c) => c.id),
    ["holmes", "watson"],
  );
  assert.deepEqual(
    found.map((c) => c.displayName),
    ["Holmes", "Watson"],
  );
  assert.equal(calls.n, 0);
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

it("accepts the real Holmes and Watson pose tables as rig poses", () => {
  // Regression (PR #645 fix 1): Pose3D is an interface with no index
  // signature, so these assignments fail typecheck if
  // CharacterPoseData ever narrows back to a Record type.
  const holmesPoses: CharacterRig["poses"] = HOLMES_POSES_3D;
  const watsonPoses: CharacterRig["poses"] = WATSON_POSES_3D;
  assert.ok(holmesPoses["dock"], "Holmes rest pose must be in his table");
  assert.ok(watsonPoses["station-idle"], "Watson rest pose must be in his table");
});

it("keeps the glob lazy: no eager flag in the registry source", () => {
  const source = readFileSync(new URL("./registry.ts", import.meta.url), "utf8");
  assert.doesNotMatch(source, /eager\s*:/);
  assert.match(source, /import\.meta\.glob\("\.\/\*\/index\.ts"\)/);
});
