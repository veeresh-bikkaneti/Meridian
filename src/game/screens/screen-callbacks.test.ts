/**
 * Screen callback pins (TD-06.19c review cure).
 *
 * The frame helper always hands a claimed screen an onLeave that
 * clears the module's own shell flag. Inside the module, the adapter
 * forwards that callback to its host with a `?? noop` default for
 * callers that pass none. The hole this file closes: an adapter that
 * accepts onLeave but never forwards it would render a Leave control
 * that silently does nothing, and no test would notice. So every
 * production screen module is pinned here — face fields present, the
 * module claims only its own flag, and the adapter source forwards
 * onLeave to the host element.
 *
 * The modules are .tsx, which plain Node cannot load, so they are
 * evaluated through a Vite dev server in SSR mode — the same pattern
 * as the production-glob test in screen-registry.test.ts.
 *
 * The forwarding check is a small pure matcher so the test can prove
 * it bites: the last test feeds it an adapter that drops the callback
 * and requires a miss.
 */
import { readFileSync } from "node:fs";
import { join } from "node:path";
import { fileURLToPath } from "node:url";
import { describe, it } from "node:test";
import assert from "node:assert/strict";
import type { ScreenModule } from "./contract.ts";

const root = fileURLToPath(new URL("../../..", import.meta.url));

const productionScreens: { id: string; modulePath: string; sourcePath: string }[] = [
  {
    id: "geodetective",
    modulePath: "/src/game/loop/screen-module.tsx",
    sourcePath: "src/game/loop/screen-module.tsx",
  },
  {
    id: "coldtrail",
    modulePath: "/src/game/coldtrail/screen-module.tsx",
    sourcePath: "src/game/coldtrail/screen-module.tsx",
  },
];

/** True when an adapter source hands its onLeave prop to the host element. */
function adapterForwardsOnLeave(source: string): boolean {
  return /onLeave=\{onLeave \?\?/.test(source);
}

async function loadProductionScreens(): Promise<Map<string, ScreenModule>> {
  const { createServer } = await import("vite");
  const { default: react } = await import("@vitejs/plugin-react");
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
    const found = new Map<string, ScreenModule>();
    for (const { modulePath } of productionScreens) {
      const mod = await server.ssrLoadModule(modulePath);
      found.set((mod.default as ScreenModule).id, mod.default as ScreenModule);
    }
    return found;
  } finally {
    await server.close();
  }
}

describe("production screen modules carry their full face", async () => {
  const screens = await loadProductionScreens();
  for (const { id } of productionScreens) {
    const module = screens.get(id);
    assert.ok(module, `${id} screen module must load`);

    it(`${id}: surface, loading label, and release flag are present`, () => {
      assert.ok(module.surface, `${id} must name its error-card surface`);
      assert.ok(module.loadingLabel, `${id} must name its loading label`);
      assert.ok(module.releaseFlag, `${id} must name the flag its leave clears`);
    });

    it(`${id}: claims only its own open flag`, () => {
      const mine: Record<string, boolean> = { loopOpen: false, coldTrailOpen: false };
      mine[module.releaseFlag as string] = true;
      assert.equal(module.wants({ screen: "", subjectId: null, open: mine }), true);
      const none: Record<string, boolean> = { loopOpen: false, coldTrailOpen: false };
      assert.equal(module.wants({ screen: "", subjectId: null, open: none }), false);
    });
  }
});

describe("production screen adapters forward onLeave to their host", () => {
  for (const { id, sourcePath } of productionScreens) {
    it(`${id}: the adapter passes onLeave through, never drops it`, () => {
      const source = readFileSync(join(root, sourcePath), "utf8");
      assert.ok(
        adapterForwardsOnLeave(source),
        `${sourcePath} must render its host with onLeave={onLeave ?? ...}; ` +
          "an adapter that drops the callback strands the player on a dead Leave control",
      );
    });
  }

  it("the matcher bites: an adapter that drops onLeave fails the check", () => {
    const dropping = "default: ({ onLeave }) => <Host />";
    assert.equal(adapterForwardsOnLeave(dropping), false);
    const swallowing = "default: () => <Host onLeave={() => {}} />";
    assert.equal(adapterForwardsOnLeave(swallowing), false);
  });
});
