/**
 * Lazy boundary for the Holmes and Watson character plug-ins.
 *
 * A character index module is module data plus a load() closure: its
 * only static import is the contract type, and the rig travels behind
 * a dynamic import. If an index module statically imported its pose
 * table, every chunk importing the module would pay for the table, and
 * the seam's laziness would be gone. The registry glob must stay lazy
 * for the same reason. No production module may import the new folders
 * yet: hosts switch over only in the migration story after TD-06.20d.
 *
 * Pinned by reading the sources, in the game-app-lazy-boundary idiom:
 * the wiring has no unit-render harness, so the source is the contract.
 */
import { readdirSync, readFileSync } from "node:fs";
import { it } from "node:test";
import assert from "node:assert/strict";
import { dirname, join, relative } from "node:path";
import { fileURLToPath } from "node:url";

const here = dirname(fileURLToPath(import.meta.url));

function read(rel: string): string {
  return readFileSync(join(here, rel), "utf8");
}

const STATIC_IMPORT = /^import\s+[^;]+;/gm;

it("each character index.ts statically imports only the contract type", () => {
  for (const id of ["holmes", "watson"]) {
    const source = read(`./${id}/index.ts`);
    const imports = [...source.matchAll(STATIC_IMPORT)].map((m) =>
      m[0].trim(),
    );
    assert.deepEqual(imports, [
      'import type { CharacterModule } from "../contract.ts";',
    ]);
    assert.doesNotMatch(source, /pair3d-poses/);
    assert.match(
      source,
      /load: \(\) => import\("\.\/rig\.ts"\)\.then\(\(m\) => m\.rig\)/,
    );
  }
});

it("the registry glob stays lazy", () => {
  const source = read("./registry.ts");
  assert.doesNotMatch(source, /eager\s*:/);
  assert.match(source, /import\.meta\.glob\("\.\/\*\/index\.ts"\)/);
});

it("no production module imports the new character folders yet", () => {
  const offenders: string[] = [];
  const walk = (dir: string): void => {
    for (const entry of readdirSync(dir, { withFileTypes: true })) {
      const full = join(dir, entry.name);
      if (entry.isDirectory()) {
        if (entry.name === "holmes" || entry.name === "watson") continue;
        walk(full);
      } else if (
        /\.tsx?$/.test(entry.name) &&
        !/\.test\.tsx?$/.test(entry.name)
      ) {
        const text = readFileSync(full, "utf8");
        if (
          /from\s+["'][^"']*characters\/(holmes|watson)\//.test(text) ||
          /import\s*\(\s*["'][^"']*characters\/(holmes|watson)\//.test(text)
        ) {
          offenders.push(relative(join(here, "..", ".."), full));
        }
      }
    }
  };
  walk(join(here, ".."));
  assert.deepEqual(offenders, []);
});
