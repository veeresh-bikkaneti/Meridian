import { describe, it } from "node:test";
import assert from "node:assert/strict";
import { parseCssRules, read } from "./pair-guards-css.test.ts";
import { assertFiniteCss, specificity } from "./pair-guards-motion.test.ts";
import { pairImportScan } from "./pair-guards-imports.test.ts";

describe("pair guards", () => {
  const css = read("../../assets/detective.css");
  it("walk cycle bobs the painted figure, feet planted", () => {
    for (const k of ["detective-walk-bob"]) {
      assert.ok(css.includes(k), k);
    }
    assert.ok(css.includes(".pair-motion-walk .pair-figure { animation: detective-walk-bob"), "walk actually bobs the figure");
    assert.ok(!css.includes("data-part"), "no flat-rig part selectors remain");
  });
  it("reduced motion stills pair and walk-in", () => {
    assert.match(css, /prefers-reduced-motion: reduce\) \{\s*\.pair-drawing \.pair-figure \{ animation: none !important; \}/);
    assert.ok(css.includes(".pair-figure { animation: none !important; }"), "reduced motion stills painted pair");
    assert.ok(!css.includes(".pair-host-figures"), "dead figures CSS deleted");
  });
  it("speaking bobs the whole painted figure, no mouth part", () => {
    assert.ok(css.includes(".detective-speaking .pair-figure { animation: detective-speak-bob"), "speaking bob wired");
    assert.ok(!css.includes("detective-mouth"), "flat-rig mouth animation deleted");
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
    // EVERY animation in the pair stylesheet (painted figures,
    // spark, replay cue, pair-motion-*) is finite <5s total
    // incl. delay — parsed, so multiline/longhand/reorder cannot
    // evade it (addendum P1.1 + P1.3).
    const rules = parseCssRules(css);
    const animated = assertFiniteCss(css);
    // Floor tracks the shipped count exactly (14 -> 13 when the
    // dead pair-host walk-in CSS was deleted, PR #963 cure), so
    // the anti-vacuity bite is unchanged.
    assert.ok(animated >= 13, `guard actually saw animations (${animated})`);
    // Clap: a clapping figure carries pair-motion-jump AND
    // detective-pose-clap; the winning animation declaration
    // (specificity, then source order) must be the clap bob, so
    // the celebrate clap step never reads as a jump.
    let clapWinner: { spec: number; order: number; value: string } | null = null;
    for (const rule of rules) {
      const value = rule.decls.get("animation");
      if (!value) continue;
      for (const sel of rule.selectors) {
        const applies = (sel.includes("detective-pose-clap") || sel.includes("pair-motion-jump"))
          && sel.includes(".pair-figure");
        if (!applies) continue;
        const spec = specificity(sel);
        if (!clapWinner || spec > clapWinner.spec || (spec === clapWinner.spec && rule.order > clapWinner.order)) {
          clapWinner = { spec, order: rule.order, value };
        }
      }
    }
    assert.ok(clapWinner?.value.startsWith("detective-walk-bob"), `clap winning animation (${clapWinner?.value})`);
    // Honest motion rule: no budget timer that stills CSS while
    // the 6-7s clip keeps moving. The clip Stop control is the
    // WCAG 2.2.2 mechanism; data-motion-live tracks the clip
    // actually playing; mute/film still the painted cycles.
    const hostSrc = read("./pair-host.tsx");
    assert.ok(!hostSrc.includes("PAIR_MOTION_BUDGET"), "no hollow motion budget");
    assert.ok(hostSrc.includes('data-motion-live={speaking && !filmOpen ? "true" : "false"}'),
      "motion-live tracks actual clip playback");
    assert.ok(hostSrc.includes("pair-host-still"), "still class applied");
    assert.match(css, /\.pair-host-still \.pair-drawing[^}]*animation: none !important/);
    const clipSrc = read("./pair-clip.tsx");
    assert.ok(clipSrc.includes('playing ? "Stop"'), "Stop control while clip plays (WCAG 2.2.2)");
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
    // Dialogue clip: keyed by moment+beat inside PairClip, plays
    // once and holds; the key sits on the <video>, never on an
    // ancestor of a button (opera P2 focus rule).
    const clip = read("./pair-clip.tsx");
    assert.ok(clip.includes("key={`${clipMoment}:${playKey}`}"), "clip replays once per beat key");
    assert.ok(!host.includes("pair-host-figures"), "dead figures wrapper gone");
  });
  it("finite-motion guard bites every known evasion (edge P1.2 sabotage)", () => {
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
      // Edge P1.2 classes: cascade order, case/whitespace/function
      // forms, nesting, strings, timeline/transition, pseudo co-match.
      ["longhand before shorthand, count survives via later rule", ".x { animation-iteration-count: 3; } .x { animation: a 2s; } .x { animation-iteration-count: 3; }"],
      ["!important longhand count beats shorthand reset", ".x { animation-iteration-count: 3 !important; animation: a 2s; }"],
      ["!important longhand duration after shorthand", ".x { animation: a 1s; animation-duration: 99s !important; }"],
      ["uppercase property and INFINITE", ".x { ANIMATION: a 1s INFINITE; }"],
      ["uppercase VAR()", ".x { animation: a VAR(--d); }"],
      ["spaced ! important", ".x { animation: a 1s infinite ! important; animation: a 1s; }"],
      ["env() timing", ".x { animation-name: a; animation-duration: env(--d); }"],
      ["clamp() timing", ".x { animation-name: a; animation-duration: clamp(1s, 99s, 99s); }"],
      ["max() timing", ".x { animation: a max(1s, 99s); }"],
      ["-webkit- prefix", ".x { -webkit-animation: a 9s infinite; }"],
      ["exponent time", ".x { animation: a 1e1s; }"],
      ["exponent count", ".x { animation: a 1s; animation-iteration-count: 1e1; }"],
      ["escaped identifier property", ".x { anim\\61tion: a 9s infinite; }"],
      ["nested @media in rule body", ".x { @media (min-width: 1px) { animation: a 9s infinite; } }"],
      ["nested style rule", ".x { animation: a 1s; &:hover { animation: b 9s infinite; } }"],
      // Edge 7870560831 P1.2: implicit @scope dropped its subtree
      // from shared parseCssRules, blinding this guard too.
      ["implicit @scope body", "@scope { .x { animation: a 1s infinite; } }"],
      ["implicit @scope nested body", ".x { @scope { div { animation: a 1s infinite; } } }"],
      ["braces in strings", '.x { content: "}"; animation: a 9s infinite; }'],
      ["pseudo co-match count", ".x { animation: a 2s; } .x:hover { animation-name: a; animation-iteration-count: 3; }"],
      ["animation-timeline scroll", ".x { animation: a 1s; animation-timeline: scroll(); }"],
      ["animation-timeline in shorthand", ".x { animation: a 1s scroll(); }"],
      ["animation-range", ".x { animation: a 1s; animation-range: 0% 100%; }"],
      ["transition shorthand 99s", ".x { transition: all 99s; }"],
      ["transition longhand orphan", ".x { transition-duration: 99s; }"],
      ["-webkit-transition", ".x { -webkit-transition: all 99s; }"],
      ["transition delay pushes span", ".x { transition: opacity 4s 2s; }"],
      ["all: inherit", ".x { all: inherit; }"],
      ["animation: inherit", ".x { animation: inherit; }"],
      ["negative duration", ".x { animation: a -99s; }"],
      ["multi-animation second span", ".x { animation: a 1s, b 2s; animation-iteration-count: 1, 3; }"],
    ];
    for (const [label, snippet] of evasions) {
      assert.throws(() => assertFiniteCss(snippet), label);
    }
    // Legit finite shapes still pass (guard is not just always-red),
    // incl. P2 over-bite cures: a keyframes named "infinite" and
    // animation-name: infinite are names, not counts.
    assert.equal(assertFiniteCss(
      ".x { animation: a 1.25s ease-in-out; animation-delay: 2.2s; animation-iteration-count: 2; }"
      + " @media (max-width: 360px) { .y { animation: b 1s; } } .z { animation: none !important; }"
      + " @keyframes infinite { from { opacity: 0; } }"
      + " .w { animation-name: infinite; animation-duration: 1s; }"
      + " .v { transition: opacity 0.45s; } .u { animation-duration: 99s; animation: a 1s; }",
    ), 4);
    // Dark-scan sabotage (AST): every specifier form must bite,
    // type-only forms must not (P2 over-bite).
    const darkEvasions: [string, string][] = [
      ["static import", 'import { PairHost } from "./pair-host";'],
      ["side-effect import", 'import "./pair-host";'],
      ["re-export", 'export * from "./pair-host";'],
      ["template-literal dynamic", "const m = import(`./pair-host`);"],
      ["concat dynamic", 'const m = import("./pair-" + "host");'],
      ["comment in dynamic", 'const m = import(/* lazy */ "./pair-host");'],
      ["query specifier", 'import { PairHost } from "./pair-host?url";'],
      ["variable specifier", 'const p = "./pair-host"; const m = import(p);'],
      ["template variable specifier", 'const n = "host"; const m = import(`./pair-${n}`);'],
      ["require", 'const m = require("./pair-host");'],
      ["extension specifier", 'import { PairHost } from "./pair-host.tsx";'],
      ["film string", 'const u = "assets/pair-film.mp4";'],
      ["film concat", 'const u = "assets/pair-" + "film.mp4";'],
    ];
    for (const [label, snippet] of darkEvasions) {
      assert.ok(pairImportScan("components/evil.tsx", snippet).violations.length > 0, label);
    }
    for (const [label, snippet] of [
      ["split concat, no pair literal", 'const m = import("./pa" + "ir-host");'],
      ["reassigned let specifier", 'let p = "./x"; p = "./pair-host"; const m = import(p);'],
      ["member specifier", "const m = import(paths.pair);"],
      ["conditional specifier", "const m = import(flag ? a : b);"],
      ["call specifier", "const m = import(specFor());"],
      ["unknown identifier specifier", "const m = import(somewhere);"],
      ["template unknown tail", "const m = import(`./${name}`);"],
      ["concat unknown tail", 'const m = import("./" + name);'],
      ["unresolvable require", "const m = require(specFor());"],
      // Shadowed specifier env (edge P1.3): an inner binding of the
      // same name must evict the outer const, never read it stale.
      ["let shadow", 'const p = "./x"; function f() { let p = "./pair-host"; return import(p); }'],
      ["var shadow", 'const p = "./x"; function f() { var p = "./pair-host"; return import(p); }'],
      ["param shadow", 'const p = "./x"; function f(p) { return import(p); }'],
      ["destructure param shadow", 'const p = "./x"; function f({ p }) { return import(p); }'],
      ["destructure const shadow", 'const p = "./x"; function f(o) { const { p } = o; return import(p); }'],
      ["for-of shadow", 'const p = "./x"; for (const p of specs) { import(p); }'],
      ["for-in shadow", 'const p = "./x"; for (const p in specs) { import(p); }'],
      ["catch shadow", 'const p = "./x"; try { go(); } catch (p) { import(p); }'],
      ["import shadow", 'import p from "./x"; const q = "./x"; const m = import(p);'],
      ["inner const shadow", 'const p = "./x"; function f() { const p = "./pair-host"; return import(p); }'],
      ["function name shadow", 'const p = "./x"; function p() {} const m = import(p);'],
      ["enum shadow", 'const p = "./x"; enum p { A } const m = import(p);'],
      ["namespace shadow", 'const p = "./x"; namespace p { export const y = 1; } const m = import(p);'],
      // Scope escape (edge P1.2): a non-top-level const must not be
      // trusted at a use outside its scope, where the name is a
      // free/global variable.
      ["function-scope const escape", 'function f() { const p = "./x"; } const m = import(p);'],
      ["block const escape", '{ const p = "./x"; } const m = import(p);'],
      ["dead-block const escape", 'if (false) { const p = "./x"; } const m = import(p);'],
      ["with shadow", 'const p = "./x"; with ({ p: "./pair-host" }) { import(p); }'],
      ["non-json glob suffix", "const m = import(`../data/${code}.css`);"],
      ["wasm glob suffix", "const m = import(`../data/${code}.wasm`);"],
      ["https json glob", "const m = import(`https://cdn.example/${code}.json`);"],
      ["data json glob", "const m = import(`data:/${code}.json`);"],
      ["bare-dir json glob", "const m = import(`data/${code}.json`);"],
      ["protocol-relative json glob", "const m = import(`//cdn.example/${code}.json`);"],
    ] as [string, string][]) {
      assert.ok(pairImportScan("components/evil.tsx", snippet).violations.length > 0, label);
    }
    assert.ok(pairImportScan("components/evil.cjs",
      'with ({ p: "./pair-host" }) { import(p); }').violations.length > 0,
      "with free-variable specifier in .cjs fails closed");
    for (const [label, snippet] of [
      ["legit json glob template", "const m = import(`../map/data/admin1/${code}.json`);"],
      ["legit top-level const specifier", 'const p = "./home-globe"; const m = import(p);'],
      ["legit nested use of top-level const", 'const p = "./home-globe"; function f() { return import(p); }'],
      ["legit in-scope function const", 'async function f() { const p = "cloudflare:workers"; return import(p); }'],
      ["legit literal dynamic", 'const m = import("./home-globe");'],
      ["import type", 'import type { PairHost } from "./pair-host";'],
      ["type-only specifier", 'import { type PairHost } from "./pair-host";'],
      ["typeof import", 'type M = typeof import("./pair-host");'],
      ["export type", 'export type { PairHost } from "./pair-host";'],
      ["commented import", '// import { PairHost } from "./pair-host";'],
    ] as [string, string][]) {
      assert.deepEqual(pairImportScan("components/evil.tsx", snippet).violations, [], label);
    }
  });
  it("one voice via claimVoice, pref-gated auto-speech, self-gate", () => {
    const host = read("./pair-host.tsx");
    assert.ok(host.includes("PairClip"), "host renders the shared dialogue clip");
    const clip = read("./pair-clip.tsx");
    assert.ok(clip.includes('claimVoice("pair-clip"'), "clip claims the one voice");
    assert.ok(!host.includes("speechSynthesis"), "clip dialogue replaces device TTS");
    assert.ok(host.includes('isEnabled("detectivePair")'), "PairHost self-gates");
    // TD-04.5: game-domain services are injected, never imported.
    assert.ok(!/from\s+["'][^"']*game\//.test(host), "pair-host imports no game code");
    assert.ok(!/from\s+["'][^"']*game\//.test(read("./pair-host-line.ts")),
      "pair-host-line imports no game code (no transitive cycle)");
    assert.ok(clip.includes("deps.prefAllowsAuto()"), "read-aloud pref honoured via deps");
    // Shared wiring lives once in src/hooks/pair-host-deps.ts
    // (shared-ui; both feature areas may import it).
    const wiring = read("../../hooks/pair-host-deps.ts");
    assert.ok(wiring.includes("shouldAutoPlayReadAloud(getReadAloudPref(), true, isSoundEnabled())"),
      "shared wiring honours read-aloud pref");
    assert.ok(wiring.includes("claimVoice") && !wiring.includes("PAIR_SCRIPTS"),
      "shared wiring composes voice claim; no per-surface script catalogue");
    for (const caller of ["../play-loaded.tsx", "../flags/pick-flag-screen.tsx"]) {
      const src = read(caller);
      assert.ok(src.includes('from "@/hooks/pair-host-deps"'),
        `${caller}: imports shared PairHost deps`);
      assert.ok(src.includes("deps={PAIR_HOST_DEPS}"), `${caller}: passes deps to PairHost`);
    }
    assert.ok(clip.includes("claimRef.current?.release()"), "clip releases its voice claim");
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
    // Moment-flip inert leak (edge P1.2): overlay + Watch stay
    // mounted while filmOpen, so a flip to question cannot strand
    // the inert background or drop focus to body. Source pin only;
    // the executed keyboard journey stays third-party proof (P1.4).
    assert.ok(host.includes("{filmOpen ? ("), "overlay renders whenever filmOpen");
    assert.ok(!host.includes('filmOpen && displayMoment !== "question"'), "overlay never unmounts on moment flip");
    assert.ok(host.includes('displayMoment !== "question" || filmOpen'), "Watch (focus-return target) stays mounted while film open");
  });
  it("film captions cover the whole film with no gap", () => {
    const vtt = read("../../../public/assets/detective/pair-film.vtt");
    const cues = [...vtt.matchAll(/(\d+):(\d+\.\d+) --> (\d+):(\d+\.\d+)/g)]
      .map((m) => [Number(m[1]) * 60 + Number(m[2]), Number(m[3]) * 60 + Number(m[4])] as const);
    assert.equal(cues.length, 5, "caption cue count pinned");
    assert.equal(cues[0][0], 0, "first caption cue starts at 0.000");
    assert.equal(cues[cues.length - 1][1], 32.8, "last caption cue ends at 32.800");
    for (let i = 1; i < cues.length; i++) {
      assert.ok(cues[i][0] - cues[i - 1][1] <= 0.4 + 1e-9, `caption gap before cue ${i}`);
    }
    assert.ok(vtt.includes("[Music plays."), "silent-motion segment descriptively captioned");
  });
  it("cold trail and home wiring removed", () => {
    const trail = read("../../game/coldtrail/TrailScreen.tsx");
    assert.ok(!trail.includes("PairHost"), "no Cold Trail pair v1");
    const home = read("../frame-home.tsx");
    assert.ok(!home.includes("PairHost"), "no Home pair: owner clues-only ruling");
  });
});
