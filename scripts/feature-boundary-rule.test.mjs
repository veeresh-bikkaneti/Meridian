/**
 * Firing proof for the feature-boundary guardrail (TD-LINT-2,
 * eslint/feature-boundary-rule.mjs): a deep import into an enforced
 * feature must fail lint with the message naming the fix, and the
 * neighbouring legal code must not. Runs the real exported config
 * block through ESLint's Linter on virtual files, so the proof
 * cannot drift from the rule CI enforces (the
 * layer-rule.test.mjs pattern).
 */
import { describe, it } from "node:test";
import assert from "node:assert/strict";
import { existsSync } from "node:fs";
import { join } from "node:path";
import { fileURLToPath } from "node:url";
import { Linter } from "eslint";
import tseslint from "typescript-eslint";
import { ENFORCED_FEATURES, featureBoundaryConfig } from "../eslint/feature-boundary-rule.mjs";

const linter = new Linter();

const lint = (code, filename) =>
  linter.verify(
    code,
    [
      {
        files: ["**/*.{ts,tsx}"],
        languageOptions: { ecmaVersion: 2022, sourceType: "module" },
      },
      ...featureBoundaryConfig,
    ],
    { filename },
  );

// Type queries (`typeof import("...")`) exist only in the TypeScript AST.
const lintTs = (code, filename) =>
  linter.verify(
    code,
    [
      {
        files: ["**/*.{ts,tsx}"],
        languageOptions: {
          parser: tseslint.parser,
          parserOptions: { ecmaFeatures: { jsx: true } },
        },
      },
      ...featureBoundaryConfig,
    ],
    { filename },
  );

const hits = (messages, ruleId) => messages.filter((m) => m.ruleId === ruleId);

const PHYSICS_DEEP =
  "Import src/subjects/physics through its public entry (src/subjects/physics/index.ts), " +
  "not src/subjects/physics/items.ts. If the symbol is not exported there, export it from " +
  "index.ts; if two features need it, move it down a layer (ARCHITECTURE.md).";

