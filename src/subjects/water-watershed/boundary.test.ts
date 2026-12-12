/**
 * Water & Watershed lazy boundary — the entry-chunk guard, as a
 * source pin (the no-composer-import test's pattern: tests
 * read source and assert on import specifiers).
 *
 * The registry loads each subject's index.ts lazily, and
 * index.ts imports only items.ts plus types. Anything the
 * entry chunk must never carry — React, the clue-scene
 * renderer, the film, the stage, the scenes data, three.js —
 * stays behind the subject's load(). An import of any of
 * them from index.ts, items.ts or answers.ts fails this test,
 * so the boundary is pinned in the suite, not in a reviewer's
 * memory. This file is skipped by its own scan: it names
 * the forbidden specifiers as literals.
 */
import { strict as assert } from "node:assert";
import { test } from "node:test";
import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const here = dirname(fileURLToPath(import.meta.url));

const FORBIDDEN = [
  // The UI framework: the entry chunk already carries it,
  // but a subject record file importing it would drag the
  // record's whole graph into the eager set.
  '"react"',
  "'react'",
  // The clue-scene renderer and the scene descriptions:
  // both ride the lazy case-config chunk.
  "clue-scene/ClueScene",
  "./scenes",
  "./scenes.ts",
  // The film and the stage and their data.
  "./film/",
  "./stage/",
  // The 3D engine: never in a subject record. The check
  // uses the quoted module specifier, so the prose word
  // "three" in a comment or lead never trips it.
  '"three"',
  "'three'",
];

for (const file of ["index.ts", "items.ts", "answers.ts"]) {
  test(`${file} imports nothing the entry chunk must not carry`, () => {
    const source = readFileSync(join(here, file), "utf8");
    for (const specifier of FORBIDDEN) {
      assert.ok(
        !source.includes(specifier),
        `${file} must not import ${specifier}`,
      );
    }
  });
}

test("answers.ts stays a pure function module", () => {
  // The computation module is the one module items.ts may
  // never import back: it must stay free of UI imports, or
  // the boundary above is meaningless.
  const source = readFileSync(join(here, "answers.ts"), "utf8");
  for (const specifier of ['"react"', "'react'", "clue-scene", "./stage", "./film", '"three"', "'three'"]) {
    assert.ok(!source.includes(specifier), `answers.ts must not import ${specifier}`);
  }
});
