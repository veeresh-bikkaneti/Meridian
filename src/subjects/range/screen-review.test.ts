/**
 * Render the Range lesson screen. These checks fail if the
 * screen guards or the harder questions are taken back out.
 */
import assert from "node:assert/strict";
import { register } from "node:module";
import { afterEach, it } from "node:test";
import { createElement } from "react";
import TestRenderer, { act } from "react-test-renderer";
import { dirname, resolve as resolvePath } from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";
import type { TopicProgress } from "../../game/envirothon/progression.ts";
import type { LadderTier } from "../kit/lesson-schema.ts";
import { RANGE_RECORDS, RANGE_TOPIC_IDS } from "./items.ts";
import { RANGE_FLOWS } from "./flows.ts";
import { memoryProgressPort, type SessionPorts } from "./session.ts";

(globalThis as Record<string, unknown>).IS_REACT_ACT_ENVIRONMENT = true;

const REPO_ROOT = resolvePath(dirname(fileURLToPath(import.meta.url)), "..", "..", "..");
const TS_URL = pathToFileURL(resolvePath(REPO_ROOT, "node_modules/typescript/lib/typescript.js")).href;
const HOOKS = [
  "import { readFileSync, statSync } from 'node:fs';",
  "import { fileURLToPath, pathToFileURL } from 'node:url';",
  "import { dirname, resolve as resolvePath } from 'node:path';",
  "const ROOT = " + JSON.stringify(REPO_ROOT) + ";",
  "const TS_URL = " + JSON.stringify(TS_URL) + ";",
  "function isFile(p) { try { return statSync(p).isFile(); } catch (e) { return false; } }",
  "function tryBase(base) {",
  "  for (const cand of [base, base + '.ts', base + '.tsx', base + '/index.ts', base + '/index.tsx']) {",
  "    if (isFile(cand)) return { url: pathToFileURL(cand).href, shortCircuit: true };",
  "  }",
  "  return null;",
  "}",
  "export async function resolve(specifier, context, nextResolve) {",
  "  if ((specifier.startsWith('./') || specifier.startsWith('../')) && context.parentURL && context.parentURL.startsWith('file://')) {",
  "    const hit = tryBase(resolvePath(dirname(fileURLToPath(context.parentURL)), specifier));",
  "    if (hit) return hit;",
  "  }",
  "  return nextResolve(specifier, context);",
  "}",
  "export async function load(url, context, nextLoad) {",
  "  if (url.endsWith('.css')) return { format: 'module', source: 'export default {};', shortCircuit: true };",
  "  if (url.endsWith('.tsx')) {",
  "    const ts = await import(TS_URL);",
  "    let code = readFileSync(new URL(url), 'utf8');",
  "    code = code.replace(/import\\.meta\\.glob<string>\\([\\s\\S]*?\\);/, 'new Proxy({}, { get: () => () => Promise.resolve(\"/range-plate.svg\") });');",
  "    const out = ts.transpileModule(code, { compilerOptions: { jsx: ts.JsxEmit.ReactJSX, module: ts.ModuleKind.ESNext, target: ts.ScriptTarget.ES2022 } });",
  "    return { format: 'module', source: out.outputText, shortCircuit: true };",
  "  }",
  "  return nextLoad(url, context);",
  "}",
].join("\n");
register("data:text/javascript," + encodeURIComponent(HOOKS));

const { RangeLessonScreen } = (await import("./lesson-screen.tsx")) as typeof import("./lesson-screen.tsx");

const STOP = new Set("that with because this they from your only into over under more less same each both when what which should their there about after before have been will does not and for are you can its has was were than then also still every where while whose them those these such must need needs would could other another already without along being".split(" "));

type ChangeListener = () => void;
const listeners = new Set<ChangeListener>();
let matches = false;
const videos: { playbackRate: number }[] = [];
const live = new Set<TestRenderer.ReactTestRenderer>();

function installWindow(): void {
  (globalThis as { window?: unknown }).window = {
    matchMedia: () => ({
      get matches() { return matches; },
      addEventListener: (type: string, cb: ChangeListener) => { if (type === "change") listeners.add(cb); },
      removeEventListener: (type: string, cb: ChangeListener) => { listeners.delete(cb); },
    }),
    setInterval: () => 0,
    clearInterval: () => {},
    performance: { now: () => 0 },
  };
}

function textOf(node: TestRenderer.ReactTestInstance): string {
  return node.children.map((child) => (typeof child === "string" || typeof child === "number" ? String(child) : "")).join("");
}

function clickText(renderer: TestRenderer.ReactTestRenderer, label: string): void {
  const button = renderer.root.findAll((node) => node.type === "button" && textOf(node).includes(label))[0];
  assert.ok(button, label);
  act(() => { button.props.onClick({ detail: 1 }); });
}

function mount(ports?: SessionPorts): TestRenderer.ReactTestRenderer {
  installWindow();
  let renderer!: TestRenderer.ReactTestRenderer;
  act(() => {
    renderer = TestRenderer.create(createElement(RangeLessonScreen, { ports, filmMedia: { load: async (path: string) => path } }), {
      createNodeMock(element) {
        if (element.type === "video") {
          const node = { playbackRate: 1 };
          videos.push(node);
          return node;
        }
        return null;
      },
    });
  });
  live.add(renderer);
  return renderer;
}

