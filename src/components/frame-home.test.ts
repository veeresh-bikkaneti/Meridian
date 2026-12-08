/**
 * TD-06.19d: Home, the challenge menu, and the region lists fill
 * the shell frame from their own module. The unit runner cannot
 * import JSX, so the wiring is pinned from source — including the
 * no-hook rule, the missing main element, and the footer placement.
 */
import { describe, it } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const here = dirname(fileURLToPath(import.meta.url));
const src = readFileSync(join(here, "frame-home.tsx"), "utf8");
const composer = readFileSync(join(here, "../routes/-game-app.tsx"), "utf8");
const shellMain = readFileSync(join(here, "ui/shell-main.tsx"), "utf8");

describe("fillHomeFrame (TD-06.19d)", () => {
  it("calls no hooks", () => {
    assert.doesNotMatch(src, /\buse[A-Z]/, "fillHomeFrame must stay a plain function");
  });

  it("renders no main element", () => {
    assert.doesNotMatch(src, /<main[\s>]/);
    // Line comments can mention the tag in prose (`<main>`); count JSX only.
    const strip = (s: string) => s.replace(/\/\*[\s\S]*?\*\//g, "").replace(/\/\/.*$/gm, "");
    // TD-06.20d: the composer renders <ShellMain> and no <main> of
    // its own; ShellMain keeps the one main.
    assert.equal(strip(composer).split("<main").length - 1, 0, "the composer renders no main of its own");
    assert.equal(strip(shellMain).split("<main").length - 1, 1, "ShellMain keeps the one main");
  });

  it("Home keeps the inert wrapper mounted", () => {
    assert.match(src, /frame\.wrapInert = true;/);
    assert.match(src, /frame\.inert = ctx\.ageSettingsOpen \|\| ctx\.ageAsk !== null \|\| ctx\.firstVisitModalOpen \|\| undefined;/);
  });

  it("SiteFooter is after the shell main, not inside Home content", () => {
    const home = src.slice(src.indexOf('frame.screen = "home"'), src.indexOf("frame.footerAfterMain"));
    assert.ok(home.length > 0, "home branch exists");
    assert.doesNotMatch(home, /<SiteFooter/);
    assert.match(src, /frame\.footerAfterMain = \([\s\S]*<SiteFooter/);
  });

  it("the composer calls the helper once, and no longer renders those screens", () => {
    assert.equal(composer.split("fillHomeFrame(frame, homeCtx)").length - 1, 1);
    for (const tag of ["<Choose", "<RegionList", "<ChallengeMenu", "<FirstVisitQueue", "<SiteFooter"]) {
      assert.equal(composer.includes(tag), false, tag);
    }
  });
});
