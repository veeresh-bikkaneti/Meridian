/**
 * TD-06.18b cycle guard: nothing under src/ may import the game
 * composer module itself (src/routes/-game-app.tsx) except its one
 * route consumer, src/routes/index.tsx.
 *
 * Why a test and not lint:arch: the layer rule has no import-cycle
 * rule — shell → shell is layer-legal, so an extracted module beside
 * the composer (run-storage.ts, screen-registry.ts, the TD-06.18b
 * modules) importing "@/routes/-game-app" would pass lint:arch at
 * exit 0 while closing a cycle that drags the whole composer graph
 * into every consumer (proven on the TD-06.18a review).
 *
 * Subpaths are NOT flagged: "@/routes/-game-app/run-storage" and
 * "./-session-loading-fallback" are the sanctioned way to reach the
 * extracted modules. This file is skipped by the scan — it names the
 * forbidden specifiers as literals.
 */
import { strict as assert } from "node:assert";
import { test } from "node:test";
import { readdirSync, readFileSync } from "node:fs";
import { dirname, join, resolve as resolvePath } from "node:path";
import { fileURLToPath } from "node:url";

const here = dirname(fileURLToPath(import.meta.url));
const SRC_ROOT = resolvePath(here, "..", "..");
const COMPOSER = resolvePath(SRC_ROOT, "routes", "-game-app.tsx");
const COMPOSER_NO_EXT = COMPOSER.replace(/\.tsx$/, "");
const ALLOWLIST = new Set([resolvePath(SRC_ROOT, "routes", "index.tsx")]);
const SELF = fileURLToPath(import.meta.url);

const SOURCE_EXTS = new Set([".ts", ".tsx", ".js", ".mjs"]);

function* walk(dir: string): Generator<string> {
  for (const entry of readdirSync(dir, { withFileTypes: true })) {
    const full = join(dir, entry.name);
    if (entry.isDirectory()) {
      yield* walk(full);
    } else if (SOURCE_EXTS.has(entry.name.slice(entry.name.lastIndexOf(".")))) {
      yield full;
    }
  }
}

const SPECIFIER_RE =
  /(?:from\s+|import\s*\(\s*|import\s+)["']([^"']+)["']/g;

function importsComposer(file: string, source: string): string | null {
  for (const match of source.matchAll(SPECIFIER_RE)) {
    const specifier = match[1]!;
    if (specifier === "@/routes/-game-app" || specifier === "@/routes/-game-app.tsx") {
      return specifier;
    }
    if (specifier.startsWith("./") || specifier.startsWith("../")) {
      const resolved = resolvePath(dirname(file), specifier).replace(
        /\.(ts|tsx|js|mjs)$/,
        "",
      );
      if (resolved === COMPOSER_NO_EXT) return specifier;
    }
  }
  return null;
}

test("only src/routes/index.tsx imports the composer module", () => {
  const offenders: string[] = [];
  for (const file of walk(SRC_ROOT)) {
    if (file === SELF || ALLOWLIST.has(file)) continue;
    const hit = importsComposer(file, readFileSync(file, "utf8"));
    if (hit !== null) {
      offenders.push(
        `${file.slice(SRC_ROOT.length + 1)} imports "${hit}" — modules beside the composer must not import the composer itself (import cycle); import the extracted module's subpath instead`,
      );
    }
  }
  assert.deepEqual(offenders, []);
});
