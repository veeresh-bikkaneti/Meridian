/**
 * Holmes and Watson registration: voices and rigs.
 *
 * The speech pipeline resolves clips by speaker + voice string, so each
 * module's voice must equal the manifest's voices entry — the file is
 * read here, never hand-copied.
 */
import { readFileSync } from "node:fs";
import { it } from "node:test";
import assert from "node:assert/strict";
import holmes from "./holmes/index.ts";
import watson from "./watson/index.ts";
import {
  HOLMES_POSES,
  WATSON_POSES,
} from "../loop/detective/detective-poses.ts";
import {
  HOLMES_POSES_3D,
  WATSON_POSES_3D,
} from "../loop/detective/pair3d-poses.ts";

it("voices equal the detective manifest voices", () => {
  const manifest = JSON.parse(
    readFileSync(
      new URL(
        "../../../public/audio/detective/manifest.json",
        import.meta.url,
      ),
      "utf8",
    ),
  ) as { voices: { holmes: string; watson: string } };
  assert.equal(holmes.voice, manifest.voices.holmes);
  assert.equal(watson.voice, manifest.voices.watson);
});

it("load() returns today's tables, with a valid rest pose and every state-machine pose name", async () => {
  const holmesRig = await holmes.load();
  const watsonRig = await watson.load();
  assert.equal(holmesRig.poses, HOLMES_POSES_3D);
  assert.equal(watsonRig.poses, WATSON_POSES_3D);
  assert.equal(holmesRig.restPose, "dock");
  assert.equal(watsonRig.restPose, "station-idle");
  assert.ok(Object.hasOwn(holmesRig.poses, holmesRig.restPose));
  assert.ok(Object.hasOwn(watsonRig.poses, watsonRig.restPose));
  for (const name of HOLMES_POSES) {
    assert.ok(Object.hasOwn(holmesRig.poses, name), `Holmes rig lacks "${name}"`);
  }
  for (const name of WATSON_POSES) {
    assert.ok(Object.hasOwn(watsonRig.poses, name), `Watson rig lacks "${name}"`);
  }
});
