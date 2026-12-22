import { describe, it } from "node:test";
import assert from "node:assert/strict";
import { readFileSync, readdirSync } from "node:fs";
import { join } from "node:path";
import { here, read } from "./pair-guards-css.test.ts";
import { pairImportScan } from "./pair-guards-imports.test.ts";
import { assertFiniteCss } from "./pair-guards-motion.test.ts";

describe("pair guards dark payload", () => {
  const css = read("../../game/loop/detective/detective.css");
  it("dark payload: whole-src import scan, lazy-only, no network surface", () => {
    const flags = read("../flags/pick-flag-screen.tsx");
    assert.ok(flags.includes('setPairOn(isEnabled("detectivePair"))'), "pick-flag reads flag before mounting PairHost");
    assert.equal(flags.match(/\{pairOn \?/g)?.length, 2, "both pick-flag PairHost mounts gated");
    const subject = read("../../subjects/shared/SubjectCase.tsx");
    assert.ok(subject.includes('setPairOn(isEnabled("detectivePair"))'), "SubjectCase reads flag before mounting host");
    assert.ok(subject.includes("{pairOn ? ("), "subject host mount gated");
    // Whole-src AST scan (edge P1.2 + addendum 7853517285): EVERY
    // non-test module is parsed — no text prefilter, so a
    // concat-split specifier in a file with no literal "pair"
    // cannot hide. Pair imports must be the three allowlisted
    // lazy dynamic imports; unresolvable specifiers fail closed
    // except provably-non-pair fixed-dir + .json glob shapes.
    // Non-TS surfaces (css/html) are text-scanned for film assets
    // and pair @import/url pulls, and every stylesheet's pair
    // selectors are finite-motion checked (addendum item 2).
    const srcRoot = join(here, "../..");
    // CSS/HTML scan is case-insensitive and escape-aware
    // (TD-04.6 item e): @IMPORT, URL(, and \70 air-style escapes
    // decode before matching, and <script src=...pair> is caught.
    const decodeEscapes = (src: string): string => src
      .replace(/\\([0-9a-fA-F]{1,6})\s?/g, (_, h: string) => String.fromCodePoint(parseInt(h, 16)))
      .replace(/\\(.)/g, "$1");
    const scanTextSurface = (rel: string, raw: string): void => {
      const src = decodeEscapes(raw);
      assert.ok(!/pair-film\.(mp4|vtt)/i.test(src), `${rel}: pair film asset on non-TS surface`);
      assert.ok(!/@import[^;]*pair|url\s*\([^)]*pair/i.test(src), `${rel}: pair @import/url pull`);
      assert.ok(!/<script[^>]+src\s*=[^>]*pair/i.test(src), `${rel}: pair script src pull`);
    };
    // Sabotage fixtures (nit): uppercase/escaped shapes must
    // bite on CSS/HTML surfaces, legal neighbours stay green.
    for (const evil of [
      '@IMPORT "pair-host.css";',
      '@import "\\70 air-host.css";',
      '.x { background: URL(pair-film.mp4); }',
      '.x { background: url(\\70 air-film.mp4); }',
      '<SCRIPT SRC="pair-host.js"></SCRIPT>',
      '<script src="\\70 air-host.js"></script>',
      'pair-film.MP4',
    ]) {
      assert.throws(() => scanTextSurface("evil.css", evil), evil);
    }
    scanTextSurface("ok.css", '@import "other.css"; .x { background: url(other.png); }');
    scanTextSurface("ok.html", '<script src="app.js"></script>');
    let lazySeen = 0;
    for (const rel of readdirSync(srcRoot, { recursive: true }) as string[]) {
      if (/\.(css|html|htm)$/.test(rel)) {
        scanTextSurface(rel, readFileSync(join(srcRoot, rel), "utf8"));
        continue;
      }
      if (!/\.(ts|tsx|js|jsx|mjs|cjs|mts|cts)$/.test(rel) || /\.test\.(ts|tsx|js|jsx)$/.test(rel)) continue;
      const src = readFileSync(join(srcRoot, rel), "utf8");
      const scan = pairImportScan(rel, src);
      assert.deepEqual(scan.violations, [], scan.violations.join("; "));
      lazySeen += scan.lazy;
    }
    assert.equal(lazySeen, 3, "exactly the three allowlisted lazy pair imports");
    // public/ HTML is a shipped surface too (offline.html).
    const publicRoot = join(here, "../../../public");
    for (const rel of readdirSync(publicRoot, { recursive: true }) as string[]) {
      if (/\.(html|htm|css)$/.test(rel)) {
        scanTextSurface(`public/${rel}`, readFileSync(join(publicRoot, rel), "utf8"));
      }
    }
    // Finite-motion scope (addendum item 2): detective.css is
    // checked whole above; every other stylesheet is checked for
    // pair selectors, so pair animation cannot hide in another
    // sheet. Tailwind animate-*/arbitrary animation utilities are
    // banned in pair components and their mount files (infinite
    // utilities animate-spin/pulse/bounce/ping included).
    let cssSeen = 0;
    for (const rel of readdirSync(srcRoot, { recursive: true }) as string[]) {
      if (!/\.css$/.test(rel)) continue;
      cssSeen += 1;
      assertFiniteCss(readFileSync(join(srcRoot, rel), "utf8"), true);
    }
    assert.ok(cssSeen >= 24, `all stylesheets scanned (${cssSeen})`);
    assert.throws(() => assertFiniteCss(".pair-host { animation: a 1s infinite; }", true),
      "pair rule in another sheet bites");
    assert.equal(assertFiniteCss(".other { animation: a 1s infinite; }", true), 0,
      "non-pair rules in other sheets are not this guard's scope");
    // Any animate-* utility (custom names included), arbitrary
    // animation properties, and split-string fragments that could
    // compose one at runtime (TD-04.6 item h).
    const tailwindAnimate = /\banimate-[\w[]|\[animation[-\w]*:|animate-["'`+}]|["'`]animate-["'`]/;
    for (const f of ["./pair-host.tsx", "./DetectivePair.tsx",
      "../../subjects/shared/SubjectDetectiveHost.tsx",
      "../play-loaded.tsx", "../flags/pick-flag-screen.tsx",
      "../../subjects/shared/SubjectCase.tsx"]) {
      assert.ok(!tailwindAnimate.test(read(f)), `${f}: no Tailwind animate-* on pair surface`);
    }
    assert.ok(tailwindAnimate.test('className="pair-host animate-spin"'), "animate-spin sabotage shape bites");
    assert.ok(tailwindAnimate.test('className="pair-host animate-wiggle"'), "custom animate-* bites");
    assert.ok(tailwindAnimate.test('className="[animation-iteration-count:infinite]"'), "arbitrary iteration-count bites");
    assert.ok(tailwindAnimate.test('className={"animate-" + kind}'), "split-string animate-* bites");
    // WAAPI / inline-style motion scope: pair components declare no
    // element.animate() and no inline animation/transition style;
    // all pair motion lives in the guarded stylesheet.
    for (const f of ["./pair-host.tsx", "./DetectivePair.tsx", "../../subjects/shared/SubjectDetectiveHost.tsx"]) {
      const src = read(f);
      assert.ok(!/\.animate\s*\(/.test(src), `${f}: no WAAPI animate()`);
      assert.ok(!/\b(animation|transition)\s*:/.test(src), `${f}: no inline animation/transition style`);
      assert.ok(!/\b(animationDuration|animationIterationCount|animationDelay|transitionDuration|transitionDelay)\s*:/.test(src),
        `${f}: no inline camelCase animation/transition timing`);
    }
    for (const [name, src] of [["play-loaded", read("../play-loaded.tsx")], ["pick-flag", flags]] as const) {
      assert.match(src, /lazy\(\(\) =>\s*import\("@\/components\/ui\/pair-host"\)/, `${name}: pair-host behind lazy()`);
    }
    assert.match(subject, /lazy\(\(\) => import\("\.\/SubjectDetectiveHost"\)\)/, "subject host behind lazy()");
    // Network surface: pair stylesheet pulls nothing, mount files
    // never fetch/preload pair assets, film itself preload=none.
    assert.ok(!/@import|url\s*\(/i.test(decodeEscapes(css)), "detective.css: no @import/url() network pull");
    for (const evil of ['@IMPORT "x.css";', "@\\69 mport \"x.css\";", ".x{background:URL(x.png)}", ".x{background:u\\72 l(x.png)}"]) {
      assert.ok(/@import|url\s*\(/i.test(decodeEscapes(evil)), `shipped-css scan bites: ${evil}`);
    }
    for (const [name, src] of [["play-loaded", read("../play-loaded.tsx")], ["pick-flag", flags], ["subject", subject]] as const) {
      assert.ok(!/(fetch\s*\(|new Image|rel=["'](preload|prefetch))[^;]*pair/.test(src),
        `${name}: no fetch/preload of pair assets flag-off`);
    }
  });
});