function row(doneThrough: LadderTier | "none"): TopicProgress {
  const order: LadderTier[] = ["beginner", "explorer", "field-ready", "master"];
  const tierBest: TopicProgress["tierBest"] = {};
  for (const tier of order) {
    if (tier === doneThrough) break;
    tierBest[tier] = 1;
  }
  if (doneThrough === "none") {
    tierBest.beginner = 1;
    tierBest.explorer = 1;
    tierBest["field-ready"] = 1;
    tierBest.master = 1;
  }
  return { lessonDone: true, practiceDone: true, tierBest, streak: 0, streakTier: null, earnedUnlocks: [], revisitStep: 1, revisitDueAt: null };
}

function portsFor(topicIndex: number, tier: LadderTier): SessionPorts {
  const port = memoryProgressPort();
  RANGE_TOPIC_IDS.forEach((id, index) => {
    if (index < topicIndex) port.save(id, row("none"));
    if (index === topicIndex) port.save(id, row(tier));
  });
  return { progress: port };
}

function topicLabel(index: number): string {
  return `${index + 1}. ${RANGE_TOPIC_IDS[index]!.replace("range:", "").replaceAll("-", " ")}`;
}

function toLesson(renderer: TestRenderer.ReactTestRenderer, topicIndex = 0): void {
  clickText(renderer, topicLabel(topicIndex));
  clickText(renderer, "Film");
  clickText(renderer, "Skip");
  clickText(renderer, "Continue");
}

function toQuiz(renderer: TestRenderer.ReactTestRenderer, topicIndex = 0): void {
  toLesson(renderer, topicIndex);
  clickText(renderer, "Guided practice");
  clickText(renderer, "Start beginner questions");
}

function words(value: string): string[] {
  return [...new Set(value.toLowerCase().replace(/[^a-z0-9\s]/g, " ").split(/\s+/).filter((word) => word.length >= 4 && !STOP.has(word)))];
}

function statesAnswer(prompt: string, correct: string, choices: readonly string[]): boolean {
  if (prompt.toLowerCase().includes(correct.toLowerCase())) return true;
  const others = new Set(choices.filter((choice) => choice !== correct).flatMap(words));
  const unique = words(correct).filter((word) => !others.has(word));
  return unique.length > 0 && unique.every((word) => prompt.toLowerCase().includes(word));
}

afterEach(() => {
  for (const renderer of live) act(() => { renderer.unmount(); });
  live.clear();
  listeners.clear();
  videos.length = 0;
  matches = false;
  delete (globalThis as { window?: unknown }).window;
});

it("a double click does not answer the question that lands under the pointer", () => {
  const renderer = mount();
  toQuiz(renderer);
  const first = RANGE_RECORDS.find((record) => record.id === "range:rangeland-basics:01")!;
  const button = renderer.root.findAll((node) => node.type === "button" && node.props.className?.includes("range-choice") && textOf(node) === first.answer.correct)[0];
  assert.ok(button);
  act(() => { button.props.onClick({ detail: 1 }); });
  const second = "Which land is a grassland?";
  assert.equal(renderer.root.findAll((node) => node.type === "p" && textOf(node) === second).length, 1);
  const again = renderer.root.findAll((node) => node.type === "button" && node.props.className?.includes("range-choice"))[0];
  act(() => { again!.props.onClick({ detail: 2 }); });
  assert.equal(renderer.root.findAll((node) => node.type === "p" && textOf(node) === second).length, 1);
  assert.equal(renderer.root.findAll((node) => node.type === "button" && textOf(node) === "Continue").length, 0);
});

it("an arrow on the lesson slider does not also move the reading", () => {
  const renderer = mount();
  toLesson(renderer);
  const active = () => renderer.root.findAll((node) => String(node.props.className ?? "").includes("range-word-active"));
  const root = renderer.root.find((node) => String(node.props.className ?? "").includes("range-app"));
  assert.equal(active().length, 0);
  act(() => { root.props.onKeyDown({ key: "ArrowRight", target: { tagName: "INPUT" } }); });
  assert.equal(active().length, 0);
  act(() => { root.props.onKeyDown({ key: "ArrowRight", target: { tagName: "DIV" } }); });
  assert.equal(active().length, 1);
});

it("a system reduced-motion change stops a playing flow", () => {
  const renderer = mount();
  toLesson(renderer);
  clickText(renderer, "Play");
  assert.equal(renderer.root.findAll((node) => node.type === "button" && textOf(node) === "Pause").length, 1);
  act(() => {
    matches = true;
    for (const listener of listeners) listener();
  });
  const root = renderer.root.find((node) => String(node.props.className ?? "").includes("range-app"));
  assert.equal(String(root.props.className).includes("range-reduced"), true);
  assert.equal(renderer.root.findAll((node) => node.type === "button" && textOf(node) === "Pause").length, 0);
});

