/**
 * index.ts and items.ts stay out of the case chunk: no react, no
 * stage, no tsx, no three.js. The registry loads index lazily; the
 * case flow is the dynamic load().
 */
import { it } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const DIR = dirname(fileURLToPath(import.meta.url));

function specifiers(source: string): string[] {
  return [...source.matchAll(/(?:from\s+|import\s+)["']([^"']+)["']/g)].map((match) => match[1] ?? "");
}

function banned(spec: string): boolean {
  return (
    spec === "react" ||
    spec === "react-dom" ||
    spec === "react/jsx-runtime" ||
    spec.includes("three") ||
    spec.includes("stage/") ||
    spec.endsWith(".tsx")
  );
}

for (const name of ["index.ts", "items.ts"]) {
  it(`${name} does not import react, the stage, a tsx file, or three.js`, () => {
    const source = readFileSync(join(DIR, name), "utf8");
    assert.deepEqual(specifiers(source).filter(banned), []);
  });
}
