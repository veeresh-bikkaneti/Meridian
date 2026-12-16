/**
 * PT-4: the grown-ups "Who plays most?" panel is a real dialog —
 * Escape closes it, Tab stays inside, focus starts on the panel
 * and returns to the opener. Behaviour test: the real AgePicker
 * is mounted with react-test-renderer (the grandpa pattern) over
 * fake DOM nodes, and real key events are driven through the
 * document listener the picker registers. Geometry (centred over the page) is the browser
 * pass; the CSS seat is pinned by the last test.
 */
import { describe, it } from "node:test";
import assert from "node:assert/strict";
import { buildSync } from "esbuild";
import { mkdtempSync, readFileSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { createRequire } from "node:module";

const here = dirname(fileURLToPath(import.meta.url));
const req = createRequire(import.meta.url);

/* Fake DOM: just enough for focus mechanics. */
class FakeEl {
  name: string;
  focusables: FakeEl[] = [];
  constructor(name: string) {
    this.name = name;
  }
  focus() {
    (globalThis as { document: { activeElement: unknown } }).document.activeElement = this;
  }
  getClientRects() {
    return [{ width: 1 }];
  }
  querySelectorAll() {
    return this.focusables;
  }
  contains(el: unknown) {
    return el === this || this.focusables.includes(el as FakeEl);
  }
}

type Mounted = {
  root: {
    findByProps: (p: Record<string, unknown>) => {
      props: Record<string, unknown>;
      children: unknown[];
    };
    findAllByType: (t: string) => { props: Record<string, unknown> }[];
  };
  unmount: () => void;
};

function loadPicker() {
  const out = join(mkdtempSync(join(tmpdir(), "pt4-age-")), "bundle.cjs");
  const result = buildSync({
    stdin: {
      contents: `
        import { createElement, act } from "react";
        import TestRenderer from "react-test-renderer";
        import { AgePicker } from "./AgePicker.tsx";
        export { createElement, act, TestRenderer, AgePicker };
      `,
      resolveDir: here,
      loader: "tsx",
    },
    bundle: true,
    platform: "node",
    format: "cjs",
    write: false,
    outfile: out,
    alias: { "@": join(here, "..", "..") },
    loader: { ".css": "empty" },
    logLevel: "silent",
  });
  assert.equal(result.errors.length, 0);
  writeFileSync(out, result.outputFiles[0]!.contents);
  return req(out) as {
    createElement: (t: unknown, p: Record<string, unknown>) => unknown;
    act: (fn: () => void) => void;
    TestRenderer: {
      create: (
        el: unknown,
        opts: { createNodeMock: (e: { type: string; props: Record<string, unknown> }) => unknown },
      ) => Mounted;
    };
    AgePicker: unknown;
  };
}

const mod = loadPicker();

function mountPicker() {
  const opener = new FakeEl("opener");
  const nodes = new Map<string, FakeEl>();
  const g = globalThis as Record<string, unknown>;
  g.HTMLElement = FakeEl;
  const docListeners = new Map<string, ((e: Record<string, unknown>) => void)[]>();
  g.document = {
    activeElement: opener,
    contains: () => true,
    addEventListener: (type: string, fn: (e: Record<string, unknown>) => void) => {
      docListeners.set(type, [...(docListeners.get(type) ?? []), fn]);
    },
    removeEventListener: (type: string, fn: (e: Record<string, unknown>) => void) => {
      docListeners.set(type, (docListeners.get(type) ?? []).filter((f) => f !== fn));
    },
  };
  g.IS_REACT_ACT_ENVIRONMENT = true;
  let cancelled = 0;
  let renderer!: Mounted;
  mod.act(() => {
    renderer = mod.TestRenderer.create(
      mod.createElement(mod.AgePicker, {
        profile: { status: "unset", band: null },
        selected: null,
        onSelect: () => {},
        onSave: () => {},
        onCancel: () => {
          cancelled += 1;
        },
        onClear: () => {},
      }),
      {
        createNodeMock: (e) => {
          const key =
            (e.props["data-testid"] as string) ??
            `${e.type}:${(e.props["aria-label"] as string) ?? (typeof e.props.children === "string" ? e.props.children : nodes.size)}`;
          if (!nodes.has(key)) nodes.set(key, new FakeEl(key));
          return nodes.get(key);
        },
      },
    );
  });
  const panel = nodes.get("age-picker")!;
  // Only ref'd nodes get mocks; the panel's controls are faked
  // directly, in DOM order (close, save, Not now).
  const close = new FakeEl("age-picker-close");
  const save = new FakeEl("agep-save");
  const notNow = new FakeEl("not-now");
  panel.focusables = [close, save, notNow];
  const doc = g.document as { activeElement: unknown };
  // Keys are wired at the document, so they still land after a
  // backdrop click drops focus to the page body, outside the
  // panel. press and pressDocument are the same real path.
  const pressDocument = (key: string, shiftKey = false) => {
    for (const fn of docListeners.get("keydown") ?? []) {
      fn({ key, shiftKey, preventDefault: () => {}, stopPropagation: () => {} });
    }
  };
  return {
    renderer,
    opener,
    panel,
    close,
    notNow,
    doc,
    press: pressDocument,
    pressDocument,
    cancelled: () => cancelled,
  };
}

describe("PT-4 age picker dialog behaviour", () => {
  it("renders a modal dialog named by its heading, with a visible close control", () => {
    const { renderer } = mountPicker();
    const panel = renderer.root.findByProps({ "data-testid": "age-picker" });
    assert.equal(panel.props.role, "dialog");
    assert.equal(panel.props["aria-modal"], "true");
    assert.equal(panel.props["aria-labelledby"], "agep-picker-title");
    const close = renderer.root.findByProps({ "data-testid": "age-picker-close" });
    assert.equal(close.props["aria-label"], "Close and go back");
    const heading = renderer.root.findByProps({ id: "agep-picker-title" });
    assert.deepEqual(heading.children, ["Who plays most?"]);
  });

  it("focus starts on the panel; Tab and Shift+Tab cycle inside, never out", () => {
    const { panel, close, notNow, doc, press } = mountPicker();
    assert.equal(doc.activeElement, panel, "panel takes focus on open");
    press("Tab");
    assert.equal(doc.activeElement, close, "Tab from panel lands on first control");
    doc.activeElement = panel;
    press("Tab", true);
    assert.equal(doc.activeElement, notNow, "Shift+Tab from panel lands on last control");
    press("Tab");
    assert.equal(doc.activeElement, close, "Tab on last wraps to first");
    press("Tab", true);
    assert.equal(doc.activeElement, notNow, "Shift+Tab on first wraps to last");
  });

  it("Escape closes, and focus returns to the opener on unmount", () => {
    const { renderer, opener, doc, press, cancelled } = mountPicker();
    press("Escape");
    assert.equal(cancelled(), 1, "Escape calls onCancel");
    mod.act(() => renderer.unmount());
    assert.equal(doc.activeElement, opener, "focus returns to the opener");
  });

  it("Escape still closes after a backdrop click drops focus outside the panel", () => {
    const { doc, pressDocument, cancelled } = mountPicker();
    doc.activeElement = new FakeEl("body");
    pressDocument("Escape");
    assert.equal(cancelled(), 1, "document Escape calls onCancel");
  });

  it("Tab from outside the panel is pulled back inside, wrapping at both ends", () => {
    const { close, notNow, doc, pressDocument } = mountPicker();
    doc.activeElement = new FakeEl("body");
    pressDocument("Tab");
    assert.equal(doc.activeElement, close, "Tab from outside lands on first control");
    doc.activeElement = notNow;
    pressDocument("Tab");
    assert.equal(doc.activeElement, close, "Tab on last control wraps to first");
    doc.activeElement = new FakeEl("body");
    pressDocument("Tab", true);
    assert.equal(doc.activeElement, notNow, "Shift+Tab from outside lands on last control");
  });

  it("CSS centres the panel over the page and keeps the close target ≥44px", () => {
    const css = readFileSync(join(here, "age-profile.css"), "utf8");
    assert.match(css, /\.agep-dialog-backdrop \{[^}]*position: fixed;[^}]*align-items: center;[^}]*justify-content: center;/s);
    assert.match(css, /\.agep-screen\.agep-dialog-panel \{[^}]*max-height: calc\(100dvh - 32px\);/s);
    assert.match(css, /\.agep-dialog-close \{[^}]*min-width: 44px;[^}]*min-height: 44px;/s);
  });
});
