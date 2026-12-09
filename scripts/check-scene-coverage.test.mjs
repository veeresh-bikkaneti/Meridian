/**
 * Self-test for check-scene-coverage.mjs: the guard must fail
 * on an item with no scene (naming the fix), pass a baselined
 * gap as KNOWN, and fail a baselined entry STALE once its item
 * gains a scene. Runs the real CLI against fixture subject
 * trees in a temp dir — no repo files are touched.
 */
import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import { mkdirSync, mkdtempSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { test } from "node:test";

const SCRIPT = join(dirname(fileURLToPath(import.meta.url)), "check-scene-coverage.mjs");

/** A fixture repo: subject alpha (one scene of two items, via
 * clueSceneFor) and subject beta (items, no scenes module). */
function makeFixture() {
  const root = mkdtempSync(join(tmpdir(), "scene-coverage-"));
  const alpha = join(root, "src", "subjects", "alpha");
  const beta = join(root, "src", "subjects", "beta");
  mkdirSync(alpha, { recursive: true });
  mkdirSync(beta, { recursive: true });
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
