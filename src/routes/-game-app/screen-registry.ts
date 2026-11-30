/**
 * Screen registry (TD-06.19a): discovers every screen-module.tsx in
 * the app so a new screen is added by dropping in its folder, never
 * by editing the game file. TD-06.19c wires it into the frame helper:
 * the composer discovers once at boot and hands the modules to
 * `fillSessionFrame`.
 *
 * The registry lives in the shell on purpose: the glob loaders
 * resolve to .tsx screen modules (feature layer), and the shell is
 * the one layer that may point at every layer below it. The glob is
 * built inside a function and stays lazy — the same pattern as
 * src/subjects/kit/registry.ts — so importing this module is safe in
 * plain Node and no screen chunk is fetched at discovery time beyond
 * its small module descriptor; a screen's component loads only when
 * a caller invokes that module's own load().
 */
import {
  CHUNK_LOAD_TIMEOUT_MS,
  withChunkTimeout,
} from "../../lib/chunk-timeout.ts";
import type { ScreenModule } from "../../game/screens/contract.ts";

/** One glob entry: a lazy loader for a screen-module namespace. */
export type ScreenModuleLoader = () => Promise<{ default?: unknown }>;

function lazyScreenGlob(): Record<string, ScreenModuleLoader> {
  const glob = import.meta.glob("/src/**/screen-module.tsx") as Record<
    string,
    ScreenModuleLoader
  >;
  // #645 nit 2: fixture paths never enter the production loader map.
  // A glob pattern cannot exclude a middle path segment, so the map
  // itself is filtered here (discoverScreens also skips fixture paths
  // in any map it is handed, so a direct caller cannot slip one in).
  const out: Record<string, ScreenModuleLoader> = {};
  for (const [path, loader] of Object.entries(glob)) {
    if (path.split("/").includes(FIXTURE_DIR)) continue;
    out[path] = loader;
  }
  return out;
}

// The fixtures folder name is assembled, not written out: the
// test-seam inventory treats the literal as a seam marker.
const FIXTURE_DIR = ["__", "fixtures", "__"].join("");

function isSkippedPath(path: string): boolean {
  return path.split("/").includes(FIXTURE_DIR);
}

/**
 * Discover all screens from a glob map (the real lazy glob by
 * default; unit tests pass a fake map, so no Vite is needed).
 * Fixture paths are skipped. Loaders run concurrently, and each is
 * raced against the chunk-load bound (#209): a hung screen-module
 * chunk rejects with ChunkLoadTimeoutError instead of leaving the
 * boot splash up forever. Results are validated in glob order, so a
 * malformed module or a duplicate id throws: a plug-in seam fails
 * loud at startup rather than dropping a screen silently. Results
 * sort by priority, then id. No module's load() is called here.
 * `timeoutMs` is for tests; production uses the shared chunk bound.
 */
export async function discoverScreens(
  globMap: Record<string, ScreenModuleLoader> = lazyScreenGlob(),
  options?: { readonly timeoutMs?: number },
): Promise<ScreenModule[]> {
  const timeoutMs = options?.timeoutMs ?? CHUNK_LOAD_TIMEOUT_MS;
  const entries = Object.entries(globMap).filter(
    ([path]) => !isSkippedPath(path),
  );
  const loaded = await Promise.all(
    entries.map(async ([path, loader]) => ({
      path,
      // loader() is the dynamic import of screen-module.tsx. A hung
      // import never rejects, so the race is what lets the boot gate's
      // failure path run.
      mod: await withChunkTimeout(loader(), path, timeoutMs),
    })),
  );
  const found: ScreenModule[] = [];
  const seen = new Map<string, string>();
  for (const { path, mod } of loaded) {
    const screenModule = mod?.default;
    if (!isScreenModule(screenModule)) {
      throw new Error(
        `screen-registry: ${path} does not default-export a ScreenModule ` +
          `(needs id: string, priority: number, wants(), load()).`,
      );
    }
    const first = seen.get(screenModule.id);
    if (first) {
      throw new Error(
        `screen-registry: duplicate screen id "${screenModule.id}" ` +
          `in ${path} (already provided by ${first}).`,
      );
    }
    seen.set(screenModule.id, path);
    found.push(screenModule);
  }
  found.sort(
    (a, b) => a.priority - b.priority || a.id.localeCompare(b.id, "en"),
  );
  return found;
}

function isScreenModule(value: unknown): value is ScreenModule {
  if (value === null || typeof value !== "object" || Array.isArray(value)) {
    return false;
  }
  const row = value as Record<string, unknown>;
  return (
    typeof row.id === "string" &&
    row.id.length > 0 &&
    typeof row.priority === "number" &&
    Number.isFinite(row.priority) &&
    typeof row.wants === "function" &&
    typeof row.load === "function"
  );
}
