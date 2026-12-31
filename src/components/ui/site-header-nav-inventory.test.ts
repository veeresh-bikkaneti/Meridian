/**
 * FW-09.14 nav inventory gate: every surface that renders SiteHeader
 * (directly or via PageShell) is classified full-nav or slim, and
 * the classification in code must match. A new unclassified surface
 * fails here; removing nav from a full surface fails here too
 * (sabotage control). Slim = mid-case/mid-puzzle/transient only.
 */
import { describe, it } from "node:test";
import assert from "node:assert/strict";
import { readFileSync, readdirSync, statSync } from "node:fs";
import { join } from "node:path";

const ROOT = join(import.meta.dirname, "..", "..");

/** file -> expected nav choices in that file, in order. */
const INVENTORY: Record<string, string[]> = {
  "components/choose.tsx": ["default"],
  "components/map-games-shelf.tsx": ["default"],
  "components/region-list.tsx": ["default", "default"],
  "components/review-complete.tsx": ["default"],
  "components/challenge-complete.tsx": ["default"],
  "components/boot-splash.tsx": ["null"],
  "components/grownups/info-page.tsx": ["default"],
  "components/ui/error-screen.tsx": ["default"],
  "routes/board.tsx": ["default"],
  "routes/kanban.tsx": ["default"], // redirect shell only (one board)
  "routes/flags.tsx": ["default"],
  "subjects/shared/SubjectPicker.tsx": ["default", "default"],
  "subjects/shared/SubjectCase.tsx": ["null", "null"],
  "game/loop/LoopScreen.tsx": ["null"],
  "game/coldtrail/TrailScreen.tsx": ["default", "null"],
};

function walk(dir: string, out: string[] = []): string[] {
  for (const name of readdirSync(dir)) {
    const path = join(dir, name);
    if (statSync(path).isDirectory()) walk(path, out);
    else if (/\.tsx$/.test(name) && !/\.test\.|\.stories\./.test(name)) out.push(path);
  }
  return out;
}

function navChoices(source: string): string[] {
  const choices: string[] = [];
  for (const match of source.matchAll(/nav(?::|=)\s*(\{null\}|null|"default"|\{)/g)) {
    const raw = match[1];
    choices.push(raw === "{" ? "bespoke" : raw.replace(/[{}\"]/g, ""));
  }
  return choices;
}

describe("site header nav inventory (FW-09.14)", () => {
  it("every SiteHeader surface is classified and matches its class", () => {
    const seen = new Set<string>();
    for (const file of walk(ROOT)) {
      const source = readFileSync(file, "utf8");
      if (!/<SiteHeader|<PageShell/.test(source)) continue;
      const rel = file.slice(ROOT.length + 1);
      if (rel === "components/ui/page-shell.tsx" || rel === "components/ui/site-header.tsx") continue;
      seen.add(rel);
      assert.deepEqual(
        navChoices(source),
        INVENTORY[rel],
        `${rel}: nav classification drifted — full surfaces (Home included, #756) keep nav="default", slim mid-case only nav={null}; classify new surfaces in INVENTORY`,
      );
    }
    for (const rel of Object.keys(INVENTORY)) {
      assert.ok(seen.has(rel), `${rel} in inventory but renders no header — remove or fix`);
    }
  });

  it("dropdown panels overlay the page, never push it or anchor by margin (#756)", () => {
    const css = readFileSync(join(ROOT, "styles.css"), "utf8");
    const panel = css.match(/\.nav-dropdown-panel \{([^}]*)\}/)?.[1] ?? "";
    assert.match(panel, /position: absolute/, "overlay under the header");
    assert.ok(!/margin/.test(panel), "no margin anchoring (the marginLeft leak)");
    const grownups = css.match(/\.nav-dropdown-panel-grownups \{([^}]*)\}/)?.[1] ?? "";
    assert.match(grownups, /left: auto/, "container-aligned right edge");
    assert.ok(!/margin/.test(grownups));
  });

  it("nav links carry pill-safe inline padding", () => {
    const css = readFileSync(join(ROOT, "styles.css"), "utf8");
    const block = css.match(/\.site-header-nav-link \{([^}]*)\}/)?.[1] ?? "";
    assert.match(block, /padding:\s*6px 16px/, "current pill must not squeeze its label");
  });
});
