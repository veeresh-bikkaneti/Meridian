import { describe, it } from "node:test";
import assert from "node:assert/strict";
import { mkdtempSync, mkdirSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { scanSyntax } from "./check-syntax.mjs";

function fixture(files) {
  const dir = mkdtempSync(join(tmpdir(), "check-syntax-"));
  for (const [name, source] of Object.entries(files)) {
    const path = join(dir, name);
    mkdirSync(join(path, ".."), { recursive: true });
    writeFileSync(path, source);
  }
  return dir;
}

describe("check-syntax scanSyntax", () => {
  it("passes a clean client tree, including lowered worker copies", () => {
    const dir = fixture({
      "assets/entry.js": "class A { static x = 1; } const r = /a b/;",
      "assets/maplibre-gl-worker.mjs": "self.onmessage = () => {};",
      "assets/maplibre-gl-shared.mjs": "var x = {};",
    });
    assert.deepEqual(scanSyntax(dir), []);
  });

  it("fails on a class static block in a chunk", () => {
    const dir = fixture({ "assets/map.js": "class A { static{ A.x = 1; } }" });
    const violations = scanSyntax(dir);
    assert.equal(violations.length, 1);
    assert.equal(violations[0].file, join("assets", "map.js"));
    assert.match(violations[0].pattern, /static block/);
  });

  it("fails on a class static block with a space in a copied worker", () => {
    const dir = fixture({ "assets/maplibre-gl-shared.mjs": "class A { static { } }" });
    const violations = scanSyntax(dir);
    assert.equal(violations.length, 1);
    assert.match(violations[0].pattern, /static block/);
  });

  it("fails on regex lookbehind, both polarities", () => {
    const dir = fixture({
      "assets/clue.js": "const a = /(?<=x)y/; const b = /(?<!x)y/;",
    });
    const violations = scanSyntax(dir);
    assert.equal(violations.length, 1);
    assert.equal(violations[0].count, 2);
    assert.match(violations[0].pattern, /lookbehind/);
  });

  it("ignores non-JS files", () => {
    const dir = fixture({ "assets/style.css": ".a { content: 'static{'; }" });
    assert.deepEqual(scanSyntax(dir), []);
  });
});
