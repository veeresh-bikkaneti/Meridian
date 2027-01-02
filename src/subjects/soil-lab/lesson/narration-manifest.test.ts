/** Recorded Soil lesson narration: one af_heart audio file per
 * topic, captions and measured sentence/word timings that match
 * the lesson paragraphs word for word. Regenerate with
 * scripts/record-lesson-narration.py; never hand-edit timings. */
import { describe, it } from "node:test";
import assert from "node:assert/strict";
import { createHash } from "node:crypto";
import { readFileSync, statSync } from "node:fs";
import { SOIL_LESSONS } from "../curriculum/topics.ts";
import {
  validNarrationManifest, type NarrationManifest,
} from "../../../platform/audio/lesson-narration.ts";

const paragraphsOf = (topicId: string): string[] => {
  const lesson = SOIL_LESSONS.find((l) => l.topicId === topicId)!;
  return [lesson.story, lesson.demo, ...lesson.teach, lesson.workedExample];
};

describe("soil lesson narration manifests", () => {
  it("every topic has one recorded narration matching its lesson", () => {
    const audioHashes = new Set<string>();
    for (const lesson of SOIL_LESSONS) {
      const slug = lesson.topicId.replace("soil:", "");
      const manifest = JSON.parse(
        readFileSync(`public/media/soil/${slug}-lesson.narration.json`, "utf8"),
      ) as NarrationManifest;
      assert.ok(validNarrationManifest(manifest), `${slug} manifest validates`);
      assert.equal(manifest.voice, "af_heart", slug);
      assert.equal(manifest.audio, `media/soil/${slug}-lesson.opus`, slug);
      assert.equal(manifest.captions, `media/soil/${slug}-lesson.vtt`, slug);
      const paragraphs = paragraphsOf(lesson.topicId);
      assert.equal(
        manifest.contentHash,
        createHash("sha256").update(paragraphs.join("\n\n")).digest("hex"),
        `${slug} narration matches the current lesson text`,
      );
      assert.deepEqual(manifest.blocks.map((b) => b.text), paragraphs, slug);

      let previousEnd = 0;
      for (const block of manifest.blocks) {
        assert.equal(
          block.words.map((w) => w.text).join(" "), block.text,
          `${slug} words match the paragraph`,
        );
        assert.equal(
          (block.sentences ?? []).map((s) => s.text).join(" "), block.text,
          `${slug} sentences match the paragraph`,
        );
        for (const word of block.words) {
          assert.ok(word.start >= previousEnd && word.end > word.start,
            `${slug} word timings ordered at ${word.text}`);
          assert.ok(word.end <= (manifest.duration ?? 0), `${slug} word inside audio`);
          previousEnd = word.end;
        }
        for (const sentence of block.sentences ?? []) {
          const inside = block.words.filter(
            (w) => w.start >= sentence.start && w.end <= sentence.end);
          assert.equal(inside.map((w) => w.text).join(" "), sentence.text,
            `${slug} sentence timing covers its words`);
        }
      }

      const vtt = readFileSync(`public/${manifest.captions}`, "utf8");
      const captioned = vtt.split("\n").filter((l) => l.startsWith("NARRATOR: "))
        .map((l) => l.replace("NARRATOR: ", "")).join(" ");
      assert.equal(captioned, paragraphs.join(" "), `${slug} captions match`);

      const audio = readFileSync(`public/${manifest.audio}`);
      assert.ok(statSync(`public/${manifest.audio}`).size <= 700_000,
        `${slug} audio within budget`);
      const hash = createHash("sha256").update(audio).digest("hex");
      assert.ok(!audioHashes.has(hash), `${slug} audio is not a duplicate`);
      audioHashes.add(hash);
    }
    assert.equal(audioHashes.size, SOIL_LESSONS.length);
  });
});

describe("soil ADHD lesson UX", () => {
  it("next action, progress, numbered short take, Play before story", () => {
    const ui = readFileSync("src/subjects/soil-lab/lesson/SoilLessonPanel.tsx", "utf8");
    assert.match(ui, /Next action:/); assert.match(ui, /Progress:/);
    assert.match(ui, /lesson\.shortTake\.map/);
    assert.match(ui, /lesson\.covers\.map/);
    assert.match(ui, /lesson\.moreWords\]\.slice\(0, 5\)/);
    assert.match(ui, /Read from paragraph/); assert.match(ui, /minHeight: 44/);
    // Narration Play + story near the top: Play renders before
    // the story, diagrams are collapsed after it, and there is
    // no honor-click practice button.
    // "Read more starts collapsed" is asserted on the rendered
    // panel below, not on source text (rock required fix).
    assert.ok(ui.indexOf("Play narration") < ui.indexOf("the full story in short sections"));
    assert.ok(ui.indexOf("the full story in short sections") < ui.indexOf("Diagrams — tap to open"));
    assert.ok(!ui.includes("Practice done — start"), "no honor-click practice button");
    assert.match(ui, /evaluatePracticeAttempt/);
    assert.match(ui, /certificateLines/);
  });
});

