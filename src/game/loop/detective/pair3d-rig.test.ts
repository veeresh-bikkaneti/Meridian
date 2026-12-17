import assert from "node:assert/strict";
import test from "node:test";
import { readFileSync } from "node:fs";
import { pose3dFor } from "./pair3d.ts";
import { HOLMES_POSES_3D, WATSON_POSES_3D, type Pose3D } from "./pair3d-poses.ts";
import type { CharacterRig } from "../../characters/contract.ts";

/* The renderer half of the character plug-in migration: pair3d can be
 * handed a loaded rig. No host passes one yet, so the no-rig path must
 * stay byte-for-byte today's behaviour (same table objects back),
 * while a rig's poses and rest pose drive the lookup when given. */

const REST: Pose3D = {
  shoulderL: [1, 2, 3],
  shoulderR: [4, 5, 6],
  elbowL: -10,
  elbowR: -20,
  head: [7, 8, 9],
  anim: "idle",
};
const SPIN: Pose3D = {
  shoulderL: [0, 0, 0],
  shoulderR: [0, 0, 0],
  elbowL: 0,
  elbowR: 0,
  head: [0, 0, 0],
  anim: "jump",
};
const rig: CharacterRig = { poses: { rest: REST, spin: SPIN }, restPose: "rest" };

test("with a rig, pose3dFor returns the rig's own pose objects", () => {
  assert.equal(pose3dFor("holmes", "spin", rig), SPIN);
  assert.equal(pose3dFor("watson", "spin", rig), SPIN);
  assert.equal(pose3dFor("holmes", "rest", rig), REST);
});

test("with a rig, an unknown pose falls back to the rig's rest pose", () => {
  assert.equal(pose3dFor("holmes", "nope", rig), REST);
  assert.equal(pose3dFor("watson", "nope", rig), REST);
});

test("without a rig, pose3dFor returns today's exact table entries", () => {
  assert.equal(pose3dFor("holmes", "search"), HOLMES_POSES_3D.search);
  assert.equal(pose3dFor("holmes", "dock"), HOLMES_POSES_3D.dock);
  assert.equal(pose3dFor("holmes", "nope"), HOLMES_POSES_3D.dock);
  assert.equal(pose3dFor("watson", "read"), WATSON_POSES_3D.read);
  assert.equal(pose3dFor("watson", "nope"), WATSON_POSES_3D["station-idle"]);
});

test("a rig whose restPose is not in its poses is rejected loudly when the fallback is needed", () => {
  const dangling: CharacterRig = { poses: { spin: SPIN }, restPose: "rest" };
  assert.throws(() => pose3dFor("holmes", "nope", dangling), /restPose "rest" is not in its pose table/);
  // A pose the rig does carry is still served; rejection fires only
  // when the missing rest pose is actually asked to answer.
  assert.equal(pose3dFor("holmes", "spin", dangling), SPIN);
});

test("malformed rig pose data throws instead of reaching the joints", () => {
  const bad: CharacterRig = { poses: { rest: { bogus: true } }, restPose: "rest" };
  assert.throws(() => pose3dFor("holmes", "rest", bad), /not a Pose3D/);
  assert.throws(() => pose3dFor("holmes", "nope", bad), /not a Pose3D/);
});

/* mountFigure itself needs three.js and WebGL, which plain node cannot
 * run; the rig retention is pinned on the source instead (the detective
 * smoke e2e covers the mounted path end to end). */
const PAIR3D_SRC = readFileSync(new URL("./pair3d.ts", import.meta.url), "utf8");

test("mountFigure takes the rig and update() resolves poses against it", () => {
  const i = PAIR3D_SRC.indexOf("export function mountFigure(");
  assert.ok(i >= 0, "mountFigure");
  const body = PAIR3D_SRC.slice(i);
  assert.match(body, /rig\?: CharacterRig/);
  assert.match(body, /pose3dFor\(who, init\.pose, rig\)/);
  assert.match(body, /pose3dFor\(who, next\.pose, rig\)/);
});

/* FW-09.10: the 3D layer is retired from wired surfaces. HolmesRig
 * and WatsonRig keep accepting the rig prop (hosts pass it) but
 * render the whole-limb rig (fix round 3) — head, torso, whole
 * arms/legs with knee/elbow joints and feet/hands — never the
 * 3D canvas and never sliced drawings. */
const PAIR_SRC = readFileSync(new URL("../../../components/ui/DetectivePair.tsx", import.meta.url), "utf8");

test("HolmesRig and WatsonRig accept a rig prop and render articulated drawings", () => {
  assert.match(PAIR_SRC, /export interface HolmesRigProps \{[^}]*rig\?: CharacterRig/s);
  assert.match(PAIR_SRC, /export interface WatsonRigProps \{[^}]*rig\?: CharacterRig/s);
  assert.doesNotMatch(PAIR_SRC, /withRig3D|Rig3DCanvas|mountFigure/);
  for (const part of ["head", "bob", "arm-front", "arm-back", "leg-front", "leg-back", "shin-front", "shin-back", "foot-", "hand-"]) {
    assert.ok(PAIR_SRC.includes(part), `part ${part}`);
  }
  assert.match(PAIR_SRC, /data-pose=\{pose\}/);
  assert.match(PAIR_SRC, /pair-motion-/);
});

test("the articulated parts move in detective.css and stop for reduced motion", () => {
  const css = readFileSync(new URL("./detective.css", import.meta.url), "utf8");
  for (const motion of ["walk", "talk", "jump", "high-five", "cheer", "handshake"]) {
    assert.ok(css.includes(`.pair-motion-${motion}`), `motion ${motion}`);
  }
  assert.match(css, /prefers-reduced-motion: reduce\) \{[^}]*\.pair-drawing[^}]*animation: none !important/s);
});
