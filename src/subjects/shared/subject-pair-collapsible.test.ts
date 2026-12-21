/**
 * Option D collapsible pair (owner pick 2026-12-21: "lets do D").
 * Observable contract on the subject host: collapsed by default,
 * a >=44px toggle carrying aria-expanded/aria-controls, solve
 * auto-expands, speech wiring untouched by strip state, and the
 * scene cap that keeps choices above the fold on phones.
 */
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import test from "node:test";
import { fileURLToPath } from "node:url";

const here = dirname(fileURLToPath(import.meta.url));
const host = readFileSync(join(here, "SubjectDetectiveHost.tsx"), "utf8");
const pairCss = readFileSync(join(here, "subject-pair.css"), "utf8");
const styles = readFileSync(join(here, "../../styles.css"), "utf8");

test("collapsed by default, toggle is >=44px with aria wiring", () => {
  assert.match(host, /useState\(false\)[\s\S]{0,80}expanded|expanded[\s\S]{0,40}useState\(false\)/);
  assert.match(host, /data-testid="subject-pair-toggle"/);
  assert.match(host, /aria-expanded=\{expanded\}/);
  assert.match(host, /aria-controls="subject-pair-expanded"/);
  assert.match(host, /min-h-\[44px\]/);
  assert.match(host, /Show ⌄/);
  assert.match(host, /Hide ⌃/);
});

test("solve celebration auto-expands; speech ignores strip state", () => {
  assert.match(host, /props\.solved \|\| props\.finished\) setExpanded\(true\)/);
  // The player enqueue path never reads `expanded`.
  const enqueueLines = host.split("\n").filter((l) => l.includes("enqueue"));
  assert.ok(enqueueLines.length > 0);
  for (const line of enqueueLines) assert.ok(!line.includes("expanded"), line);
});

test("mini strip token + reduced-motion stills the expand", () => {
  assert.match(pairCss, /--subject-pair-mini-h: 36px/);
  assert.match(pairCss, /prefers-reduced-motion: reduce[\s\S]*animation: none/);
});

test("scene cap keeps the picture from pushing choices off phones", () => {
  assert.match(styles, /\.subject-case-screen \.subject-scene-cap \{\s*max-height: 140px/);
  assert.match(styles, /\.subject-scene-cap img \{[^}]*object-fit: cover/);
});

test("no halo/backdrop behind characters — transparent (owner 2026-12-21)", () => {
  assert.ok(!/halo=/.test(host), "host must never pass halo");
  assert.ok(!/data-halo|pair-halo/.test(pairCss));
});