it("the flow scene labels one stage and the arrows loop back", () => {
  const renderer = mount();
  toLesson(renderer);
  const labels = () => renderer.root.findAllByType("text");
  const arrows = () => renderer.root.findAll((node) => node.type === "path" && String(node.props.markerEnd ?? "").includes("range-cycle-arrow"));
  assert.equal(labels().length, 1);
  assert.equal(textOf(labels()[0]!), RANGE_FLOWS[0]!.nodes[0]!.label);
  assert.equal(arrows().length, RANGE_FLOWS[0]!.steps.length);
  clickText(renderer, "Next");
  assert.equal(labels().length, 1);
  assert.equal(textOf(labels()[0]!), RANGE_FLOWS[0]!.nodes[1]!.label);
  const shown = renderer.root.findAll((node) => node.props.role === "status").map(textOf).join(" ");
  assert.equal(shown.includes(RANGE_FLOWS[0]!.steps[0]!.caption), false);
  assert.equal(shown.includes(RANGE_FLOWS[0]!.steps[1]!.caption), true);
  assert.equal(shown.includes(RANGE_FLOWS[0]!.steps[4]!.caption), false);
  const still = mount();
  toLesson(still);
  act(() => {
    matches = true;
    for (const listener of listeners) listener();
  });
  assert.equal(still.root.findAll((node) => String(node.props.className ?? "").includes("range-cycle-live")).length, 0);
});

it("the film hook renders a video, a caption track, and the chosen speed", async () => {
  const renderer = mount();
  clickText(renderer, topicLabel(0));
  clickText(renderer, "Film");
  const video = () => renderer.root.findByType("video");
  assert.equal(video().props.src, undefined);
  assert.equal(renderer.root.findAllByType("track").length, 1);
  assert.equal(renderer.root.findAll((node) => String(node.props.className ?? "").includes("range-vtt")).length, 0);
  clickText(renderer, "Play film");
  await act(async () => { await Promise.resolve(); });
  assert.equal(video().props.src, "/media/range/rangeland-basics.mp4");
  const rates = renderer.root.findAll((node) => node.type === "button" && textOf(node) === "1.25×");
  act(() => { rates.at(-1)!.props.onClick({ detail: 1 }); });
  assert.equal(videos.at(-1)?.playbackRate, 1.25);
});

it("the quiz shows the plate that belongs to the plant, not a repeated caption", async () => {
  const renderer = mount(portsFor(1, "beginner"));
  toQuiz(renderer, 1);
  await act(async () => { await Promise.resolve(); });
  const alt = () => String(renderer.root.findByType("img").props.alt);
  assert.equal(alt().includes("long narrow leaf"), true);
  assert.equal(alt().includes("forb"), false);
  const first = RANGE_RECORDS.find((record) => record.id === "range:plant-identification:01")!;
  const button = renderer.root.findAll((node) => node.type === "button" && textOf(node) === first.answer.correct)[0];
  act(() => { button!.props.onClick({ detail: 1 }); });
  await act(async () => { await Promise.resolve(); });
  assert.equal(alt().includes("broad leaf"), true);
  assert.notEqual(alt(), "Pip stands in warm afternoon light among tall prairie grass.");
});

it("field-ready and master questions on screen stay in one category and do not copy an easier prompt", () => {
  const hardTiers: LadderTier[] = ["field-ready", "master"];
  RANGE_TOPIC_IDS.forEach((topicId, index) => {
    for (const tier of hardTiers) {
      const renderer = mount(portsFor(index, tier));
      toQuiz(renderer, index);
      const records = RANGE_RECORDS.filter((record) => record.topicId === topicId && record.tier === tier);
      const lowers = RANGE_RECORDS.filter((record) => record.topicId === topicId && record.tier !== "field-ready" && record.tier !== "master");
      for (const record of records) {
        const prompt = renderer.root.findAll((node) => node.type === "p" && textOf(node) === record.answer.prompt);
        assert.equal(prompt.length, 1, record.id);
        const choices = renderer.root.findAll((node) => node.type === "button" && node.props.className?.includes("range-choice")).map(textOf);
        assert.deepEqual(choices, [...record.answer.choices], record.id);
        const visible = [record.answer.prompt, ...choices].join(" ");
        assert.equal(/what should/i.test(record.answer.prompt), true, record.id);
        assert.equal(/^(which (place|land|plant|label))\b/i.test(record.answer.prompt), false, record.id);
        assert.equal(statesAnswer(record.answer.prompt, record.answer.correct, record.answer.choices), false, record.id);
        for (const choice of choices) assert.equal(/\b(always|never|forever)\b/i.test(choice), false, `${record.id}: ${choice}`);
        assert.equal(visible.includes("boots that walked"), false, record.id);
        for (const lower of lowers) {
          assert.notEqual(record.answer.prompt, lower.answer.prompt, record.id);
          assert.notEqual(record.answer.correct, lower.answer.correct, record.id);
        }
        const next = renderer.root.findAll((node) => node.type === "button" && textOf(node) === record.answer.correct)[0];
        act(() => { next!.props.onClick({ detail: 1 }); });
      }
      act(() => { renderer.unmount(); });
      live.delete(renderer);
    }
  });
});
