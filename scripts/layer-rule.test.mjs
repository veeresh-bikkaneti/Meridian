/**
 * Firing proof for the architecture guardrails (eslint/layer-rule.mjs):
 * an upward import, a feature-screen cross import, the folded-in
 * game -> subjects ban, and each raw-I/O shape must fail lint, and
 * the neighbouring legal code must not. Runs the real exported
 * config blocks through ESLint's Linter on virtual files, so the
 * proof cannot drift from the rules CI enforces (the
 * game-boundary-rule.test.mjs pattern).
 */
import { describe, it } from "node:test";
import assert from "node:assert/strict";
import { mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { pathToFileURL, fileURLToPath } from "node:url";
import { Linter } from "eslint";
import { layerArchConfigs } from "../eslint/layer-rule.mjs";

const linter = new Linter();

const lint = (code, filename) =>
  linter.verify(
    code,
    [
      {
        files: ["**/*.{ts,tsx}"],
        languageOptions: { ecmaVersion: 2022, sourceType: "module" },
      },
      ...layerArchConfigs,
    ],
    { filename },
  );

const hits = (messages, ruleId) => messages.filter((m) => m.ruleId === ruleId);

describe("layer/no-upward-import", () => {
  it("fires on an upward import (domain file importing a feature screen)", () => {
    const messages = lint(
      'import { LoopScreen } from "./loop/LoopScreen.tsx";\nconsole.log(LoopScreen);\n',
      "src/game/fixture-store.ts",
    );
    assert.equal(hits(messages, "layer/no-upward-import").length, 1, JSON.stringify(messages));
  });

  it("names the ARCHITECTURE.md layer numbers in an upward-import message", () => {
    const messages = lint(
      'import { InfoPage } from "../grownups/info-page.tsx";\nconsole.log(InfoPage);\n',
      "src/components/ui/fixture.tsx",
    );
    const found = hits(messages, "layer/no-upward-import");
    assert.equal(found.length, 1, JSON.stringify(messages));
    assert.equal(
      found[0].message,
      "Upward import: shared-ui (layer 4) must not import feature (layer 5). Imports point down only — move the shared code down a layer (see ARCHITECTURE.md).",
    );
  });

  it("fires on a feature screen importing another feature area", () => {
    const messages = lint(
      'import { InfoPage } from "../grownups/info-page.tsx";\nconsole.log(InfoPage);\n',
      "src/components/fixture-screen.tsx",
    );
    assert.equal(hits(messages, "layer/no-upward-import").length, 1, JSON.stringify(messages));
  });

  it("fires on src/game importing src/subjects (the folded-in PR 533 ban)", () => {
    const messages = lint(
      'import { clearAllSubjectProgress } from "../subjects/shared/subject-progress.ts";\nconsole.log(clearAllSubjectProgress);\n',
      "src/game/fixture-reset.ts",
    );
    const found = hits(messages, "layer/no-upward-import");
    assert.equal(found.length, 1, JSON.stringify(messages));
    assert.match(found[0].message, /never the reverse/);
  });

  it("fires on src/game re-exporting from src/subjects, with the game message", () => {
    for (const code of [
      'export { thing } from "../subjects/shared/subject-progress.ts";\n',
      'export * from "../subjects/shared/subject-progress.ts";\n',
    ]) {
      const messages = lint(code, "src/game/fixture-reset.ts");
      const found = hits(messages, "layer/no-upward-import");
      assert.equal(found.length, 1, `${code} -> ${JSON.stringify(messages)}`);
      assert.match(found[0].message, /never the reverse/);
    }
  });

  it("fires on src/game dynamically importing src/subjects, with the game message", () => {
    const messages = lint(
      'const m = await import("../subjects/shared/subject-progress.ts");\nconsole.log(m);\n',
      "src/game/fixture-reset.ts",
    );
    const found = hits(messages, "layer/no-upward-import");
    assert.equal(found.length, 1, JSON.stringify(messages));
    assert.match(found[0].message, /never the reverse/);
  });

  it("fires on an upward re-export (feature screen re-exporting the shell router)", () => {
    const messages = lint('export { router } from "../router.tsx";\n', "src/components/fixture-screen.tsx");
    const found = hits(messages, "layer/no-upward-import");
    assert.equal(found.length, 1, JSON.stringify(messages));
    assert.match(found[0].message, /Upward import/);
  });

  it("stays quiet on a feature screen importing a shell part (layer 4 shared UI)", () => {
    const messages = lint(
      'import { SiteHeader } from "../ui/site-header.tsx";\nconsole.log(SiteHeader);\n',
      "src/components/grownups/fixture-screen.tsx",
    );
    assert.deepEqual(hits(messages, "layer/no-upward-import"), []);
  });

  it("stays quiet when two top-level src/components files import each other (one shared area, components/root)", () => {
    const messages = lint(
      'import { helper } from "./fixture-helper.ts";\nconsole.log(helper);\n',
      "src/components/fixture-screen.tsx",
    );
    assert.deepEqual(hits(messages, "layer/no-upward-import"), []);
  });

  it("fires on a feature screen importing another feature area (grownups -> board)", () => {
    const messages = lint(
      'import { Board } from "../board/fixture-board.tsx";\nconsole.log(Board);\n',
      "src/components/grownups/fixture-screen.tsx",
    );
    assert.equal(hits(messages, "layer/no-upward-import").length, 1, JSON.stringify(messages));
  });

  it("fires on a nested src/game file importing src/subjects, with the game message", () => {
    const messages = lint(
      'import { thing } from "../../subjects/math/fixture.ts";\nconsole.log(thing);\n',
      "src/game/loop/fixture-store.ts",
    );
    const found = hits(messages, "layer/no-upward-import");
    assert.equal(found.length, 1, JSON.stringify(messages));
    assert.match(found[0].message, /never the reverse/);
  });

  it("stays quiet on style, image and JSON imports from components and lib (TD-04.2: assets are the lowest layer)", () => {
    const cases = [
      ['import "./age-profile/age-profile.css";\n', "src/components/ui/grandpa-coffee-run.tsx"],
      ['import img from "@/assets/home-v5/globe-fallback.webp";\nconsole.log(img);\n', "src/components/home-globe.tsx"],
      ['import media from "../../assets/home-v5/locked-tile-media";\nconsole.log(media);\n', "src/components/age-profile/LockedTileFilm.tsx"],
      ['import meta from "./site.json";\nconsole.log(meta);\n', "src/lib/og/share-meta.ts"],
      ['import "../components/age-profile/age-profile.css";\n', "src/lib/fixture-helper.ts"],
    ];
    for (const [code, file] of cases) {
      const messages = lint(code, file);
      assert.deepEqual(hits(messages, "layer/no-upward-import"), [], `${file} -> ${JSON.stringify(messages)}`);
    }
  });

  it("fires on a code file under src/assets importing a screen (TD-04.2)", () => {
    const messages = lint(
      'import { HomeGlobe } from "../../components/home-globe.tsx";\nconsole.log(HomeGlobe);\n',
      "src/assets/home-v5/fixture.ts",
    );
    const found = hits(messages, "layer/no-upward-import");
    assert.equal(found.length, 1, JSON.stringify(messages));
    assert.match(found[0].message, /Upward import: content \(layer 1\) must not import feature \(layer 5\)/);
  });

  it("stays quiet on a downward import and on subjects importing game", () => {
    const down = lint(
      'import { clearAllSubjectProgress } from "./subject-progress-store-key.ts";\nconsole.log(clearAllSubjectProgress);\n',
      "src/game/fixture-reset.ts",
    );
    assert.deepEqual(hits(down, "layer/no-upward-import"), []);
    const subjectsSide = lint(
      'import { clearAllSubjectProgress } from "../../game/subject-progress-store-key.ts";\nconsole.log(clearAllSubjectProgress);\n',
      "src/subjects/shared/fixture-progress.ts",
    );
    assert.deepEqual(hits(subjectsSide, "layer/no-upward-import"), []);
  });

  it("fires on a kit file importing a screen (TD-04.3: kit is content, layer 1)", () => {
    const messages = lint(
      'import { SubjectCase } from "../shared/SubjectCase.tsx";\nconsole.log(SubjectCase);\n',
      "src/subjects/kit/fixture.ts",
    );
    const found = hits(messages, "layer/no-upward-import");
    assert.equal(found.length, 1, JSON.stringify(messages));
    assert.match(found[0].message, /Upward import: content \(layer 1\) must not import feature \(layer 5\)/);
  });

  it("stays quiet when a subject items.ts imports the kit (TD-04.3)", () => {
    const messages = lint(
      'import type { AgeGroup } from "../kit/types.ts";\nconsole.log("x");\n',
      "src/subjects/math/items.ts",
    );
    assert.deepEqual(hits(messages, "layer/no-upward-import"), [], JSON.stringify(messages));
  });
});

describe("platform/no-raw-io", () => {
  it("mutation check: a raw fetch() outside src/platform fails as an error, not a warning", () => {
    const messages = lint('fetch("/api/x");\n', "src/components/fixture-screen.tsx");
    const hits_ = hits(messages, "platform/no-raw-io");
    assert.equal(hits_.length, 1, JSON.stringify(messages));
    assert.equal(hits_[0].severity, 2, JSON.stringify(messages));
  });

  it("fires on fetch(, new Audio( and localStorage outside src/platform", () => {
    const file = "src/components/fixture-screen.tsx";
    for (const code of [
      'fetch("/api/x");\n',
      'window.fetch("/api/x");\n',
      "const a = new Audio(\"/x.mp3\");\nconsole.log(a);\n",
      'localStorage.getItem("k");\n',
      'sessionStorage.setItem("k", "v");\n',
    ]) {
      const messages = lint(code, file);
      assert.equal(hits(messages, "platform/no-raw-io").length, 1, `${code} -> ${JSON.stringify(messages)}`);
    }
  });

  it("fires on computed global access (bracket forms of fetch and storage)", () => {
    const file = "src/components/fixture-screen.tsx";
    for (const code of [
      'globalThis["fetch"]("/api/x");\n',
      'window["fetch"]("/api/x");\n',
      'window["localStorage"].getItem("k");\n',
      'globalThis["sessionStorage"].setItem("k", "v");\n',
    ]) {
      const messages = lint(code, file);
      assert.equal(hits(messages, "platform/no-raw-io").length, 1, `${code} -> ${JSON.stringify(messages)}`);
    }
  });

  it("stays quiet inside src/platform and in test files", () => {
    const port = lint('fetch("/api/x");\nlocalStorage.getItem("k");\n', "src/platform/http.ts");
    assert.deepEqual(hits(port, "platform/no-raw-io"), []);
    const test = lint('fetch("/api/x");\n', "src/components/fixture-screen.test.ts");
    assert.deepEqual(hits(test, "platform/no-raw-io"), []);
  });

describe("layer/no-reexport (TD-06.4)", () => {
  it("mutation check: a re-export in scope fails as an error, not a warning", () => {
    const messages = lint('export { assetBase } from "../lib/asset-base.ts";\n', "src/components/fixture.ts");
    const found = hits(messages, "layer/no-reexport");
    assert.equal(found.length, 1, JSON.stringify(messages));
    assert.equal(found[0].severity, 2, JSON.stringify(messages));
  });

  it("fires on a downward re-export, where no-upward-import stays quiet", () => {
    // The ban is about the middleman, not the direction: a feature
    // file re-exporting a domain helper is a legal import edge and
    // still a banned re-export.
    const messages = lint('export { assetBase } from "../lib/asset-base.ts";\n', "src/components/fixture.ts");
    assert.deepEqual(hits(messages, "layer/no-upward-import"), []);
    assert.equal(hits(messages, "layer/no-reexport").length, 1, JSON.stringify(messages));
  });

  it("fires on both re-export shapes", () => {
    const file = "src/components/fixture.ts";
    for (const code of [
      'export { thing } from "../lib/fixture.ts";\n',
      'export * from "../lib/fixture.ts";\n',
    ]) {
      const messages = lint(code, file);
      assert.equal(hits(messages, "layer/no-reexport").length, 1, `${code} -> ${JSON.stringify(messages)}`);
    }
    // `export type { ... } from` (and the inline `type` modifier)
    // need the TypeScript parser, which this espree harness does not
    // run: the live planted failure in play.tsx (G3 proof) covers
    // those shapes through lint:arch.
  });

  it("fires in src/routes and src/subjects/shared too", () => {
    for (const file of ["src/routes/fixture.tsx", "src/subjects/shared/fixture.ts"]) {
      const messages = lint('export { thing } from "../lib/fixture.ts";\n', file);
      assert.equal(hits(messages, "layer/no-reexport").length, 1, `${file} -> ${JSON.stringify(messages)}`);
    }
  });

  it("stays quiet on a local export with no source, and on re-exports outside scope", () => {
    const local = lint("const thing = 1;\nexport { thing };\n", "src/components/fixture.ts");
    assert.deepEqual(hits(local, "layer/no-reexport"), []);
    for (const file of ["src/game/fixture.ts", "src/lib/fixture.ts", "src/map/fixture.ts", "src/subjects/math/fixture-items.ts"]) {
      const messages = lint('export { thing } from "../lib/fixture.ts";\n', file);
      assert.deepEqual(hits(messages, "layer/no-reexport"), [], `${file} -> ${JSON.stringify(messages)}`);
    }
  });

  it("stays quiet in test files", () => {
    const messages = lint('export { thing } from "../lib/fixture.ts";\n', "src/components/fixture.test.ts");
    assert.deepEqual(hits(messages, "layer/no-reexport"), []);
  });

  it("pins the message: names the ban and the fix", () => {
    const messages = lint('export { thing } from "../lib/fixture.ts";\n', "src/components/fixture.ts");
    const found = hits(messages, "layer/no-reexport");
    assert.equal(found.length, 1, JSON.stringify(messages));
    assert.match(found[0].message, /Re-export .* banned.*import from the defining module instead/);
  });
});

  it("baseline is per-violation: one listed fetch() is suppressed, a second unlisted one fires", async () => {
    // The production baseline no longer holds a fetch() row (TD-02.7
    // cured the last one). This case injects its own baseline next
    // to a copy of the rule, so the proof does not depend on a
    // production row.
    const repoRoot = fileURLToPath(new URL("..", import.meta.url));
    const dir = mkdtempSync(join(repoRoot, ".layer-rule-fixture-"));
    const file = "src/fixture/per-violation.tsx";
    try {
      writeFileSync(join(dir, "layer-rule.mjs"), readFileSync(new URL("../eslint/layer-rule.mjs", import.meta.url)));
      writeFileSync(
        join(dir, "layer-baseline.json"),
        JSON.stringify({
          noUpwardImport: [],
          noRawIo: [`${file}|fetch()`],
        }),
      );
      const injected = await import(pathToFileURL(join(dir, "layer-rule.mjs")).href);
      const local = new Linter();
      const verify = (code) =>
        local.verify(
          code,
          [
            {
              files: ["**/*.{ts,tsx}"],
              languageOptions: { ecmaVersion: 2022, sourceType: "module" },
            },
            ...injected.layerArchConfigs,
          ],
          { filename: file },
        );
      const one = verify('fetch("/api/x");\n');
      assert.deepEqual(hits(one, "platform/no-raw-io"), [], JSON.stringify(one));
      const two = verify('fetch("/api/x");\nfetch("/api/y");\n');
      assert.equal(hits(two, "platform/no-raw-io").length, 1, JSON.stringify(two));
    } finally {
      rmSync(dir, { recursive: true, force: true });
    }
  });
});