describe("feature/public-entry", () => {
  it("fires on a deep import into an enforced feature, as an error naming the fix", () => {
    const messages = lint(
      'import { physicsUnits } from "@/subjects/physics/items.ts";\nconsole.log(physicsUnits);\n',
      "src/components/choose.tsx",
    );
    const found = hits(messages, "feature/public-entry");
    assert.equal(found.length, 1, JSON.stringify(messages));
    assert.equal(found[0].severity, 2, JSON.stringify(messages));
    assert.equal(found[0].message, PHYSICS_DEEP);
  });

  it("fires on the real past mistake: a caller importing @/game/coldtrail/store", () => {
    const messages = lint(
      'import { writeColdTrailOpen } from "@/game/coldtrail/store";\nconsole.log(writeColdTrailOpen);\n',
      "src/components/frame-home.tsx",
    );
    const found = hits(messages, "feature/public-entry");
    assert.equal(found.length, 1, JSON.stringify(messages));
    assert.match(found[0].message, /through its public entry \(src\/game\/coldtrail\/index\.ts\), not src\/game\/coldtrail\/store\.ts/);
  });

  it("fires on a deep re-export and a deep dynamic import", () => {
    const reexport = lint('export { writeColdTrailOpen } from "@/game/coldtrail/store.ts";\n', "src/lib/fixture.ts");
    assert.equal(hits(reexport, "feature/public-entry").length, 1, JSON.stringify(reexport));
    const dynamic = lint(
      'const m = await import("@/game/coldtrail/store.ts");\nconsole.log(m);\n',
      "src/components/fixture.ts",
    );
    assert.equal(hits(dynamic, "feature/public-entry").length, 1, JSON.stringify(dynamic));
  });

  it("stays quiet on the same import through the feature index", () => {
    const alias = lint(
      'import { physicsModule } from "@/subjects/physics";\nconsole.log(physicsModule);\n',
      "src/components/choose.tsx",
    );
    assert.deepEqual(hits(alias, "feature/public-entry"), [], JSON.stringify(alias));
    const relative = lint(
      'import { writeColdTrailOpen } from "../game/coldtrail";\nconsole.log(writeColdTrailOpen);\n',
      "src/lib/persisted-screen.ts",
    );
    assert.deepEqual(hits(relative, "feature/public-entry"), [], JSON.stringify(relative));
  });

  it("stays quiet on an import inside the same feature", () => {
    const messages = lint(
      'import { loadColdtrail } from "./store.ts";\nconsole.log(loadColdtrail);\n',
      "src/game/coldtrail/placement.ts",
    );
    assert.deepEqual(hits(messages, "feature/public-entry"), [], JSON.stringify(messages));
  });

  it("stays quiet in test files importing deep", () => {
    const messages = lint(
      'import { physicsUnits } from "@/subjects/physics/items.ts";\nconsole.log(physicsUnits);\n',
      "src/components/fixture.test.ts",
    );
    assert.deepEqual(hits(messages, "feature/public-entry"), [], JSON.stringify(messages));
  });

  it("fires on a deep import into the detective loop and stays quiet through its entry", () => {
    const deep = lint(
      'import { clearLoopStore } from "@/game/loop/store.ts";\nconsole.log(clearLoopStore);\n',
      "src/components/choose.tsx",
    );
    const found = hits(deep, "feature/public-entry");
    assert.equal(found.length, 1, JSON.stringify(deep));
    assert.match(
      found[0].message,
      /through its public entry \(src\/game\/loop\/index\.ts\), not src\/game\/loop\/store\.ts/,
    );
    const entry = lint(
      'import { clearLoopStore } from "@/game/loop";\nconsole.log(clearLoopStore);\n',
      "src/components/choose.tsx",
    );
    assert.deepEqual(hits(entry, "feature/public-entry"), [], JSON.stringify(entry));
  });

  it("fires on the real past mistake: a deep map import from the game composer", () => {
    const messages = lint(
      'import { useMapMode } from "@/map/use-map-mode";\nconsole.log(useMapMode);\n',
      "src/routes/-game-app.tsx",
    );
    const found = hits(messages, "feature/public-entry");
    assert.equal(found.length, 1, JSON.stringify(messages));
    assert.match(
      found[0].message,
      /through its public entry \(src\/map\/index\.ts\), not src\/map\/use-map-mode\.ts/,
    );
    const entry = lint(
      'import { useMapMode } from "@/map";\nconsole.log(useMapMode);\n',
      "src/routes/-game-app.tsx",
    );
    assert.deepEqual(hits(entry, "feature/public-entry"), [], JSON.stringify(entry));
  });

  it("fires on a deep type query and stays quiet on the same query through the entry", () => {
    const deep = lintTs(
      'export type UseMapMode = (typeof import("@/map/use-map-mode"))["useMapMode"];\n',
      "src/components/play.tsx",
    );
    assert.equal(hits(deep, "feature/public-entry").length, 1, JSON.stringify(deep));
    const entry = lintTs(
      'export type UseMapMode = (typeof import("@/map"))["useMapMode"];\n',
      "src/components/play.tsx",
    );
    assert.deepEqual(hits(entry, "feature/public-entry"), [], JSON.stringify(entry));
  });

  it("fires on a lazy map chunk import from outside the map, but not inside its host", () => {
    const code = 'const m = await import("@/map/satellite-map");\nconsole.log(m);\n';
    const outside = lint(code, "src/components/fixture.ts");
    assert.equal(hits(outside, "feature/public-entry").length, 1, JSON.stringify(outside));
    const host = lint(code, "src/map/satellite-map-host.tsx");
    assert.deepEqual(hits(host, "feature/public-entry"), [], JSON.stringify(host));
  });

  it("stays quiet in a test file importing deep into the map", () => {
    const messages = lint(
      'import { readMapMode } from "@/map/capability.ts";\nconsole.log(readMapMode);\n',
      "src/lib/map-mode.test.ts",
    );
    assert.deepEqual(hits(messages, "feature/public-entry"), [], JSON.stringify(messages));
  });

  it("fires on a deep import into src/game/age-profile/store.ts and stays quiet on the entry", () => {
    const deep = lint(
      'import { loadProfile } from "@/game/age-profile/store.ts";\nconsole.log(loadProfile);\n',
      "src/components/play.tsx",
    );
    const found = hits(deep, "feature/public-entry");
    assert.equal(found.length, 1, JSON.stringify(deep));
    assert.equal(found[0].severity, 2, JSON.stringify(deep));
    assert.match(
      found[0].message,
      /through its public entry \(src\/game\/age-profile\/index\.ts\), not src\/game\/age-profile\/store\.ts/,
    );
    const entry = lint(
      'import { loadProfile } from "@/game/age-profile";\nconsole.log(loadProfile);\n',
      "src/components/play.tsx",
    );
    assert.deepEqual(hits(entry, "feature/public-entry"), [], JSON.stringify(entry));
    const relativeEntry = lint(
      'import { loadProfile } from "../age-profile/index.ts";\nconsole.log(loadProfile);\n',
      "src/game/run.ts",
    );
    assert.deepEqual(hits(relativeEntry, "feature/public-entry"), [], JSON.stringify(relativeEntry));
  });

  it("fires on a deep import into Maths, quiet through its front door (TD-17.2c)", () => {
    const deep = lint(
      'import { SubjectItemSchema } from "../math/items.ts";\nconsole.log(SubjectItemSchema);\n',
      "src/subjects/chemistry/items.ts",
    );
    const found = hits(deep, "feature/public-entry");
    assert.equal(found.length, 1, JSON.stringify(deep));
    assert.match(
      found[0].message,
      /through its public entry \(src\/subjects\/math\/index\.ts\), not src\/subjects\/math\/items\.ts/,
    );
    const entry = lint(
      'import mathModule from "../math/index.ts";\nconsole.log(mathModule);\n',
      "src/subjects/chemistry/items.ts",
    );
    assert.deepEqual(hits(entry, "feature/public-entry"), [], JSON.stringify(entry));
  });

  it("every ENFORCED_FEATURES entry exists on disk and has an index.ts", () => {
    const repoRoot = fileURLToPath(new URL("..", import.meta.url));
    assert.ok(ENFORCED_FEATURES.length > 0, "ENFORCED_FEATURES must not be empty");
    for (const feature of ENFORCED_FEATURES) {
      assert.ok(existsSync(join(repoRoot, feature)), `${feature} does not exist on disk`);
      const hasIndex =
        existsSync(join(repoRoot, feature, "index.ts")) || existsSync(join(repoRoot, feature, "index.tsx"));
      assert.ok(hasIndex, `${feature} has no index.ts`);
    }
  });
});
