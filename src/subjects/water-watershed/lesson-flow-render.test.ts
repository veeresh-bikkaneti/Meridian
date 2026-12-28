/**
 * Water lesson flow rendered behavior — jump lock, double-skip,
 * reload resume, narration highlight and the quiz clue grid,
 * driven through the real component (esbuild bundle +
 * react-test-renderer, the repo's no-DOM harness). Plus the
 * progress-store safety rules rock reproduced: a corrupt or
 * unknown-version store is never overwritten, and cleared
 * progress is never revived from the memory cache.
 */
import { describe, it } from "node:test";
import assert from "node:assert/strict";
import { buildSync } from "esbuild";
import { mkdtempSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { createRequire } from "node:module";
import { WATER_WATERSHED_RECORDS } from "./items.ts";
import { WATER_LESSONS } from "./lessons.ts";
import { questionsFor } from "./course.ts";
import { createWaterProgressPort, ENVIROTHON_PROGRESS_KEY } from "./progress-store.ts";
import { emptyProgress, type TopicProgress } from "../../game/envirothon/progression.ts";

const here = dirname(fileURLToPath(import.meta.url));

type Node = {
  type: string;
  props: Record<string, unknown> & { onClick?: () => void; disabled?: boolean };
  children: Array<string | Node>;
};
interface Harness {
  render: (props: Record<string, unknown>) => { root: Node };
  act: (fn: () => void) => void;
}

function loadHarness(): Harness {
  const out = join(mkdtempSync(join(tmpdir(), "water-flow-")), "render.cjs");
  const result = buildSync({
    stdin: {
      contents: `
        import { createElement } from "react";
        import TestRenderer, { act } from "react-test-renderer";
        import { WaterLessonFlow } from "./WaterLessonFlow.tsx";
        globalThis.IS_REACT_ACT_ENVIRONMENT = true;
        export const render = (props) => {
          let renderer;
          act(() => { renderer = TestRenderer.create(createElement(WaterLessonFlow, props)); });
          return renderer;
        };
        export { act };
      `,
      resolveDir: here,
      loader: "tsx",
    },
    bundle: true,
    platform: "node",
    format: "cjs",
    jsx: "automatic",
    loader: { ".css": "empty", ".mp3": "empty", ".webp": "dataurl" },
    write: false,
    logLevel: "silent",
  });
  writeFileSync(out, result.outputFiles[0].text);
  return createRequire(import.meta.url)(out) as Harness;
}
const harness = loadHarness();

const textOf = (node: Node | string): string =>
  typeof node === "string" ? node : node.children.map(textOf).join("");
function findAll(node: Node, pred: (n: Node) => boolean, acc: Node[] = []): Node[] {
  if (pred(node)) acc.push(node);
  for (const child of node.children) if (typeof child !== "string") findAll(child, pred, acc);
  return acc;
}
const buttons = (root: Node) => findAll(root, (n) => n.type === "button");
const buttonByText = (root: Node, text: string) =>
  buttons(root).find((b) => textOf(b).includes(text));
function click(root: Node, text: string): void {
  const button = buttonByText(root, text);
  assert.ok(button, `button "${text}" rendered`);
  assert.notEqual(button.props.disabled, true, `button "${text}" enabled`);
  harness.act(() => button.props.onClick?.());
}

const fakeStorage = (initial: Record<string, string> = {}) => {
  const map = new Map(Object.entries(initial));
  return {
    read: (k: string) => map.get(k) ?? null,
    write: (k: string, v: string) => { map.set(k, v); },
    map,
  };
};
const doneProgress = (extra: Partial<TopicProgress> = {}): TopicProgress => ({
  ...emptyProgress(), lessonDone: true, practiceDone: true, ...extra,
});

describe("water lesson flow rendered behavior", () => {
  it("later lessons are locked until the previous lesson and practice are done", () => {
    const port = createWaterProgressPort(fakeStorage());
    const { root } = harness.render({ progressPort: port });
    assert.equal(buttonByText(root, "1.")?.props.disabled, false);
    assert.equal(buttonByText(root, "2.")?.props.disabled, true, "lesson 2 locked fresh");
    assert.equal(buttonByText(root, "7.")?.props.disabled, true, "lesson 7 locked fresh");
    assert.match(textOf(root), /Lessons unlock in order/);
  });

  it("double skip previews practice but never marks the lesson done", () => {
    const storage = fakeStorage();
    const port = createWaterProgressPort(storage);
    const { root } = harness.render({ progressPort: port });
    click(root, "Skip lesson");
    assert.doesNotMatch(textOf(root), /Beginner:/, "recap shows cleaned text");
    click(root, "Preview practice");
    assert.match(textOf(root), /Guided practice/);
    assert.equal(port.load("water:watersheds")?.lessonDone ?? false, false);
    assert.ok(buttonByText(root, "Read the lesson to unlock the questions"));
    assert.doesNotMatch(textOf(root), /Lesson done ✓/);
  });

  it("reload resumes the saved phase and tier mid-quiz", () => {
    const storage = fakeStorage();
    const before = createWaterProgressPort(storage);
    before.save("water:watersheds", doneProgress({ tierBest: { beginner: 0.9 } }));
    before.saveResume("water:watersheds", { phase: "quiz", tier: "explorer", updatedAt: 5 });
    const after = createWaterProgressPort(storage);
    const { root } = harness.render({ progressPort: after });
    assert.match(textOf(root), /questions/, "resumes in the quiz, not the checklist");
    assert.equal(buttonByText(root, "Explorer")?.props["aria-pressed"], true);
    assert.doesNotMatch(textOf(root), /What this lesson covers/);
  });

  it("reload mid-quiz cannot re-answer a scored question or farm the streak", () => {
    const storage = fakeStorage();
    const questions = questionsFor("water-lesson-1", "beginner");
    assert.ok(questions.length >= 3, "beginner tier has at least 3 questions");
    const play = () => harness.render({ progressPort: createWaterProgressPort(storage) });
    const port = createWaterProgressPort(storage);
    port.save("water:watersheds", doneProgress());
    port.saveResume("water:watersheds",
      { phase: "quiz", tier: "beginner", updatedAt: 1, qIndex: 0, picked: null, correctCount: 0 });
    let { root } = play();
    click(root, questions[0].answer.correct);
    click(root, "Next question");
    assert.match(textOf(root), new RegExp(questions[1].answer.prompt.slice(0, 24)));
    click(root, questions[1].answer.correct);
    assert.equal(createWaterProgressPort(storage).load("water:watersheds")?.streak, 2);
    // Reload while Q2 feedback shows: same question, already answered.
    ({ root } = play());
    assert.match(textOf(root), /Correct!/, "answered feedback restored");
    for (const choice of questions[1].answer.choices) {
      assert.equal(buttonByText(root, choice)?.props.disabled, true,
        `choice "${choice}" locked after reload`);
    }
    assert.equal(createWaterProgressPort(storage).load("water:watersheds")?.streak, 2,
      "streak not farmed by reload");
    assert.equal(buttonByText(root, "Explorer")?.props.disabled, true,
      "Explorer still locked at streak 2");
    // Advance, reload again: lands on Q3, never back on Q1.
    click(root, "Next question");
    ({ root } = play());
    assert.match(textOf(root), new RegExp(questions[2].answer.prompt.slice(0, 24)),
      "resumes at question 3");
    assert.doesNotMatch(textOf(root), /Correct!/, "Q3 not pre-answered");
    assert.equal(createWaterProgressPort(storage).load("water:watersheds")?.streak, 2);
    const resume = createWaterProgressPort(storage).loadResume("water:watersheds");
    assert.equal(resume?.qIndex, 2);
    assert.equal(resume?.picked, null);
    assert.equal(resume?.correctCount, 2);
  });

  it("diagram nodes are illustrated scenes, never emoji in circles", () => {
    const port = createWaterProgressPort(fakeStorage());
    const { root } = harness.render({ progressPort: port });
    click(root, "Start the lesson");
    const nodes = findAll(root, (n) => n.props.className === "ww-diagram-node");
    assert.ok(nodes.length >= 4, "diagram scene cards rendered");
    for (const node of nodes) {
      assert.ok(node.props["data-art"], "node carries an illustrated art kind");
      assert.doesNotMatch(textOf(node),
        /[\u{1F300}-\u{1FAFF}\u{2600}-\u{27BF}]/u, "no emoji node art");
    }
    assert.ok(findAll(root, (n) => n.type === "path").length >= nodes.length * 3,
      "scene shapes drawn per node");
  });

  it("narration speaks cleaned text and highlights the spoken sentence", () => {
    const spoken: string[] = [];
    let boundary: ((charIndex: number) => void) | null = null;
    const speechPort = {
      voices: () => [{ name: "Natural", lang: "en-US" }],
      speak: (text: string, _v: unknown, _r: number,
        onBoundary: (n: number) => void) => { spoken.push(text); boundary = onBoundary; },
      pause: () => {}, resume: () => {}, cancel: () => {},
    };
    const port = createWaterProgressPort(fakeStorage());
    const { root } = harness.render({ progressPort: port, speechPort });
    click(root, "Start the lesson");
    click(root, "Listen");
    assert.ok(spoken.length > 0);
    assert.doesNotMatch(spoken.join(" "), /Beginner:|Explorer:/);
    const secondSentenceAt = spoken[0].indexOf(". ") + 2;
    harness.act(() => boundary?.(secondSentenceAt + 3));
    const active = findAll(root, (n) => n.props.className === "ww-lesson-word-active");
    assert.equal(active.length, 1, "one sentence highlighted");
    assert.match(textOf(active[0]), /Move the outlet/);
    click(root, "Stop");
    assert.equal(findAll(root, (n) => n.props.className === "ww-lesson-word-active").length, 0);
  });

  it("quiz renders the two-outlets height grid and clue plate, answer-blind", () => {
    const storage = fakeStorage();
    const port = createWaterProgressPort(storage);
    port.save("water:watersheds",
      doneProgress({ tierBest: { beginner: 0.9, explorer: 0.9 } }));
    port.saveResume("water:watersheds", { phase: "quiz", tier: "field-ready", updatedAt: 5 });
    const { root } = harness.render({ progressPort: port });
    const text = textOf(root);
    assert.match(text, /Height grid/);
    assert.match(text, /rain starts here/);
    assert.match(text, /west outlet/);
    assert.match(text, /east outlet/);
    assert.ok(findAll(root, (n) => n.type === "table").length >= 1, "grid table rendered");
    assert.ok(findAll(root, (n) => n.type === "img" || n.type === "svg").length >= 1,
      "clue plate or scene rendered");
    assert.doesNotMatch(text, /Correct!|Good try/, "no feedback before answering");
  });

  it("lesson shows a storybook plate", () => {
    const port = createWaterProgressPort(fakeStorage());
    const { root } = harness.render({ progressPort: port });
    click(root, "Start the lesson");
    const imgs = findAll(root, (n) => n.type === "img");
    assert.ok(imgs.length >= 1, "plate image in lesson");
    assert.match(String(imgs[0].props.alt), /watershed/i);
  });
});

describe("water progress store safety", () => {
  it("saving after corrupt JSON never overwrites other stations", () => {
    const storage = fakeStorage({ [ENVIROTHON_PROGRESS_KEY]: "{corrupt soil:texture" });
    const port = createWaterProgressPort(storage);
    port.save("water:watersheds", doneProgress());
    assert.equal(storage.map.get(ENVIROTHON_PROGRESS_KEY), "{corrupt soil:texture");
    assert.equal(port.load("water:watersheds")?.lessonDone, true, "session memory still plays");
  });

  it("saving after an unknown store version preserves other stations", () => {
    const original = JSON.stringify({
      version: 2, entries: { "soil:texture": { lessonDone: true } },
    });
    const storage = fakeStorage({ [ENVIROTHON_PROGRESS_KEY]: original });
    const port = createWaterProgressPort(storage);
    port.save("water:watersheds", doneProgress());
    port.saveResume("water:watersheds", { phase: "quiz", tier: "beginner", updatedAt: 1 });
    assert.equal(storage.map.get(ENVIROTHON_PROGRESS_KEY), original);
  });

  it("memory cache does not revive progress cleared from storage", () => {
    const storage = fakeStorage();
    const port = createWaterProgressPort(storage);
    port.save("water:watersheds", doneProgress());
    assert.equal(port.load("water:watersheds")?.lessonDone, true);
    storage.map.set(ENVIROTHON_PROGRESS_KEY, JSON.stringify({ version: 1, entries: {} }));
    assert.equal(port.load("water:watersheds"), null, "cleared stays cleared");
    assert.equal(port.loadResume("water:watersheds"), null);
  });

  it("resume round-trips alongside progress and other stations", () => {
    const storage = fakeStorage({
      [ENVIROTHON_PROGRESS_KEY]: JSON.stringify({
        version: 1, entries: { "soil:texture": { lessonDone: true } },
      }),
    });
    const port = createWaterProgressPort(storage);
    port.saveResume("water:watersheds", { phase: "quiz", tier: "explorer", updatedAt: 9 });
    port.save("water:watersheds", doneProgress());
    const fresh = createWaterProgressPort(storage);
    assert.deepEqual(fresh.loadResume("water:watersheds"),
      { phase: "quiz", tier: "explorer", updatedAt: 9 });
    assert.equal(fresh.load("water:watersheds")?.practiceDone, true);
    const stored = JSON.parse(storage.map.get(ENVIROTHON_PROGRESS_KEY) as string);
    assert.ok(stored.entries["soil:texture"], "other station preserved");
  });
});

describe("water player text is clean", () => {
  it("guided practice is a real worked example plus a distinct try, no author notes", () => {
    for (const lesson of WATER_LESSONS) {
      const { workedExample, tryWithHints } = lesson.guidedPractice;
      assert.notEqual(workedExample, tryWithHints, lesson.id);
      assert.ok(!tryWithHints.includes(workedExample.replace(/^Worked example: /, "")), lesson.id);
      assert.doesNotMatch(`${workedExample} ${tryWithHints} ${lesson.practice}`, /Revisitable/);
      assert.match(tryWithHints, /Hint:/, lesson.id);
    }
  });

  it("feedback derivations carry no author notes or source labels", () => {
    for (const record of WATER_WATERSHED_RECORDS) {
      assert.doesNotMatch(record.answer.derivation,
        /Distinct from existing|\b(USGS|EPA|USFWS|NRCS|DWEE)\b/, record.id);
    }
  });
});
