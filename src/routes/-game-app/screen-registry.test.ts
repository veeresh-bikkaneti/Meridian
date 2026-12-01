/**
 * Screen registry (TD-06.19a): discovery from a fake glob map.
 *
 * Plain Node has no import.meta.glob, so every test passes its own
 * map — the same split as src/subjects/kit/registry.test.ts. The
 * seam guards at the bottom read the registry source: the glob must
 * stay lazy, or every screen chunk would land in the entry bundle.
 */
import { readFileSync } from "node:fs";
import { join } from "node:path";
import { fileURLToPath } from "node:url";
import { it } from "node:test";
import assert from "node:assert/strict";
import {
  discoverScreens,
  type ScreenModuleLoader,
} from "./screen-registry.ts";
import { ChunkLoadTimeoutError } from "../../lib/chunk-timeout.ts";
import type { ScreenModule } from "../../game/screens/contract.ts";

function screen(id: string, priority: number, loadCalls: { n: number }): ScreenModule {
  return {
    id,
    priority,
    wants: (state) => state.screen === id,
    load: () => {
      loadCalls.n += 1;
      return Promise.resolve({ default: () => null });
    },
  };
}

function globOf(
  entries: Record<string, ScreenModule>,
): Record<string, ScreenModuleLoader> {
  const out: Record<string, ScreenModuleLoader> = {};
  for (const [path, mod] of Object.entries(entries)) {
    out[path] = () => Promise.resolve({ default: mod });
  }
  return out;
}

it("discovers only real screens, sorted by priority then id", async () => {
  const calls = { n: 0 };
  const found = await discoverScreens(
    globOf({
      "/src/game/coldtrail/screen-module.tsx": screen("trail", 20, calls),
      "/src/components/home/screen-module.tsx": screen("home", 10, calls),
      "/src/game/__fixtures__/screen-module.tsx": screen("fixture", 1, calls),
    }),
  );
  assert.deepEqual(
    found.map((s) => s.id),
    ["home", "trail"],
  );
});

it("never calls a screen's load() at discovery time", async () => {
  const calls = { n: 0 };
  const found = await discoverScreens(
    globOf({ "/src/game/coldtrail/screen-module.tsx": screen("trail", 1, calls) }),
  );
  assert.equal(found.length, 1);
  assert.equal(calls.n, 0);
  assert.equal(found[0]?.wants({ screen: "trail", subjectId: null }), true);
  assert.equal(found[0]?.wants({ screen: "home", subjectId: null }), false);
});

it("throws on a duplicate screen id", async () => {
  const calls = { n: 0 };
  await assert.rejects(
    discoverScreens(
      globOf({
        "/src/a/screen-module.tsx": screen("same", 1, calls),
        "/src/b/screen-module.tsx": screen("same", 2, calls),
      }),
    ),
    /duplicate screen id "same"/,
  );
});

it("throws on a malformed screen module", async () => {
  const bad: Record<string, ScreenModuleLoader> = {
    "/src/a/screen-module.tsx": () =>
      Promise.resolve({ default: { id: "x" } }),
  };
  await assert.rejects(discoverScreens(bad), /does not default-export/);
});

it("keeps the glob lazy: loaders are functions, never eager modules", () => {
  const source = readFileSync(new URL("./screen-registry.ts", import.meta.url), "utf8");
  assert.doesNotMatch(source, /eager\s*:/);
  assert.match(source, /import\.meta\.glob\("\/src\/\*\*\/screen-module\.tsx"\)/);
  // #209: the boot gate waits on this promise. An unbounded loader
  // that never settles would pin BootSplash with no error card.
  assert.match(source, /withChunkTimeout\(loader\(\), path, timeoutMs\)/);
});

it("a hung loader rejects with ChunkLoadTimeoutError naming its path", async () => {
  const hung: ScreenModuleLoader = () => new Promise(() => {});
  const started = Date.now();
  await assert.rejects(
    discoverScreens(
      { "/src/game/loop/screen-module.tsx": hung },
      { timeoutMs: 30 },
    ),
    (err: unknown) => {
      assert.ok(err instanceof ChunkLoadTimeoutError);
      assert.equal(err.chunkLabel, "/src/game/loop/screen-module.tsx");
      assert.equal(err.timeoutMs, 30);
      return true;
    },
  );
  assert.ok(Date.now() - started < 2_000, "the rejection lands at the bound, not eventually");
});

