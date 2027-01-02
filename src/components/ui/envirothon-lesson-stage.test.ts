import { describe, it } from "node:test";
import assert from "node:assert/strict";
import { register } from "node:module";
import { createElement } from "react";
import { renderToString } from "react-dom/server";
import { dirname, resolve as resolvePath } from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";

const REPO_ROOT = resolvePath(dirname(fileURLToPath(import.meta.url)), "..", "..", "..");

// Minimal .tsx load hook (same approach as bounded-text.test.ts).
const HOOKS_SOURCE = [
  "import { pathToFileURL } from 'node:url';",
  "import { resolve as resolvePath } from 'node:path';",
  "const TS_URL = " +
    JSON.stringify(
      pathToFileURL(resolvePath(REPO_ROOT, "node_modules/typescript/lib/typescript.js")).href,
    ) +
    ";",
  "export async function load(url, context, nextLoad) {",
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

const { LessonStage, stagePhase } = await import("./envirothon-lesson-stage.tsx");
const { createEnvirothonProgressPort } = await import("../../game/envirothon/progress-store.ts");
const { finishLesson } = await import("../../game/envirothon/progress-port.ts");
const { emptyProgress } = await import("../../game/envirothon/progression.ts");

const topic = {
  title: "What healthy soil is",
  covers: [{ concept: "soil-structure", label: "soil crumbs" }],
  story: "A story.",
  demo: "A demo.",
  recap: "A recap.",
  guidedAnswer: "Dark crumbs.",
  mini: { explorer: "e", "field-ready": "f", master: "m" },
  flow: [
    { title: "Rain", caption: "Rain falls." },
    { title: "Roots", caption: "Roots drink." },
  ],
  film: { hook: "h", discover: "d", tryIt: "t" },
  narration: ["First block.", "Second block."],
};
const answer = {
  prompt: "Which bed holds water?",
  choices: ["The crumbly bed", "The pale bed"],
  correct: "The crumbly bed",
  derivation: "Crumbs hold water.",
};

function fakeBackend() {
  const store = new Map<string, string>();
  return {
    store,
    getItem: (k: string) => store.get(k) ?? null,
    setItem: (k: string, v: string) => { store.set(k, v); },
    removeItem: (k: string) => { store.delete(k); },
  };
}

function renderStage(port: ReturnType<typeof createEnvirothonProgressPort>, extra = {}) {
  return renderToString(
    createElement(LessonStage, {
      topic,
      topicId: "current-issue:healthy-soil",
      tier: "beginner",
      answer,
      why: "Soil matters.",
      reduced: true,
      solved: false,
      onCorrect: () => {},
      onWrong: () => {},
      port,
      ...extra,
    }),
  );
}

describe("lesson stage gate", () => {
  it("negative: no answer choice is reachable before the lesson is finished", () => {
    const port = createEnvirothonProgressPort(fakeBackend());
    const html = renderStage(port);
    assert.ok(html.includes("Finish lesson"), html);
    assert.ok(!html.includes("The crumbly bed"), "correct choice leaked before lesson");
    assert.ok(!html.includes("The pale bed"), "choice leaked before lesson");
    assert.ok(!html.includes(answer.prompt), "question leaked before lesson");
    assert.equal(stagePhase(emptyProgress()), "lesson");
  });

  it("finishing the lesson unlocks the question; reload restores it", () => {
    const backend = fakeBackend();
    const port = createEnvirothonProgressPort(backend);
    finishLesson(port, "current-issue:healthy-soil");
    // A fresh port over the same stored bytes is the reload.
    const reloaded = createEnvirothonProgressPort(backend);
    const html = renderStage(reloaded);
    assert.ok(html.includes(answer.prompt), html);
    assert.ok(html.includes("The crumbly bed"), html);
    assert.ok(!html.includes("Finish lesson"), "lesson repeated after reload");
  });

  it("expired station renders only the updating message, no question", () => {
    const backend = fakeBackend();
    const port = createEnvirothonProgressPort(backend);
    finishLesson(port, "current-issue:healthy-soil");
    const html = renderStage(port, {
      expiredMessage: "This adventure is being updated. Come back soon!",
    });
    assert.ok(html.includes("This adventure is being updated. Come back soon!"), html);
    assert.ok(!html.includes(answer.prompt), "question shown while expired");
    assert.ok(!html.includes("The crumbly bed"), "choice shown while expired");
    // Progress preserved: the stored lesson state survives expiry.
    const reloaded = createEnvirothonProgressPort(backend);
    assert.ok(renderStage(reloaded).includes(answer.prompt));
  });

  it("film is labelled a coming-soon script, never a delivered film", () => {
    const port = createEnvirothonProgressPort(fakeBackend());
    const html = renderStage(port);
    assert.ok(html.includes("Film coming soon"), html);
  });
});
