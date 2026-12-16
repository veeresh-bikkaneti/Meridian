/**
 * ConfirmDialog (PT-2): the one alertdialog shell behind Cold
 * Trail's End game choice and the age prompt, rendered through
 * the esbuild + react-dom/server harness (no DOM infra in this
 * repo). Focus-in, the Tab trap and Escape live in the shell +
 * alert-dialog-keys (key behaviour pinned in
 * alert-dialog-keys.test.ts; focus/Escape in the browser specs).
 */
import { describe, it } from "node:test";
import assert from "node:assert/strict";
import { buildSync } from "esbuild";
import { mkdtempSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { createRequire } from "node:module";

const here = dirname(fileURLToPath(import.meta.url));

function loadRenderer(): { dialog: () => string; bare: () => string } {
  const out = join(mkdtempSync(join(tmpdir(), "pt2-dialog-")), "render.cjs");
  const result = buildSync({
    stdin: {
      contents: `
        import { createElement } from "react";
        import { renderToStaticMarkup } from "react-dom/server";
        import { ConfirmDialog } from "./confirm-dialog.tsx";
        export const dialog = () =>
          renderToStaticMarkup(createElement(ConfirmDialog, {
            title: "End the game?", titleId: "t-title",
            descriptionId: "t-desc", testId: "t-dialog",
            onClose: () => {},
          }, createElement("p", { id: "t-desc" }, "What about this case?"),
             createElement("button", { type: "button" }, "Keep playing")));
        export const bare = () =>
          renderToStaticMarkup(createElement(ConfirmDialog, {
            title: "Pick your age first", titleId: "a-title",
            testId: "a-dialog", onClose: () => {},
          }, createElement("button", { type: "button" }, "Not now")));
      `,
      resolveDir: here,
      loader: "tsx",
    },
    bundle: true,
    platform: "node",
    format: "cjs",
    write: false,
    outfile: out,
    logLevel: "silent",
  });
  assert.equal(result.errors.length, 0);
  writeFileSync(out, result.outputFiles[0]!.contents);
  return createRequire(import.meta.url)(out) as {
    dialog: () => string;
    bare: () => string;
  };
}

const render = loadRenderer();

describe("ConfirmDialog render", () => {
  it("is a modal alertdialog named by its heading, described by the caller's paragraph", () => {
    const html = render.dialog();
    assert.ok(html.includes('role="alertdialog"'));
    assert.ok(html.includes('aria-modal="true"'));
    assert.ok(html.includes('aria-labelledby="t-title"'));
    assert.ok(html.includes('aria-describedby="t-desc"'));
    assert.ok(html.includes('id="t-title"'));
    assert.ok(html.includes("End the game?"));
    assert.ok(html.includes('data-testid="t-dialog"'));
    assert.ok(html.includes('tabindex="-1"'), "the box itself takes focus on open");
  });

  it("renders the caller's choices inside the dialog", () => {
    const html = render.dialog();
    assert.ok(html.includes("What about this case?"));
    assert.ok(html.includes("Keep playing"));
  });

  it("omits aria-describedby when the caller has no description", () => {
    const html = render.bare();
    assert.ok(!html.includes("aria-describedby"));
    assert.ok(html.includes("Pick your age first"));
    assert.ok(html.includes("Not now"));
  });
});
