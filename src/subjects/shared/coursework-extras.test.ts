/**
 * Render test (rock review, #936): the certificate and the
 * Read-more card render what a player sees — certificate lines
 * with the on-device name field, official citation link, and
 * the video as an external link (never an iframe embed, so the
 * CSP needs no youtube-nocookie widening).
 */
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
  "  if (/\\.(mp4|webp|png|jpg)$/.test(url)) return { format: 'module', source: 'export default ' + JSON.stringify(url) + ';', shortCircuit: true };",
  "  return nextLoad(url, context);",
  "}",
].join("\n");

register("data:text/javascript," + encodeURIComponent(HOOKS_SOURCE));

const { Certificate, ReadMoreCard } = await import("./CourseworkExtras.tsx");

describe("coursework extras render", () => {
  it("certificate shows lines, on-device name field and save button", () => {
    const html = renderToString(
      createElement(Certificate, { stationLabel: "Wildlife", nextLabel: "Next station" }),
    );
    assert.ok(html.includes('data-testid="coursework-certificate"'));
    assert.ok(html.includes("Certificate of completion"));
    assert.ok(html.includes("A Meridian explorer"));
    assert.ok(html.includes("finished the Wildlife station"));
    assert.ok(html.includes('data-testid="certificate-name"'));
    assert.ok(html.includes("stays on this device"));
    assert.ok(html.includes('data-testid="certificate-save"'));
    assert.ok(!html.includes('data-testid="expert-certificate-celebration"'));
  });

  it("envirothon certificate renders expert celebration art", () => {
    const html = renderToString(
      createElement(Certificate, { stationLabel: "Wildlife", nextLabel: "Next station", expertCelebration: true }),
    );
    assert.ok(html.includes('data-testid="expert-certificate-celebration"'));
    assert.ok(html.includes("five Envirothon domain experts"));
  });

  it("read-more card links citation and video externally, no iframe", () => {
    const html = renderToString(
      createElement(ReadMoreCard, {
        readMore: {
          label: "USGS watershed basics",
          url: "https://www.usgs.gov/example",
          video: { title: "Watersheds", source: "USGS", youtubeId: "GGOlI4c7ZJ0", educatorVerify: true },
        },
      }),
    );
    assert.ok(html.includes('data-testid="coursework-read-more"'));
    assert.ok(html.includes('href="https://www.usgs.gov/example"'));
    assert.ok(html.includes('data-testid="coursework-video-link"'));
    assert.ok(html.includes('href="https://www.youtube.com/watch?v=GGOlI4c7ZJ0"'));
    assert.ok(!html.includes("<iframe"), "video must not embed");
    assert.ok(!html.includes("youtube-nocookie"), "no CSP widening host");
  });
});
