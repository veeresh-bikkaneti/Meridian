/**
 * Screen registry (TD-06.19a): discovery from a fake glob map.
 *
 * Plain Node has no import.meta.glob, so every test passes its own
 * map — the same split as src/subjects/kit/registry.test.ts. The
 * seam guards at the bottom read the registry source: the glob must
 * stay lazy, or every screen chunk would land in the entry bundle.
 */
import { readFileSync } from "node:fs";
import { it } from "node:test";
import assert from "node:assert/strict";
import {
  discoverScreens,
  type ScreenModuleLoader,
} from "./screen-registry.ts";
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
      "/src/game/coldtrail/screen-module.test.tsx": screen("testfile", 1, calls),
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
});
