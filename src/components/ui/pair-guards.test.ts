import { describe, it } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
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
type CssRule = { selectors: string[]; decls: Map<string, string>; order: number };
function parseCssRules(cssText: string): CssRule[] {
  const text = cssText.replace(/\/\*[\s\S]*?\*\//g, "");
  const rules: CssRule[] = [];
  let order = 0;
  const walk = (chunk: string) => {
    let i = 0;
    while (i < chunk.length) {
      const open = chunk.indexOf("{", i);
      if (open < 0) return;
      const prelude = chunk.slice(i, open).trim();
      let depth = 1; let j = open + 1;
      while (j < chunk.length && depth > 0) {
        if (chunk[j] === "{") depth += 1;
        else if (chunk[j] === "}") depth -= 1;
        j += 1;
      }
      const body = chunk.slice(open + 1, j - 1);
      if (prelude.startsWith("@media")) walk(body);
      else if (!prelude.startsWith("@")) {
        const decls = new Map<string, string>();
        for (const part of body.split(";")) {
          const colon = part.indexOf(":");
          if (colon > 0) decls.set(part.slice(0, colon).trim(), part.slice(colon + 1).trim());
        }
        rules.push({ selectors: prelude.split(",").map((x) => x.trim().replace(/\s+/g, " ")), decls, order: order++ });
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
  const m = tok.match(/^(-?[\d.]+)(ms|s)$/);
  return m ? Number(m[1]) * (m[2] === "ms" ? 0.001 : 1) : null;
};
/** Total animated span (delay + duration x iterations) for every
 * animation a rule declares, shorthand or longhand; Infinity for
 * an infinite iteration count. `animation: none` spans 0. */
function animationSpans(rule: CssRule): number[] {
  const spans: number[] = [];
  const shorthand = rule.decls.get("animation");
  if (shorthand) {
    for (const single of splitTopLevel(shorthand)) {
      const toks = single.replace(/\([^)]*\)/g, " ").split(/\s+/).filter(Boolean);
      if (toks.includes("none")) { spans.push(0); continue; }
      assert.ok(!toks.includes("infinite"), `infinite animation: ${rule.selectors.join(",")} { ${single} }`);
      const times = toks.map(timeS).filter((t): t is number => t !== null);
      const nums = toks.filter((t) => /^[\d.]+$/.test(t)).map(Number);
      const duration = times[0] ?? 0;
      const delay = Math.max(times[1] ?? 0, 0);
      spans.push(delay + duration * (nums[0] ?? 1));
    }
  }
  if (rule.decls.has("animation-name") && rule.decls.get("animation-name") !== "none") {
    const count = rule.decls.get("animation-iteration-count") ?? "1";
    assert.notEqual(count, "infinite", `infinite longhand: ${rule.selectors.join(",")}`);
    const duration = timeS(rule.decls.get("animation-duration") ?? "0s") ?? 0;
    const delay = Math.max(timeS(rule.decls.get("animation-delay") ?? "0s") ?? 0, 0);
    spans.push(delay + duration * Number(count));
  } else if (shorthand && rule.decls.has("animation-iteration-count")) {
    // Longhand iteration/delay override the shorthand in the same rule.
    const count = rule.decls.get("animation-iteration-count") ?? "1";
    assert.notEqual(count, "infinite", `infinite longhand override: ${rule.selectors.join(",")}`);
    const delay = Math.max(timeS(rule.decls.get("animation-delay") ?? "0s") ?? 0, 0);
    // Recompute from the shorthand duration: delay + duration x count.
    const durations = splitTopLevel(shorthand).map((single) =>
      single.replace(/\([^)]*\)/g, " ").split(/\s+/).map(timeS).find((t) => t !== null) ?? 0);
    for (let k = 0; k < spans.length; k += 1) {
      if (spans[k] > 0) spans[k] = delay + (durations[k] ?? 0) * Number(count);
    }
  }
  return spans;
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
    let animated = 0;
    for (const rule of rules) {
      for (const span of animationSpans(rule)) {
        if (span > 0) animated += 1;
        assert.ok(span < 5, `${rule.selectors.join(", ")} spans ${span}s`);
      }
    }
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
  it("dark payload: flags/subject mounts gated, lazy chunk unfetched flag-off", () => {
    const flags = read("../flags/pick-flag-screen.tsx");
    assert.ok(flags.includes('setPairOn(isEnabled("detectivePair"))'), "pick-flag reads flag before mounting PairHost");
    assert.equal(flags.match(/\{pairOn \?/g)?.length, 2, "both pick-flag PairHost mounts gated");
    // Dark chunk-fetch bite (addendum P1.3): PairHost may only be
    // reached through a lazy() dynamic import behind the flag gate
    // in every mount file — a static import would fetch/parse the
    // pair chunk flag-off. No mount file may statically import it.
    for (const [name, src] of [["play-loaded", read("../play-loaded.tsx")], ["pick-flag", flags]] as const) {
      assert.ok(!/from\s+["'][^"']*pair-host["']/.test(src), `${name}: no static pair-host import (dark chunk)`);
      assert.match(src, /lazy\(\(\) =>\s*import\("@\/components\/ui\/pair-host"\)/, `${name}: pair-host behind lazy()`);
    }
    const subject = read("../../subjects/shared/SubjectCase.tsx");
    assert.ok(!/from\s+["'][^"']*pair-host["']/.test(subject), "subject: no static pair-host import");
    assert.match(subject, /lazy\(\(\) => import\("\.\/SubjectDetectiveHost"\)\)/, "subject host behind lazy()");
    assert.ok(subject.includes('setPairOn(isEnabled("detectivePair"))'), "SubjectCase reads flag before mounting host");
    assert.ok(subject.includes("{pairOn ? ("), "subject host mount gated");
  });
  it("cold trail and home wiring removed", () => {
    const trail = read("../../game/coldtrail/TrailScreen.tsx");
    assert.ok(!trail.includes("PairHost"), "no Cold Trail pair v1");
    const home = read("../frame-home.tsx");
    assert.ok(!home.includes("PairHost"), "no Home pair: owner clues-only ruling");
  });
});