// Rendered read-more behavior (rock required fix): first visit
// collapsed, the learner's open/closed choice survives a remount
// (reload), per topic, with existing progress preserved. The
// save-and-reload half over real backing bytes lives in
// src/platform/storage/envirothon-progress.test.ts.
import { register } from "node:module";
import { createElement } from "react";
import { renderToString } from "react-dom/server";
import { dirname, resolve as resolvePath } from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";

const REPO_ROOT = resolvePath(dirname(fileURLToPath(import.meta.url)), "..", "..", "..", "..");
// Minimal .tsx + asset load hook (same approach as bounded-text.test.ts;
// plate .webp imports stub to empty so the panel renders in node).
const HOOKS_SOURCE = [
  "import { pathToFileURL } from 'node:url';",
  "import { resolve as resolvePath } from 'node:path';",
  "const TS_URL = " +
    JSON.stringify(pathToFileURL(resolvePath(REPO_ROOT, "node_modules/typescript/lib/typescript.js")).href) + ";",
  "export async function load(url, context, nextLoad) {",
  "  if (/\\.(webp|png|jpg|jpeg|svg|css)$/.test(url))",
  "    return { format: 'module', source: 'export default \"\";', shortCircuit: true };",
  "  if (url.endsWith('.tsx')) {",
  "    const { readFileSync } = await import('node:fs');",
  "    const ts = await import(TS_URL);",
  "    const out = ts.transpileModule(readFileSync(new URL(url), 'utf8'), {",
  "      compilerOptions: { jsx: ts.JsxEmit.ReactJSX, module: ts.ModuleKind.ESNext, target: ts.ScriptTarget.ES2022 },",
  "    });",
  "    return { format: 'module', source: out.outputText, shortCircuit: true };",
  "  }",
  "  return nextLoad(url, context);",
  "}",
].join("\n");
register("data:text/javascript," + encodeURIComponent(HOOKS_SOURCE));

const { SoilLessonPanel } = await import("./SoilLessonPanel.tsx");
const { browserEnvirothonProgressStore, saveReadMoreOpen } =
  await import("../../../platform/storage/envirothon-progress.ts");
const { emptyProgress } = await import("../../../game/envirothon/progression.ts");

const readMoreIsOpen = (topicId: string): boolean => {
  const html = renderToString(
    createElement(SoilLessonPanel, { topicId, reduced: true, band: "7-10" as const }));
  const details = html.match(/<details([^>]*)>\s*<summary[^>]*>\s*Read more/);
  assert.ok(details, `Read more details renders for ${topicId}`);
  return /\bopen\b/.test(details[1] ?? "");
};

describe("soil read-more rendered behavior", () => {
  const store = browserEnvirothonProgressStore();

  it("first visit collapsed; open then closed choice survives remount, per topic", () => {
    assert.equal(readMoreIsOpen("soil:formation-horizons"), false, "first visit collapsed");
    saveReadMoreOpen(store, "soil:formation-horizons", true);
    assert.equal(readMoreIsOpen("soil:formation-horizons"), true, "open choice restored on remount");
    assert.equal(readMoreIsOpen("soil:texture-feel"), false, "choice is per topic, neighbour untouched");
    saveReadMoreOpen(store, "soil:formation-horizons", false);
    assert.equal(readMoreIsOpen("soil:formation-horizons"), false, "closed choice restored on remount");
  });

  it("existing progress is preserved and its saved choice renders open", () => {
    const existing = {
      ...emptyProgress(), practiceDone: true,
      tierBest: { beginner: 0.9 }, streak: 2,
      earnedUnlocks: ["beginner" as const], readMoreOpen: true,
    };
    store.save("soil:structure-color-drainage", existing);
    assert.equal(readMoreIsOpen("soil:structure-color-drainage"), true);
    assert.deepEqual(store.load("soil:structure-color-drainage"), existing,
      "rendering never rewrites stored progress");
  });
});