it("a loader rejection passes through untouched", async () => {
  // Chunk classification keys off the original dynamic-import message.
  // Wrapping it would hide a failed screen-module fetch from that check.
  const original = new Error("Failed to fetch dynamically imported module");
  const loader: ScreenModuleLoader = () => Promise.reject(original);
  await assert.rejects(
    discoverScreens({ "/src/a/screen-module.tsx": loader }, { timeoutMs: 1_000 }),
    (err: unknown) => err === original,
  );
});

it("loads glob entries concurrently: every loader starts before any resolves", async () => {
  const started: string[] = [];
  const resolvers = new Map<string, () => void>();
  const deferredLoader = (id: string): ScreenModuleLoader => {
    const calls = { n: 0 };
    return () => {
      started.push(id);
      return new Promise((resolve) => {
        resolvers.set(id, () =>
          resolve({ default: screen(id, 10, calls) }),
        );
      });
    };
  };
  const pending = discoverScreens({
    "/src/a/screen-module.tsx": deferredLoader("a"),
    "/src/b/screen-module.tsx": deferredLoader("b"),
    "/src/c/screen-module.tsx": deferredLoader("c"),
  });
  // Every loader starts synchronously inside discoverScreens, before any
  // of them resolves (the resolvers have not been called yet). A
  // sequential implementation would have started only "a" here.
  assert.deepEqual(started, ["a", "b", "c"]);
  for (const resolve of resolvers.values()) resolve();
  const found = await pending;
  assert.deepEqual(
    found.map((s) => s.id),
    ["a", "b", "c"],
  );
});

it("sorts discovered screens by priority, then id", async () => {
  const calls = { n: 0 };
  const found = await discoverScreens(
    globOf({
      "/src/game/coldtrail/screen-module.tsx": screen("coldtrail", 20, calls),
      "/src/game/loop/screen-module.tsx": screen("geodetective", 10, calls),
      "/src/game/demo/screen-module.tsx": screen("demo", 30, calls),
    }),
  );
  assert.deepEqual(
    found.map((s) => s.id),
    ["geodetective", "coldtrail", "demo"],
  );
});

it("discovers the real screens through the production glob (Vite SSR)", async () => {
  // #645 nit 1: plain Node has no import.meta.glob, so the fake-map
  // tests above cannot prove the production path finds the real
  // modules. This test evaluates the real glob through a Vite dev
  // server in SSR mode (minimal config, repo config file NOT loaded)
  // and calls discoverScreens() with no fake map.
  const { createServer } = await import("vite");
  const { default: react } = await import("@vitejs/plugin-react");
  const root = fileURLToPath(new URL("../../..", import.meta.url));
  const server = await createServer({
    root,
    configFile: false,
    logLevel: "silent",
    server: { middlewareMode: true },
    appType: "custom",
    plugins: [react()],
    resolve: { alias: { "@": join(root, "src") } },
  });
  try {
    const mod = await server.ssrLoadModule(
      "/src/routes/-game-app/screen-registry.ts",
    );
    const found = (await mod.discoverScreens()) as ScreenModule[];
    // Real modules, in registry order (priority, then id).
    // Real modules only. A proof module must not ship: the fake-map
    // test above is the third-module plug-in proof.
    assert.deepEqual(
      found.map((s) => s.id),
      ["geodetective", "coldtrail"],
    );
    assert.ok(!found.some((s) => s.id === "demo"));
    // Fixture paths never enter the discovered list.
    assert.ok(!found.some((s) => s.id === "fixture"));
    // No module's load() ran: the host chunks never executed in SSR.
    // (They appear in the module graph as static dependencies of the
    // screen modules' dynamic import() — import analysis registers
    // them — but an unexecuted entry has no ssrModule.)
    for (const host of ["GeoDetectiveHost.tsx", "ColdTrailHost.tsx"]) {
      for (const [id, node] of server.moduleGraph.idToModuleMap) {
        if (id.endsWith(host)) {
          assert.ok(
            !node.ssrModule,
            `${host} must not load at discovery time`,
          );
        }
      }
    }
  } finally {
    await server.close();
  }
});
