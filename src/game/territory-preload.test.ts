/**
 * territory-preload.ts — the entry-graph starter for the territory load
 * (TD-06.17b, issue #621). Executed, not source-pinned, in the
 * territory-failure.test.ts style: the starter must keep
 * preloadTerritory's contract (never rejects; a failed MODULE import
 * evicts so the next call retries; every call delegates to the real
 * preload, so data-load retries still reach territory.ts). This file
 * runs in its own process so the module state starts fresh.
 */
import assert from "node:assert/strict";
import test from "node:test";
import {
  preloadTerritory,
  setTerritoryModuleImporter,
  territoryAt,
} from "./territory-preload.ts";

test("a failed module import never rejects, and the next call retries the import", async () => {
  let attempts = 0;
  setTerritoryModuleImporter(() => {
    attempts += 1;
    return Promise.reject(new Error("simulated chunk failure"));
  });
  try {
    await assert.doesNotReject(() => preloadTerritory());
    assert.equal(attempts, 1, "the failing importer ran once");

    // Retry eviction: the failed import must not poison the cache.
    await assert.doesNotReject(() => preloadTerritory());
    assert.equal(attempts, 2, "the retry re-imports (failed import was evicted)");
  } finally {
    setTerritoryModuleImporter(null);
  }
});

test("the module import is cached, but every call delegates to the real preload", async () => {
  let imports = 0;
  let preloads = 0;
  setTerritoryModuleImporter(() => {
    imports += 1;
    return Promise.resolve({
      preloadTerritory: () => {
        preloads += 1;
        return Promise.resolve();
      },
      territoryAt: () => null,
    });
  });
  try {
    await preloadTerritory();
    await preloadTerritory();
    await preloadTerritory();
    assert.equal(imports, 1, "the territory module is imported once");
    assert.equal(preloads, 3, "each call reaches the real preloadTerritory (its own retry contract stays live)");
  } finally {
    setTerritoryModuleImporter(null);
  }
});

test("the sync reader fails closed to null before the module lands, then delegates", async () => {
  const paris = { key: "250", name: "France", continent: null } as const;
  let imports = 0;
  setTerritoryModuleImporter(() => {
    imports += 1;
    return Promise.resolve({
      preloadTerritory: () => Promise.resolve(),
      territoryAt: () => paris,
    });
  });
  try {
    // No preload yet in this test's flow: the reader must answer null
    // (fail-closed), never throw and never invent a territory.
    assert.equal(territoryAt([2.35, 48.85]), null, "unloaded module reads fail-closed");
    // Kick-on-read, pinned by name: unlike territory.ts's own reader
    // (which never starts anything), a read here starts the MODULE
    // import — never the data load, which stays preloadTerritory's job.
    assert.equal(imports, 1, "the read kicked exactly one module import");
    await preloadTerritory();
    assert.deepEqual(
      territoryAt([2.35, 48.85]),
      paris,
      "after the load, reads delegate to the real territoryAt",
    );
  } finally {
    setTerritoryModuleImporter(null);
  }
});

test("the timeout bound is forwarded to the real preload untouched", async () => {
  let seenTimeout: number | undefined;
  setTerritoryModuleImporter(() =>
    Promise.resolve({
      preloadTerritory: (timeoutMs?: number) => {
        seenTimeout = timeoutMs;
        return Promise.resolve();
      },
      territoryAt: () => null,
    }),
  );
  try {
    await preloadTerritory(4321);
    assert.equal(seenTimeout, 4321, "a caller's timeout reaches territory.ts as given");
  } finally {
    setTerritoryModuleImporter(null);
  }
});
