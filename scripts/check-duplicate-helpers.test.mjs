import { test } from "node:test";
import assert from "node:assert/strict";
import { mkdtempSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import {
  BASELINE,
  checkDuplicateHelpers,
  scanDuplicateHelpers,
} from "./check-duplicate-helpers.mjs";

test("the real tree adds no duplicate helper past the baseline", () => {
  assert.deepEqual(checkDuplicateHelpers(), []);
});

test("the pre-cure prefetch copy fails: same helper in two modules", () => {
  // Verbatim shape of the copies review merged into
  // territory-preload.ts: prefetchTerritoryData lived identically
  // in choose.tsx and map-games-shelf.tsx.
  const dir = mkdtempSync(join(tmpdir(), "dup-helpers-"));
  try {
    const copy = `function prefetchTerritoryData(): void {
  void preloadTerritory();
}
`;
    writeFileSync(join(dir, "choose.tsx"), copy);
    writeFileSync(join(dir, "map-games-shelf.tsx"), copy);
    const groups = scanDuplicateHelpers(dir);
    assert.equal(groups.length, 1);
    assert.equal(groups[0].name, "prefetchTerritoryData");
    const problems = checkDuplicateHelpers(groups, []);
    assert.equal(problems.length, 1);
    assert.match(problems[0], /extract one shared helper/);
  } finally {
    rmSync(dir, { recursive: true, force: true });
  }
});

test("same name with different bodies is not a copy", () => {
  const dir = mkdtempSync(join(tmpdir(), "dup-helpers-"));
  try {
    writeFileSync(
      join(dir, "a.ts"),
      "export function answerFor(id) { return MATH_ANSWERS[id] ?? null; }\n",
    );
    writeFileSync(
      join(dir, "b.ts"),
      "export function answerFor(id) { return PHYSICS_ANSWERS[id] ?? null; }\n",
    );
    assert.deepEqual(scanDuplicateHelpers(dir), []);
  } finally {
    rmSync(dir, { recursive: true, force: true });
  }
});

test("a baselined group gaining a file fails; a fixed group must shrink", () => {
  const base = [{ name: "storage", files: ["src/a.ts", "src/b.ts"] }];
  const grown = [
    { name: "storage", files: ["src/a.ts", "src/b.ts", "src/c.ts"] },
  ];
  assert.match(
    checkDuplicateHelpers(grown, base)[0],
    /gained a copy in src\/c\.ts/,
  );
  assert.match(checkDuplicateHelpers([], base)[0], /stale baseline row/);
});

test("baseline rows are sorted and unique", () => {
  const names = BASELINE.map((b) => b.name);
  assert.deepEqual(names, [...names].sort());
  assert.equal(new Set(names).size, names.length);
  for (const row of BASELINE) {
    assert.deepEqual(row.files, [...row.files].sort());
    assert.ok(row.files.length > 1);
  }
});
