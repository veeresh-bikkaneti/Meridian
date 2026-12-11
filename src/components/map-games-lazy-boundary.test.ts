/**
 * Map Games lazy boundary — the shelf and its globe layer stay out
 * of the entry bundle.
 *
 * The shelf screen (map-games-shelf.tsx) loads only through
 * MapGamesHost's React.lazy dynamic import, and the accurate shelf
 * globe layer (shelf-globe.ts) only through home-globe's dynamic
 * import. Static-import mutations of either (shelf into choose.tsx,
 * shelf-globe into home-globe.tsx) previously passed every unit
 * test and the entry-size gate, so this file walks the STATIC
 * import graph from the entry roots and fails if either module
 * becomes statically reachable. Dynamic import() edges and
 * type-only imports are not followed — they do not pull code into
 * the entry chunk.
 */
import { describe, it } from "node:test";
import assert from "node:assert/strict";
import { existsSync, readFileSync } from "node:fs";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const here = dirname(fileURLToPath(import.meta.url));
const srcRoot = resolve(here, "..");

/** Static import/export-from specifiers in a source file. */
function staticSpecifiers(source: string): string[] {
  const specs: string[] = [];
  const re =
    /(?:^|\n)\s*(?:import|export)\s+(type\s+)?(?:[^;"']*?\sfrom\s*)?["']([^"']+)["']/g;
  for (const m of source.matchAll(re)) {
    if (m[1]) continue; // import type / export type: erased at build
    specs.push(m[2]);
  }
  return specs;
}

/** Resolve a specifier to a file under src/, or null (package/css/json). */
function resolveSpecifier(fromFile: string, spec: string): string | null {
  let base: string;
  if (spec.startsWith("@/")) base = join(srcRoot, spec.slice(2));
  else if (spec.startsWith(".")) base = resolve(dirname(fromFile), spec);
  else return null;
  const candidates = [
    base,
    `${base}.ts`,
    `${base}.tsx`,
    join(base, "index.ts"),
    join(base, "index.tsx"),
  ];
  for (const c of candidates) {
    if ((c.endsWith(".ts") || c.endsWith(".tsx")) && existsSync(c)) return c;
  }
  return null;
}

/** Every file statically reachable from a root (root included). */
function staticGraph(root: string): Set<string> {
  const seen = new Set<string>();
  const queue = [root];
  while (queue.length > 0) {
    const file = queue.pop()!;
    if (seen.has(file)) continue;
    seen.add(file);
    for (const spec of staticSpecifiers(readFileSync(file, "utf8"))) {
      const next = resolveSpecifier(file, spec);
      if (next && !seen.has(next)) queue.push(next);
    }
  }
  return seen;
}

const shelf = join(srcRoot, "components/map-games-shelf.tsx");
const shelfGlobe = join(srcRoot, "lib/home-globe/shelf-globe.ts");
const homeGlobe = join(srcRoot, "components/home-globe.tsx");

describe("Map Games lazy boundary", () => {
  it("entry graph statically reaches neither the shelf nor its globe layer", () => {
    const graph = staticGraph(join(srcRoot, "routes/-game-app.tsx"));
    // Sanity: the walk really covers the entry surface.
    assert.ok(
      graph.has(join(srcRoot, "components/choose.tsx")),
      "walk must reach Choose (else the boundary assert is vacuous)",
    );
    assert.ok(
      graph.has(join(srcRoot, "components/map-games-host.tsx")),
      "walk must reach the lazy host",
    );
    for (const [name, file] of [
      ["map-games-shelf.tsx", shelf],
      ["shelf-globe.ts", shelfGlobe],
      ["home-globe.tsx", homeGlobe],
    ] as const) {
      assert.ok(
        !graph.has(file),
        `${name} must stay behind a dynamic import, not in the entry graph`,
      );
    }
  });

  it("home-globe reaches shelf-globe only through dynamic import", () => {
    const graph = staticGraph(homeGlobe);
    assert.ok(
      !graph.has(shelfGlobe),
      "shelf-globe.ts must not be statically imported by home-globe.tsx",
    );
    const source = readFileSync(homeGlobe, "utf8");
    assert.ok(
      source.includes('import("@/lib/home-globe/shelf-globe")'),
      "the shelf globe layer loads via dynamic import()",
    );
  });

  it("the host loads the shelf through dynamic import only", () => {
    const source = readFileSync(
      join(srcRoot, "components/map-games-host.tsx"),
      "utf8",
    );
    assert.ok(
      source.includes('import("./map-games-shelf")'),
      "MapGamesHost must lazy-load the shelf",
    );
    assert.ok(
      !staticSpecifiers(source).some((s) => s.includes("map-games-shelf")),
      "MapGamesHost must not statically import the shelf",
    );
  });
});
