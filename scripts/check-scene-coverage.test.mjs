/**
 * Self-test for check-scene-coverage.mjs: the guard must fail
 * on an item with no scene (naming the fix), pass a baselined
 * gap as KNOWN, fail a baselined entry STALE once its item
 * gains a scene, skip a dark (released: false) subject while
 * printing the skip, fail that same subject once it flips to
 * released, and fail loudly on a subject whose released value
 * cannot be determined. Runs the real CLI against fixture
 * subject trees in a temp dir — no repo files are touched.
 */
import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import { mkdirSync, mkdtempSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { test } from "node:test";

const SCRIPT = join(dirname(fileURLToPath(import.meta.url)), "check-scene-coverage.mjs");

function writeIndex(dir, id, released) {
  writeFileSync(
    join(dir, "index.ts"),
    `export default { id: "${id}", released: ${released} };\n`,
  );
}

/** A fixture repo: subject alpha (one scene of two items, via
 * clueSceneFor) and subject beta (items, no scenes module).
 * Both are released, like every subject on main today. */
function makeFixture() {
  const root = mkdtempSync(join(tmpdir(), "scene-coverage-"));
  const alpha = join(root, "src", "subjects", "alpha");
  const beta = join(root, "src", "subjects", "beta");
  mkdirSync(alpha, { recursive: true });
  mkdirSync(beta, { recursive: true });
  writeIndex(alpha, "alpha", true);
  writeIndex(beta, "beta", true);
  writeFileSync(
    join(alpha, "items.ts"),
    `export function itemsForGroup(group) {
       if (group === "7-10") return [{ id: "alpha:one" }, { id: "alpha:two" }];
       return [];
     }\n`,
  );
  writeFileSync(
    join(alpha, "scenes.ts"),
    `export function clueSceneFor(itemId) {
       return itemId === "alpha:one" ? { kind: "stub" } : null;
     }\n`,
  );
  writeFileSync(
    join(beta, "items.ts"),
    `export function itemsForGroup(group) {
       if (group === "10-18") return [{ id: "beta:one" }];
       return [];
     }\n`,
  );
  return root;
}

function run(root, entries) {
  const baseline = join(root, "baseline.json");
  writeFileSync(baseline, JSON.stringify({ note: "fixture", entries }));
  return spawnSync(
    process.execPath,
    ["--experimental-strip-types", SCRIPT, "--root", root, "--baseline", baseline],
    { encoding: "utf8" },
  );
}

test("an item with no scene fails the check and names the fix", () => {
  const root = makeFixture();
  const r = run(root, []);
  assert.equal(r.status, 1, r.stdout + r.stderr);
  assert.match(r.stdout, /MISSING SCENE src\/subjects\/alpha alpha:two/);
  assert.match(r.stdout, /add a scene in src\/subjects\/alpha\/scenes\.ts/);
  assert.match(r.stdout, /never added to make a new gap pass/);
  // A subject with no scenes module at all enumerates as all-gap.
  assert.match(r.stdout, /MISSING SCENE src\/subjects\/beta beta:one/);
});

test("a baselined gap passes as KNOWN", () => {
  const root = makeFixture();
  const r = run(root, [
    { subject: "alpha", item: "alpha:two" },
    { subject: "beta", item: "beta:one" },
  ]);
  assert.equal(r.status, 0, r.stdout + r.stderr);
  assert.match(r.stdout, /KNOWN alpha \| alpha:two/);
  assert.match(r.stdout, /KNOWN beta \| beta:one/);
  assert.match(r.stdout, /GATE PASSED/);
});

test("a baselined entry whose item gained a scene fails as STALE", () => {
  const root = makeFixture();
  const r = run(root, [
    { subject: "alpha", item: "alpha:one" },
    { subject: "alpha", item: "alpha:two" },
    { subject: "beta", item: "beta:one" },
  ]);
  assert.equal(r.status, 1, r.stdout + r.stderr);
  assert.match(r.stdout, /STALE BASELINE alpha \| alpha:one/);
});

/** Add subject gamma: items, no scenes module, released as given. */
function addGamma(root, released) {
  const gamma = join(root, "src", "subjects", "gamma");
  mkdirSync(gamma, { recursive: true });
  writeFileSync(
    join(gamma, "items.ts"),
    `export function itemsForGroup(group) {
       if (group === "7-10") return [{ id: "gamma:one" }, { id: "gamma:two" }];
       return [];
     }\n`,
  );
  writeIndex(gamma, "gamma", released);
}

const BASELINED = [
  { subject: "alpha", item: "alpha:two" },
  { subject: "beta", item: "beta:one" },
];

test("a dark subject with no scenes is skipped and the skip is printed", () => {
  const root = makeFixture();
  addGamma(root, false);
  const r = run(root, BASELINED);
  assert.equal(r.status, 0, r.stdout + r.stderr);
  assert.match(r.stdout, /SKIP DARK src\/subjects\/gamma/);
  assert.doesNotMatch(r.stdout, /MISSING SCENE src\/subjects\/gamma/);
  assert.match(r.stdout, /dark=gamma/);
  assert.match(r.stdout, /GATE PASSED/);
});

test("the same subject flipped to released fails with its gaps named", () => {
  const root = makeFixture();
  addGamma(root, true);
  const r = run(root, BASELINED);
  assert.equal(r.status, 1, r.stdout + r.stderr);
  assert.match(r.stdout, /MISSING SCENE src\/subjects\/gamma gamma:one/);
  assert.match(r.stdout, /MISSING SCENE src\/subjects\/gamma gamma:two/);
  assert.doesNotMatch(r.stdout, /SKIP DARK/);
});

test("a subject with no index.ts fails loudly, naming the subject", () => {
  const root = makeFixture();
  const delta = join(root, "src", "subjects", "delta");
  mkdirSync(delta, { recursive: true });
  writeFileSync(
    join(delta, "items.ts"),
    `export function itemsForGroup(group) {
       if (group === "7-10") return [{ id: "delta:one" }];
       return [];
     }\n`,
  );
  const r = run(root, BASELINED);
  assert.equal(r.status, 1, r.stdout + r.stderr);
  assert.match(r.stdout, /UNREADABLE SUBJECT src\/subjects\/delta/);
  assert.doesNotMatch(r.stdout, /SKIP DARK src\/subjects\/delta/);
  assert.doesNotMatch(r.stdout, /MISSING SCENE src\/subjects\/delta/);
});
