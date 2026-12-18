import { describe, it } from "node:test";
import assert from "node:assert/strict";
import { readFileSync, readdirSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
const here = dirname(fileURLToPath(import.meta.url));
const read = (f: string) => readFileSync(join(here, f), "utf8");
/** Static guards for motion/voice/layout invariants that unit
 * logic cannot see (FW-09.10): walk is legs+knees+feet, never
 * bob-only; reduced motion stills the pair; expedition pair sits
 * in a reserved strip (map shrinks, summary dialog reserves it);
 * one voice via claimVoice. */

/** Minimal CSS rule parser for the finite-motion guard (edge
 * addendum P1.3): string-presence guards were evadable by reorder,
 * multiline selectors and longhand properties. This parses rules
 * (comments stripped, @media/@keyframes bodies flattened in source
 * order), splits selector lists and declaration lists, and resolves
 * shorthand + longhand animation timing per rule. */
type CssRule = { selectors: string[]; decls: Map<string, string>; raw: [string, string][]; order: number };
const important = (v: string) => /!important\s*$/.test(v);
/** Cascade-set one declaration: !important beats a later plain
 * duplicate (edge P1.4 duplicate-!important evasion). */
function setDecl(decls: Map<string, string>, prop: string, value: string) {
  const prev = decls.get(prop);
  if (prev && important(prev) && !important(value)) return;
  decls.set(prop, value);
}
function parseCssRules(cssText: string): CssRule[] {
  const text = cssText.replace(/\/\*[\s\S]*?\*\//g, "");
  const rules: CssRule[] = [];
  let order = 0;
  const walk = (chunk: string) => {
    let i = 0;
    while (i < chunk.length) {
      const open = chunk.indexOf("{", i);
      if (open < 0) return;
      const prelude = chunk.slice(i, open).trim().split(";").pop()!.trim();
      let depth = 1; let j = open + 1;
      while (j < chunk.length && depth > 0) {
        if (chunk[j] === "{") depth += 1;
        else if (chunk[j] === "}") depth -= 1;
        j += 1;
      }
      const body = chunk.slice(open + 1, j - 1);
      if (prelude.startsWith("@")) {
        // Flatten every grouping at-rule (@media/@supports/@layer/
        // @container/@scope/...): hiding a rule inside one must not
        // evade the guard. Keyframes/font-face bodies hold no
        // element animation declarations.
        if (!/^@(keyframes|font-face|page|property)\b/.test(prelude) && body.includes("{")) walk(body);
      } else if (prelude) {
        const decls = new Map<string, string>();
        const raw: [string, string][] = [];
        // Declarations outside any nested rule (CSS nesting).
        const flat = body.replace(/[^{}]*\{[^{}]*\}/g, "");
        for (const part of flat.split(";")) {
          const colon = part.indexOf(":");
          if (colon > 0) {
            const prop = part.slice(0, colon).trim();
            const value = part.slice(colon + 1).trim();
            raw.push([prop, value]);
            setDecl(decls, prop, value);
          }
        }
        rules.push({ selectors: prelude.split(",").map((x) => x.trim().replace(/\s+/g, " ")), decls, raw, order: order++ });
        if (body.includes("{")) walk(body);
      }
      i = j;
    }
  };
  walk(text);
  return rules;
}
const splitTopLevel = (value: string): string[] => {
  const out: string[] = []; let depth = 0; let cur = "";
  for (const ch of value) {
    if (ch === "(") depth += 1;
    if (ch === ")") depth -= 1;
    if (ch === "," && depth === 0) { out.push(cur.trim()); cur = ""; } else cur += ch;
  }
  if (cur.trim()) out.push(cur.trim());
  return out;
};
const timeS = (tok: string): number | null => {
  const m = tok.trim().replace(/!important\s*$/, "").match(/^(-?[\d.]+)(ms|s)$/);
  return m ? Number(m[1]) * (m[2] === "ms" ? 0.001 : 1) : null;
};
/** Total animated span (delay + duration x iterations) for every
 * animation a (per-selector merged) rule declares. Every raw
 * animation* declaration is scanned, winner or not: infinite,
 * var()/calc() timing (statically unresolvable) anywhere fails.
 * Longhand timing must sit in the same merged selector as the
 * shorthand/name it modifies, so a separate-rule or cross-selector
 * override cannot stretch a span unseen. */
function animationSpans(rule: CssRule): number[] {
  const where = rule.selectors.join(",");
  for (const [prop, value] of rule.raw) {
    if (!prop.startsWith("animation")) continue;
    assert.ok(!/\binfinite\b/.test(value), `infinite ${prop}: ${where} { ${value} }`);
    assert.ok(!/\b(var|calc)\s*\(/.test(value), `unresolvable ${prop} timing: ${where} { ${value} }`);
  }
  const list = (prop: string) => {
    const v = rule.decls.get(prop);
    return v ? splitTopLevel(v.replace(/!important\s*$/, "")) : null;
  };
  const durations = list("animation-duration");
  const delays = list("animation-delay");
  const counts = list("animation-iteration-count");
  const shorthand = rule.decls.get("animation");
  const name = rule.decls.get("animation-name");
  if ((durations || delays || counts) && !shorthand && !(name && name !== "none")) {
    assert.fail(`orphan animation longhand (no shorthand/name in same selector): ${where}`);
  }
  const pick = <T,>(arr: T[] | null, k: number) => (arr ? arr[k % arr.length] : undefined);
  const spans: number[] = [];
  const bases: { duration: number; delay: number; count: number }[] = [];
  if (shorthand) {
    for (const single of splitTopLevel(shorthand.replace(/!important\s*$/, ""))) {
      const toks = single.replace(/\([^)]*\)/g, " ").split(/\s+/).filter(Boolean);
      if (toks.includes("none")) { bases.push({ duration: 0, delay: 0, count: 1 }); continue; }
      const times = toks.map(timeS).filter((t): t is number => t !== null);
      const nums = toks.filter((t) => /^[\d.]+$/.test(t)).map(Number);
      bases.push({ duration: times[0] ?? 0, delay: Math.max(times[1] ?? 0, 0), count: nums[0] ?? 1 });
    }
  } else if (name && name !== "none") {
    for (const _n of splitTopLevel(name)) bases.push({ duration: 0, delay: 0, count: 1 });
  }
  bases.forEach((base, k) => {
    // Longhands override shorthand/name timing (same merged selector).
    const d = pick(durations, k); const dl = pick(delays, k); const c = pick(counts, k);
    const duration = d !== undefined ? timeS(d) : base.duration;
    const delay = dl !== undefined ? timeS(dl) : base.delay;
    const count = c !== undefined ? Number(c) : base.count;
    assert.ok(duration !== null && delay !== null && Number.isFinite(count),
      `unparseable animation timing: ${where}`);
    spans.push(Math.max(delay!, 0) + duration! * count);
  });
  return spans;
}
/** Finite-motion guard over a stylesheet: rules merged per selector
 * in source order (separate-rule longhands combine), every span
 * <5s. Returns the animated-span count so callers can prove the
 * guard actually saw animations. */
function assertFiniteCss(cssText: string): number {
  const merged = new Map<string, CssRule>();
  for (const rule of parseCssRules(cssText)) {
    for (const sel of rule.selectors) {
      let m = merged.get(sel);
      if (!m) { m = { selectors: [sel], decls: new Map(), raw: [], order: rule.order }; merged.set(sel, m); }
      for (const [prop, value] of rule.raw) { m.raw.push([prop, value]); setDecl(m.decls, prop, value); }
    }
  }
  let animated = 0;
  for (const rule of merged.values()) {
    for (const span of animationSpans(rule)) {
      if (span > 0) animated += 1;
      assert.ok(span < 5, `${rule.selectors.join(", ")} spans ${span}s`);
    }
  }
  return animated;
}
const specificity = (sel: string): number =>
  (sel.match(/\.[\w-]+/g)?.length ?? 0) + (sel.match(/\[[^\]]+\]/g)?.length ?? 0)
  + (sel.match(/:(?!:)[\w-]+/g)?.length ?? 0);

describe("pair guards", () => {
  const css = read("../../game/loop/detective/detective.css");
  it("walk cycle swings legs, bends knees, plants feet", () => {
    for (const k of ["pair-leg-swing", "pair-knee", "pair-foot", "pair-arm-swing", "pair-host-walk-in"]) {
      assert.ok(css.includes(k), k);
    }
    assert.ok(css.includes('.pair-motion-walk [data-part="leg-front"] { animation: pair-leg-swing'), "leg-front actually swings");
  });
  it("reduced motion stills pair and walk-in", () => {
    assert.match(css, /prefers-reduced-motion: reduce\) \{\s*\.pair-drawing, \.pair-drawing \[data-part\]/);
    assert.ok(css.includes(".pair-host .pair-host-figures { animation: none !important; }"));
  });
  it("mouth closes in pause keyframes", () => {
    assert.ok(css.includes("scaleY(0.12)"));
  });
  it("expedition strip gated, reserved, tap-through, one summary pair", () => {
    const play = read("../play-loaded.tsx");
    assert.ok(play.includes('data-testid="pair-strip"'));
    assert.ok(play.includes("detectivePairEnabled && !tutorial"), "kill-switch gates strip");
    assert.ok(play.includes('run.phase !== "summary"'), "summary has one pair");
    assert.ok(play.includes("bottom-[176px]"), "map reserves strip height");
    assert.ok(play.includes("min-h-[176px]") && play.includes("sm:min-h-[136px]"), "strip grows, never clips caption/button (WCAG 1.4.12)");
    assert.ok(!play.includes("z-40 h-[176px]"), "no fixed strip height");
    assert.ok(css.includes('[data-testid="pair-strip"] { pointer-events: none; }'), "strip never swallows taps");
    assert.ok(!play.includes("min-h-[176px] overflow-hidden"), "strip does not clip caption/controls at 320 text-spacing");
    assert.ok(!play.includes("[&_.pair-host-caption]:text-sm"), "caption size class conflict removed");
    assert.ok(play.includes("liftAbovePairStrip={pairStripVisible}"), "ResultCard lifted above strip");
    assert.ok(play.includes("pairStripHeight={pairStripVisible ? pairStripH : 0}"), "measured strip height lifts card");
    assert.ok(play.includes("new ResizeObserver(() => setPairStripH(el.offsetHeight))"), "strip height measured, grown strip cannot cover card");
    const card = read("../result-card.tsx");
    assert.ok(card.includes('liftAbovePairStrip ? "bottom-[176px] sm:bottom-[136px]"'), "Next CTA clears strip band");
    assert.ok(card.includes("bottom-[calc(176px+"), "dismissed Next pill clears strip band");
  });
  it("pair motion finite <5s, chip and aim dock lift by measured strip (edge addendum P1)", () => {
    // EVERY animation in the pair stylesheet (legacy rig, bench,
    // cups, spark, replay cue, pair-motion-*) is finite <5s total
    // incl. delay — parsed, so multiline/longhand/reorder cannot
    // evade it (addendum P1.1 + P1.3).
    const rules = parseCssRules(css);
    const animated = assertFiniteCss(css);
    assert.ok(animated >= 30, `guard actually saw animations (${animated})`);
    // Clap: the winning animation declaration for each arm part
    // (specificity, then source order) must be none — the legacy
    // Watson clap rule outranked the old animation:none.
    for (const who of ["holmes", "watson"]) {
      for (const part of ["arm-front", "arm-back"]) {
        let winner: { spec: number; order: number; value: string } | null = null;
        for (const rule of rules) {
          const value = rule.decls.get("animation");
          if (!value) continue;
          for (const sel of rule.selectors) {
            if (!sel.includes("detective-pose-clap") || !sel.includes(`[data-part="${part}"]`)) continue;
            if (sel.includes("detective-holmes") && who !== "holmes") continue;
            if (sel.includes("detective-watson") && who !== "watson") continue;
            const spec = specificity(sel);
            if (!winner || spec > winner.spec || (spec === winner.spec && rule.order > winner.order)) {
              winner = { spec, order: rule.order, value };
            }
          }
        }
        assert.equal(winner?.value, "none", `${who} clap ${part} winning animation`);
      }
    }
    // Motion window + mute stop (addendum P1.1 chained paths).
    const hostSrc = read("./pair-host.tsx");
    assert.ok(hostSrc.includes("PAIR_MOTION_BUDGET_MS"), "4.8s motion budget wired");
    assert.ok(hostSrc.includes("pair-host-still"), "still class applied");
    assert.match(css, /\.pair-host-still \.pair-drawing[^}]*animation: none !important/);
    // 320px strip reflow (addendum P1.2).
    assert.match(css, /@media \(max-width: 360px\) \{[\s\S]*?pair-strip[\s\S]*?grid-template-columns: minmax\(0, 1fr\)/);
    assert.match(css, /pair-strip[^}]*\.pair-host-hear \{[^}]*white-space: normal/);
    const play = read("../play-loaded.tsx");
    const chip = play.slice(play.indexOf('data-testid="challenge-target-chip"'), play.indexOf('data-testid="aim-dock"'));
    assert.ok(chip.includes("pairStripVisible ?"), "chip lifts when strip visible");
    assert.ok(chip.includes("calc(${pairStripH}px + max(6.5rem"), "chip driven by measured strip height");
    const dock = play.slice(play.indexOf('data-testid="aim-dock"'), play.indexOf('data-testid="aim-dock"') + 400);
    assert.ok(dock.includes("calc(${pairStripH}px + max(6.5rem"), "aim dock driven by measured strip height, not fixed 284px");
    const host = read("./pair-host.tsx");
    assert.ok(host.includes("key={`${displayMoment}-${speaking}`}"), "finite motion replays on moment/speaking change");
    // Opera P2: replay key sits on the rigs inside the figure
    // buttons, never on an ancestor of a button — a keyed ancestor
    // remounts the focused mute/repeat button and drops keyboard
    // focus to body on every speaking/moment change.
    assert.ok(!host.includes('className="pair-host-figures" key='), "figures wrapper unkeyed: buttons survive remount");
    assert.equal(host.match(/key=\{`\$\{displayMoment\}-\$\{speaking\}`\}/g)?.length, 2, "both rigs keyed for replay");
  });
  it("finite-motion guard bites every known evasion (edge P1.4 sabotage)", () => {
    const evasions: [string, string][] = [
      ["separate-rule longhand infinite", ".x { animation: a 1s; } .x { animation-iteration-count: infinite; }"],
      ["separate-rule duration override", ".x { animation: a 1s; } .x { animation-duration: 99s; }"],
      ["@supports body", "@supports (display: grid) { .x { animation: a 1s infinite; } }"],
      ["@layer body", "@layer pair { .x { animation: a 1s infinite; } }"],
      ["@container body", "@container (min-width: 1px) { .x { animation: a 1s infinite; } }"],
      ["duplicate !important first", ".x { animation: a 1s infinite !important; animation: a 1s; }"],
      ["duplicate !important longhand", ".x { animation: a 1s; animation-iteration-count: infinite !important; animation-iteration-count: 1; }"],
      ["var() duration", ".x { animation: a var(--d); }"],
      ["calc() duration", ".x { animation: a calc(2s + 99s); }"],
      ["var() longhand duration", ".x { animation-name: a; animation-duration: var(--d); }"],
      ["shorthand + duration override", ".x { animation: a 1s; animation-duration: 99s; }"],
      ["shorthand + count override", ".x { animation: a 2s; animation-iteration-count: 3; }"],
      ["orphan longhand count", ".x { animation-iteration-count: 3; }"],
      ["orphan longhand duration", ".y { animation-duration: 4.9s; }"],
      ["name/duration split rules", ".x { animation-name: a; } .x { animation-duration: 99s; }"],
    ];
    for (const [label, snippet] of evasions) {
      assert.throws(() => assertFiniteCss(snippet), undefined, label);
    }
    // Legit finite shapes still pass (guard is not just always-red).
    assert.equal(assertFiniteCss(
      ".x { animation: a 1.25s ease-in-out; animation-delay: 2.2s; animation-iteration-count: 2; }"
      + " @media (max-width: 360px) { .y { animation: b 1s; } } .z { animation: none !important; }",
    ), 2);
  });
  it("one voice via claimVoice, pref-gated auto-speech, self-gate", () => {
    const host = read("./pair-host.tsx");
    assert.ok(host.includes("claimVoice"));
    assert.ok(host.includes('isEnabled("detectivePair")'), "PairHost self-gates");
    assert.ok(host.includes("shouldAutoPlayReadAloud"), "read-aloud pref honoured");
    assert.ok(host.includes("if (!claimRef.current) return;"), "cleanup only stops held claim");
    assert.ok(host.includes("aria-pressed={muted}")); assert.ok(!host.includes("setMuted(false); speak"));
  });
  it("complete motion film wired with captions, lazy preload", () => {
    const host = read("./pair-host.tsx");
    assert.ok(host.includes("pair-film.mp4") && host.includes("import.meta.env.BASE_URL")); assert.ok(host.includes('claimVoice("pair-film"')); assert.ok(host.includes('displayMoment !== "question"'));
    assert.ok(host.includes('preload="none"'));
    assert.ok(host.includes("pair-film.vtt"));
    assert.ok(host.includes("Watch Holmes & Watson"));
  });
  it("film overlay tappable in strip, real modal, muted plays captioned", () => {
    const host = read("./pair-host.tsx");
    assert.match(css, /\.pair-film-overlay\{[^}]*pointer-events:auto/);
    assert.match(css, /\.pair-film-overlay\{[^}]*color:#fff/);
    assert.ok(host.includes('e.key === "Escape"') && host.includes('e.key !== "Tab"'));
    assert.ok(host.includes('setAttribute("inert", "")') && host.includes('removeAttribute("inert")'), "background inert while aria-modal");
    assert.ok(!host.includes("if (muted) { e.currentTarget.pause()"), "muted film not refused");
    assert.ok(host.includes("e.currentTarget.muted = true"));
    assert.ok(!css.includes('data-surface="home"'), "dead Home CSS removed");
  });
  it("film close un-inerts before returning focus to Watch", () => {
    const host = read("./pair-host.tsx");
    const close = host.slice(host.indexOf("const closeFilm"), host.indexOf("Real modal behaviour"));
    const unInert = close.indexOf('removeAttribute("inert")');
    const focus = close.indexOf("watchBtnRef.current?.focus()");
    assert.ok(unInert >= 0 && focus > unInert, "focus after un-inert, never into an inert subtree");
  });
  it("film captions cover the whole film with no gap", () => {
    const vtt = read("../../../public/assets/detective/pair-film.vtt");
    const cues = [...vtt.matchAll(/(\d+):(\d+\.\d+) --> (\d+):(\d+\.\d+)/g)]
      .map((m) => [Number(m[1]) * 60 + Number(m[2]), Number(m[3]) * 60 + Number(m[4])] as const);
    assert.ok(cues.length >= 5);
    for (let i = 1; i < cues.length; i++) {
      assert.ok(cues[i][0] - cues[i - 1][1] <= 0.5, `caption gap before cue ${i}`);
    }
    assert.ok(vtt.includes("[Music plays."), "silent-motion segment descriptively captioned");
  });
  it("dark payload: whole-src import scan, lazy-only, no network surface", () => {
    const flags = read("../flags/pick-flag-screen.tsx");
    assert.ok(flags.includes('setPairOn(isEnabled("detectivePair"))'), "pick-flag reads flag before mounting PairHost");
    assert.equal(flags.match(/\{pairOn \?/g)?.length, 2, "both pick-flag PairHost mounts gated");
    const subject = read("../../subjects/shared/SubjectCase.tsx");
    assert.ok(subject.includes('setPairOn(isEnabled("detectivePair"))'), "SubjectCase reads flag before mounting host");
    assert.ok(subject.includes("{pairOn ? ("), "subject host mount gated");
    // Whole-src scan (edge P1.4: enumerated mounts + regex were
    // evadable by extension/side-effect imports). Every non-test
    // module specifier naming pair-host / SubjectDetectiveHost —
    // static, side-effect, re-export, dynamic, with or without
    // extension — must be an allowlisted lazy() dynamic import.
    const srcRoot = join(here, "../..");
    const allowed = new Map([
      ["components/play-loaded.tsx", "pair-host"],
      ["components/flags/pick-flag-screen.tsx", "pair-host"],
      ["subjects/shared/SubjectCase.tsx", "SubjectDetectiveHost"],
    ]);
    const specRe = /(?:\bfrom\s*|\bimport\s*\(\s*|\bimport\s+|\bexport\s+[^;]*?\bfrom\s*)["']([^"']+)["']/g;
    let lazySeen = 0;
    for (const rel of readdirSync(srcRoot, { recursive: true }) as string[]) {
      if (!/\.(ts|tsx)$/.test(rel) || /\.test\.(ts|tsx)$/.test(rel)) continue;
      const src = readFileSync(join(srcRoot, rel), "utf8");
      for (const m of src.matchAll(specRe)) {
        const spec = m[1];
        if (!/(^|\/)(pair-host|SubjectDetectiveHost)(\.(ts|tsx|js|jsx|mjs))?$/.test(spec)) continue;
        const want = allowed.get(rel);
        assert.ok(want && spec.includes(want),
          `${rel}: non-allowlisted pair import "${spec}" (dark chunk)`);
        assert.ok(m[0].startsWith("import(") || /\bimport\s*\(/.test(m[0]),
          `${rel}: pair import must be dynamic, got "${m[0]}"`);
        lazySeen += 1;
      }
      // Film assets may only be referenced inside pair-host itself:
      // no preload/prefetch/fetch surface can pull them flag-off.
      if (rel !== "components/ui/pair-host.tsx") {
        assert.ok(!/pair-film/.test(src), `${rel}: pair-film referenced outside pair-host (dark network)`);
      }
    }
    assert.equal(lazySeen, 3, "exactly the three allowlisted lazy pair imports");
    for (const [name, src] of [["play-loaded", read("../play-loaded.tsx")], ["pick-flag", flags]] as const) {
      assert.match(src, /lazy\(\(\) =>\s*import\("@\/components\/ui\/pair-host"\)/, `${name}: pair-host behind lazy()`);
    }
    assert.match(subject, /lazy\(\(\) => import\("\.\/SubjectDetectiveHost"\)\)/, "subject host behind lazy()");
    // Network surface: pair stylesheet pulls nothing, mount files
    // never fetch/preload pair assets, film itself preload=none.
    assert.ok(!/@import|url\s*\(/.test(css), "detective.css: no @import/url() network pull");
    for (const [name, src] of [["play-loaded", read("../play-loaded.tsx")], ["pick-flag", flags], ["subject", subject]] as const) {
      assert.ok(!/(fetch\s*\(|new Image|rel=["'](preload|prefetch))[^;]*pair/.test(src),
        `${name}: no fetch/preload of pair assets flag-off`);
    }
  });
  it("cold trail and home wiring removed", () => {
    const trail = read("../../game/coldtrail/TrailScreen.tsx");
    assert.ok(!trail.includes("PairHost"), "no Cold Trail pair v1");
    const home = read("../frame-home.tsx");
    assert.ok(!home.includes("PairHost"), "no Home pair: owner clues-only ruling");
  });
});
