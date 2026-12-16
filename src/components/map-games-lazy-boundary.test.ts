/**
 * Lazy-boundary registry — every surface that must stay out of the
 * entry bundle, in one list.
 *
 * Each registered surface loads only through its host's dynamic
 * import(). A static import of any of them from an entry-reachable
 * file pulls it (and its weight: three, maplibre, the atlas data,
 * subject content) into first load, and that mutation previously
 * passed every unit test and the entry-size gate. This file walks
 * the STATIC import graph from the entry root and fails if a
 * registered surface becomes statically reachable; dynamic
 * import() edges and type-only imports are not followed — they do
 * not pull code into the entry chunk.
 *
 * Adding a lazy surface is one registry row: name, module, host,
 * and the dynamic specifier the host must use. The next surface
 * gets the same guard the Map Games shelf got, instead of a new
 * hand-written boundary test per surface.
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

interface LazySurface {
  /** Module that must stay out of the entry graph, relative to src/. */
  module: string;
  /** Entry-reachable (or lazy) host that loads it, relative to src/. */
  host: string;
  /** The dynamic import specifier the host must use. */
  dynamicSpecifier: string;
}

/**
 * The registry. One row per lazy surface; a surface joins when it
 * is split out of the entry, and leaves only when it is deleted.
 */
const LAZY_SURFACES: LazySurface[] = [
  {
    module: "components/map-games-shelf.tsx",
    host: "components/map-games-host.tsx",
    dynamicSpecifier: "./map-games-shelf",
  },
  {
    module: "components/home-globe.tsx",
    host: "components/choose.tsx",
    dynamicSpecifier: "./home-globe",
  },
  {
    module: "lib/home-globe/shelf-globe.ts",
    host: "components/home-globe.tsx",
    dynamicSpecifier: "@/lib/home-globe/shelf-globe",
  },
  {
    module: "lib/home-globe/landmark-models.ts",
    host: "components/home-globe.tsx",
    dynamicSpecifier: "@/lib/home-globe/landmark-models",
  },
  {
    module: "game/loop/LoopScreen.tsx",
    host: "game/loop/GeoDetectiveHost.tsx",
    dynamicSpecifier: "@/game/loop/LoopScreen",
  },
  {
    module: "game/coldtrail/TrailScreen.tsx",
    host: "game/coldtrail/ColdTrailHost.tsx",
    dynamicSpecifier: "@/game/coldtrail/TrailScreen",
  },
  {
    module: "map/satellite-map.tsx",
    host: "map/satellite-map-host.tsx",
    dynamicSpecifier: "@/map/satellite-map",
  },
  {
    module: "subjects/shared/SubjectPicker.tsx",
    host: "subjects/shared/SubjectsHost.tsx",
    dynamicSpecifier: "./SubjectPicker",
  },
  {
    module: "game/territory.ts",
    host: "game/territory-preload.ts",
    dynamicSpecifier: "./territory.ts",
  },
  {
    module: "components/storyteller-home.tsx",
    host: "components/map-games-shelf.tsx",
    dynamicSpecifier: "./storyteller-home",
  },
  {
    module: "components/age-profile/AgeProfileSettings.tsx",
    host: "components/age-profile/use-age-profile-host.tsx",
    dynamicSpecifier: "./AgeProfileSettings",
  },
];

describe("lazy-boundary registry", () => {
  it("the entry graph statically reaches no registered lazy surface", () => {
    const graph = staticGraph(join(srcRoot, "routes/-game-app.tsx"));
    // Sanity: the walk really covers the entry surface, so the
    // boundary asserts below cannot pass vacuously.
    assert.ok(
      graph.has(join(srcRoot, "components/choose.tsx")),
      "walk must reach Choose (else the boundary assert is vacuous)",
    );
    assert.ok(
      graph.has(join(srcRoot, "components/map-games-host.tsx")),
      "walk must reach the lazy shelf host",
    );
    for (const surface of LAZY_SURFACES) {
      assert.ok(
        !graph.has(join(srcRoot, surface.module)),
        `${surface.module} must stay behind a dynamic import in ${surface.host}, not in the entry graph`,
      );
    }
  });

  it("every host loads its surface through dynamic import only", () => {
    for (const surface of LAZY_SURFACES) {
      const hostFile = join(srcRoot, surface.host);
      const source = readFileSync(hostFile, "utf8");
      assert.ok(
        source.includes(`import("${surface.dynamicSpecifier}")`),
        `${surface.host} must lazy-load ${surface.module} via import("${surface.dynamicSpecifier}")`,
      );
      assert.ok(
        !staticSpecifiers(source).includes(surface.dynamicSpecifier),
        `${surface.host} must not statically import ${surface.module}`,
      );
      // The host's own static graph must not reach the surface
      // through a neighbour either.
      assert.ok(
        !staticGraph(hostFile).has(join(srcRoot, surface.module)),
        `${surface.module} must not be statically reachable from ${surface.host}`,
      );
    }
  });
});
