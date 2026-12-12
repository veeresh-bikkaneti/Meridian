/**
 * territory-preload.ts — the entry-graph-safe way to START the territory
 * load (TD-06.17b, issue #621).
 *
 * Why this file exists: `territory.ts` (the loader plus the sync readers)
 * builds into its own ~5.6 KB gzip chunk, and any STATIC import of it
 * from the shell puts that chunk in the first-load preload set — even
 * though the shell only ever calls one thing from it: "start loading the
 * country data." The data itself has been lazy since F2b; this starter
 * makes the loader module lazy too. The shell (use-shell-router,
 * use-run-controller, Choose) imports THIS file. Play is composed into
 * the shell bundle too, so play-loaded and the result card start the
 * load here as well, and the two sync readers that scoring and
 * reverse-geocode need are delegated below. The lazy screens (Loop,
 * Trail) still import `territory.ts` directly from their own chunks
 * for `unitForLoopTarget`, which has no first-load consumer.
 *
 * The contract is `preloadTerritory`'s own, unchanged:
 * - Never rejects. Boot restore, openRun, and the card prefetches await
 *   or fire-and-forget this; a rejection would break run starts.
 * - Every call delegates to the real `preloadTerritory()`, so the data
 *   loader's own memoization and retry-eviction behave exactly as
 *   before. Only the MODULE import is cached here (a loaded module
 *   stays loaded); if the module import itself fails (a chunk error),
 *   the cached promise is evicted and the call resolves, so the next
 *   call retries the import instead of reusing the corpse.
 *
 * This module is also the sync READ path for the two first-load
 * consumers of `territoryAt` (scoring.ts, reverse-geocode.ts): Play is
 * composed into the shell bundle, so a static import from either would
 * re-enter the preload set through the back door. `territoryAt` below
 * delegates to the loaded module and fails closed to null until it
 * lands — the same answer territory.ts gives before its data loads.
 * Every gameplay path starts the load through this starter (pinned in
 * territory-lazy-boundary.test.ts), so by the time a read can matter,
 * the module is here.
 */
import type {
  preloadTerritory as preloadTerritoryImpl,
  territoryAt as territoryAtImpl,
} from "./territory.ts";
import type { LonLat } from "./types.ts";

type TerritoryModule = {
  preloadTerritory: typeof preloadTerritoryImpl;
  territoryAt: typeof territoryAtImpl;
};

/** The module import, behind a named binding so tests can substitute a
 * failing importer (see setTerritoryModuleImporter below). */
function importTerritoryModule(): Promise<TerritoryModule> {
  return import("./territory.ts");
}

let moduleImporter: () => Promise<TerritoryModule> = importTerritoryModule;
let modulePromise: Promise<TerritoryModule | null> | null = null;
let loadedModule: TerritoryModule | null = null;

function loadTerritoryModule(): Promise<TerritoryModule | null> {
  if (!modulePromise) {
    // A synchronously-throwing importer (a test seam can; the real
    // import() cannot) must fail closed like a rejected import, never
    // throw out of a reader.
    let attempt: Promise<TerritoryModule>;
    try {
      attempt = moduleImporter();
    } catch {
      attempt = Promise.reject(new Error("territory module import threw"));
    }
    modulePromise = attempt.then(
      (mod) => {
        loadedModule = mod;
        return mod;
      },
      () => {
        // Chunk-level failure: evict so the next call retries, and
        // resolve null — the caller maps that to "not loaded", the
        // same fail-closed state as a failed data load. Deliberately
        // NOT wired into the chunk-reload flow: this chunk is an
        // enhancement (bonus + naming), so a stale-deploy 404 leaves
        // the game fully playable with those values absent — never
        // wrong — until the next start retries, instead of reloading
        // the page over a non-critical chunk.
        modulePromise = null;
        return null;
      },
    );
  }
  return modulePromise;
}

/** Synchronous territory lookup, delegated to the loaded module.
 * Returns null until the module lands (and, inside the module, until
 * its data lands) — fail-closed, exactly like territory.ts's own
 * reader before the preload. A read before any preload also kicks the
 * module import, so a later read in the same session delegates. */
export function territoryAt(
  point: LonLat,
): ReturnType<typeof territoryAtImpl> {
  if (!loadedModule) {
    void loadTerritoryModule();
    return null;
  }
  return loadedModule.territoryAt(point);
}

/** Start (or re-start, after a failed data load) the territory data
 * load. Resolves once the data lands or the load settles as failed;
 * never rejects. Same contract as territory.ts's preloadTerritory,
 * including the optional timeout bound (#209), forwarded untouched. */
export function preloadTerritory(timeoutMs?: number): Promise<void> {
  return loadTerritoryModule().then((mod) =>
    mod ? mod.preloadTerritory(timeoutMs) : undefined,
  );
}

/**
 * Intent prefetch for edition/case cards (Home + Map Games shelf):
 * hover/press starts the countries data load; fire-and-forget —
 * preloadTerritory never rejects and openRun awaits it before a run
 * commits, so a cold prefetch changes only the wait. Data only,
 * never a component chunk (Core F-4: a failed import() is
 * negatively cached for the document's life). Focus is the weakest
 * intent signal (#211), so the focus variant is Save-Data gated;
 * pointer intent is deliberate and stays ungated.
 */
export function prefetchTerritoryData(): void {
  void preloadTerritory();
}

/** The focus-triggered variant: skipped entirely under Save-Data. */
export function prefetchTerritoryDataOnFocus(): void {
  try {
    if (
      (navigator as Navigator & { connection?: { saveData?: boolean } })
        .connection?.saveData
    ) {
      return;
    }
  } catch {
    /* no connection signal: prefetch as usual */
  }
  prefetchTerritoryData();
}

/** Helper: substitute the module importer and reset the cached module
 * promise, so the failure contract (never rejects, retry eviction) is
 * exercised end-to-end by territory-preload.test.ts. Pass null to
 * restore the real import. */
export function setTerritoryModuleImporter(
  importer: (() => Promise<TerritoryModule>) | null,
): void {
  moduleImporter = importer ?? importTerritoryModule;
  modulePromise = null;
  loadedModule = null;
}
