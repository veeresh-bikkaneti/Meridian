/**
 * Compass dial: keyboard steps, the confirm, reduced motion as a
 * still, and a text heading that does not depend on color.
 */
import { it } from "node:test";
import assert from "node:assert/strict";
import { register } from "node:module";
import { createElement } from "react";
import { renderToString } from "react-dom/server";
import { readFileSync } from "node:fs";
import { dirname, resolve as resolvePath } from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";
import { DIAL_STEP_DEG, DIAL_TARGET_AZIMUTH } from "../field-math.ts";
import { compassKey } from "./compass-logic.ts";

const REPO_ROOT = resolvePath(dirname(fileURLToPath(import.meta.url)), "..", "..", "..", "..");

const HOOKS_SOURCE = [
  "import { pathToFileURL } from 'node:url';",
  "import { resolve as resolvePath } from 'node:path';",
  "const TS_URL = " +
    JSON.stringify(pathToFileURL(resolvePath(REPO_ROOT, "node_modules/typescript/lib/typescript.js")).href) +
    ";",
  "export async function load(url, context, nextLoad) {",
  "  if (url.endsWith('.css')) {",
  "    return { format: 'module', source: 'export default {};', shortCircuit: true };",
  "  }",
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

const { CompassDial } = await import("./CompassDial.tsx");
const { act, create } = await import("react-test-renderer");

(globalThis as { IS_REACT_ACT_ENVIRONMENT?: boolean }).IS_REACT_ACT_ENVIRONMENT = true;

const css = readFileSync(resolvePath(dirname(fileURLToPath(import.meta.url)), "stage.css"), "utf8");

type KeyNode = {
  props: { onKeyDown?: (event: { key: string; preventDefault: () => void }) => void; onClick?: () => void };
  parent: KeyNode | null;
  children: Array<string | KeyNode>;
};

function nodeText(node: KeyNode): string {
  return node.children.map((child) => (typeof child === "string" ? child : "")).join("");
}

/** Walk ancestors the way a keydown bubbles, and record preventDefault. */
function bubbleKey(node: KeyNode, key: string): { defaultPrevented: boolean } {
  const event = {
    key,
    defaultPrevented: false,
    preventDefault() {
      event.defaultPrevented = true;
    },
  };
  let current: KeyNode | null = node;
  while (current) {
    current.props.onKeyDown?.(event);
    current = current.parent;
  }
  return event;
}

it("keyboard path: arrows step five degrees and wrap, Enter confirms", () => {
  assert.equal(DIAL_STEP_DEG, 5);
  const right = compassKey(0, "ArrowRight");
  assert.deepEqual(right, { azimuth: 5, confirm: false });
  const up = compassKey(0, "ArrowUp");
  assert.equal(up?.azimuth, 5);
  const left = compassKey(0, "ArrowLeft");
  assert.deepEqual(left, { azimuth: 355, confirm: false });
  const down = compassKey(10, "ArrowDown");
  assert.equal(down?.azimuth, 5);
  const confirm = compassKey(DIAL_TARGET_AZIMUTH, "Enter");
  assert.deepEqual(confirm, { azimuth: DIAL_TARGET_AZIMUTH, confirm: true });
  assert.equal(compassKey(0, "a"), null);
});

it("reduced motion renders a still dial with a text heading", () => {
  const html = renderToString(
    createElement(CompassDial, {
      target: DIAL_TARGET_AZIMUTH,
      reduced: true,
      onCorrect: () => {},
      onWrong: () => {},
    }),
  );
  assert.match(html, /class="fm-dial is-still"/);
  assert.match(
    html,
    new RegExp(`Turn the needle to (?:<!-- -->)?${DIAL_TARGET_AZIMUTH}(?:<!-- -->)? degrees`),
  );
  assert.match(html, /aria-valuetext="0 degrees"/);
  assert.match(html, /aria-live="polite"/);
  assert.match(html, /Needle at 0 degrees/);
  assert.match(html, />N</);
  assert.match(html, /min-width:44px|min-width: 44px/);
  assert.equal(html.includes("fm-dial can-move"), false);
});

it("motion allowed keeps the can-move class, and the stylesheet still honors reduced motion", () => {
  const html = renderToString(
    createElement(CompassDial, {
      target: DIAL_TARGET_AZIMUTH,
      reduced: false,
      onCorrect: () => {},
      onWrong: () => {},
    }),
  );
  assert.match(html, /class="fm-dial can-move"/);
  assert.match(css, /prefers-reduced-motion:\s*reduce/);
  assert.match(css, /\.fm-dial\.is-still \.fm-needle/);
  assert.match(css, /min-width:\s*44px/);
  assert.match(css, /min-height:\s*44px/);
});

it("Enter on a turn button steps the needle and does not confirm", async () => {
  const wrong: string[] = [];
  let renderer: ReturnType<typeof create> | undefined;
  await act(async () => {
    renderer = create(
      createElement(CompassDial, {
        target: DIAL_TARGET_AZIMUTH,
        reduced: true,
        onCorrect: () => {},
        onWrong: (value: string) => {
          wrong.push(value);
        },
      }),
    );
  });
  assert.ok(renderer);
  const buttons = renderer.root.findAllByType("button") as unknown as KeyNode[];
  const turnLeft = buttons.find((node) => nodeText(node) === "Turn left");
  const turnRight = buttons.find((node) => nodeText(node) === "Turn right");
  assert.ok(turnLeft);
  assert.ok(turnRight);
  await act(async () => {
    const event = bubbleKey(turnLeft, "Enter");
    if (!event.defaultPrevented) turnLeft.props.onClick?.();
  });
  assert.equal(renderer.root.findByProps({ role: "slider" }).props["aria-valuenow"], 355);
  assert.deepEqual(wrong, []);
  await act(async () => {
    const event = bubbleKey(turnRight, "Enter");
    if (!event.defaultPrevented) turnRight.props.onClick?.();
  });
  const slider = renderer.root.findByProps({ role: "slider" });
  assert.equal(slider.props["aria-valuenow"], 0);
  assert.deepEqual(wrong, []);
  await act(async () => {
    slider.props.onKeyDown({ key: "Enter", preventDefault() {} });
  });
  assert.deepEqual(wrong, ["0"]);
});
