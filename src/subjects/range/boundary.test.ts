import { it } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const HERE = dirname(fileURLToPath(import.meta.url));

it("index and items do not eagerly import UI or media", () => {
  for (const name of ["index.ts", "items.ts"]) {
    const text = readFileSync(join(HERE, name), "utf8");
    assert.equal(/from\s+["']react["']/.test(text), false, name);
    assert.equal(text.includes(".tsx"), false, name);
    assert.equal(text.includes("EDUCATOR-PACKET"), false, name);
    assert.equal(text.includes("verification.json"), false, name);
    assert.equal(text.includes("./plates"), false, name);
    assert.equal(text.includes("lesson-screen"), false, name);
  }
});

it("lesson plates are not an eager glob", () => {
  const text = readFileSync(join(HERE, "lesson-screen.tsx"), "utf8");
  assert.equal(text.includes("eager:"), false);
  assert.equal(text.includes("import.meta.glob"), true);
});
