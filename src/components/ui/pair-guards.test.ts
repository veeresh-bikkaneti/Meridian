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
    assert.ok(play.includes("liftAbovePairStrip={pairStripVisible}"), "ResultCard lifted above strip");
    assert.ok(play.includes("pairStripHeight={pairStripVisible ? pairStripH : 0}"), "measured strip height lifts card");
    assert.ok(play.includes("new ResizeObserver(() => setPairStripH(el.offsetHeight))"), "strip height measured, grown strip cannot cover card");
    const card = read("../result-card.tsx");
    assert.ok(card.includes('liftAbovePairStrip ? "bottom-[176px] sm:bottom-[136px]"'), "Next CTA clears strip band");
    assert.ok(card.includes("bottom-[calc(176px+"), "dismissed Next pill clears strip band");
  });
  it("pair motion finite <5s, chip and aim dock lift by measured strip (edge addendum P1)", () => {
    for (const line of css.split("\n")) {
      if (/\.pair-motion-|\.detective-pose-clap|pair-drawing-mouth/.test(line) && line.includes("animation:") && !line.includes("animation: none")) {
        assert.ok(!line.includes("infinite"), line);
        const m = line.match(/animation: [\w-]+ ([\d.]+)s [^;]*? (\d+);/);
        assert.ok(m, line);
        assert.ok(Number(m[1]) * Number(m[2]) < 5, line);
      }
    }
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
    const subject = read("../../subjects/shared/SubjectCase.tsx");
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
