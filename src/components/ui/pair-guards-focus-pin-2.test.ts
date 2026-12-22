import { describe, it } from "node:test";
import assert from "node:assert/strict";
import { readFileSync, readdirSync } from "node:fs";
import { join } from "node:path";
import ts from "typescript";
import { here, read } from "./pair-guards-css.test.ts";
import { focusLandingPin } from "./pair-guards-focus.test.ts";

describe("pair guards focus pin fixtures 2", () => {
  it("focus pin sabotage fixtures 2/3 red the pin", () => {
    const pinHost = 'export function PairHost() { return (<div ref={hostRef} role="group" tabIndex={-1} aria-label="Holmes and Watson" className="pair-host" data-testid="pair-host" />); }';
    const pinCss = ".pair-host:focus { outline: 3px solid currentColor; outline-offset: 2px; }";
    assert.equal(focusLandingPin(pinHost, pinCss), null, "sabotage base pins");
    const hostMut = (from: string, to: string) => pinHost.replace(from, to);
    const evading: string[] = [];
    for (const [name, h, c, o] of [
      ["split media overflow size kill", pinHost, pinCss + " div { overflow: hidden; } @media (min-width: 1px) { div { height: 2px; } }", []],
      ["split cross-sheet overflow size kill", pinHost, pinCss + " div { overflow: hidden; }", ["div { height: 2px; }"]],
      ["split cross-sheet size overflow kill", pinHost, pinCss + " div { height: 2px; }", ["div { overflow: hidden; }"]],
      ["split host-keyed body overflow size kill", pinHost, pinCss + " body:has(.pair-host) { overflow: hidden; } div { height: 2px; }", []],
      // Edge 7871761183 P1.2: custom-form property names matched
      // case-sensitively; Chromium is ASCII case-insensitive.
      ["uppercase INTERACTIVITY inert kill", pinHost, pinCss + " .pair-host { INTERACTIVITY: INERT; }", []],
      ["uppercase webkit margin-start kill", pinHost, pinCss + " div { -WEBKIT-MARGIN-START: -9999px; }", []],
      ["uppercase OVERFLOW-BLOCK kill", pinHost, pinCss + " .pair-host { OVERFLOW-BLOCK: hidden; }", []],
      ["mixed-case Overflow-Block Hidden kill", pinHost, pinCss + " .pair-host { Overflow-Block: Hidden; }", []],
      ["uppercase webkit logical-height zero kill", pinHost, pinCss + " div { -WEBKIT-LOGICAL-HEIGHT: 0; }", []],
      ["uppercase ZOOM kill", pinHost, pinCss + " .pair-host { ZOOM: 0.01; }", []],
      ["uppercase CONTAIN kill", pinHost, pinCss + " .pair-host { CONTAIN: strict; }", []],
      ["uppercase CONTENT-VISIBILITY kill", pinHost, pinCss + " .pair-host { CONTENT-VISIBILITY: hidden; }", []],
      ["uppercase CLIP kill", pinHost, pinCss + " .pair-host { CLIP: rect(0 0 0 0); }", []],
      // Edge 7871761183 P1.3: vendor logical size fail-open on
      // calc/var/min forms (non-token shapes returned null).
      ["webkit logical-height calc zero kill", pinHost, pinCss + " div { -webkit-logical-height: calc(0px); }", []],
      ["webkit logical-height var kill", pinHost, pinCss + " div { -webkit-logical-height: var(--x); }", []],
      ["webkit logical-height min zero kill", pinHost, pinCss + " div { -webkit-logical-height: min(0px, 0px); }", []],
      ["webkit max-logical-width calc zero kill", pinHost, pinCss + " div { -webkit-max-logical-width: calc(0px); }", []],
      // Edge 7871761183 P1.4: container shorthand + -webkit-opacity
      // alias evaded the cured families.
      ["container shorthand size kill", pinHost, pinCss + " div { container: foo / size; }", []],
      ["container shorthand size host kill", pinHost, pinCss + " .pair-host { container: foo / size; }", []],
      ["webkit opacity zero kill", pinHost, pinCss + " div { -webkit-opacity: 0; }", []],
      ["uppercase WEBKIT OPACITY zero kill", pinHost, pinCss + " div { -WEBKIT-OPACITY: 0; }", []],
      // Edge 7871761183 P1.5: <=16px threshold + derivation
      // escapes — any definite size + clipping overflow on a
      // suspect rule fails closed.
      ["overflow height 17px kill", pinHost, pinCss + " div { overflow: hidden; height: 17px; }", []],
      ["overflow height 32px kill", pinHost, pinCss + " div { overflow: hidden; height: 32px; }", []],
      ["overflow height 2rem kill", pinHost, pinCss + " div { overflow: hidden; height: 2rem; }", []],
      ["overflow height 5vh kill", pinHost, pinCss + " div { overflow: hidden; height: 5vh; }", []],
      ["overflow width 17px kill", pinHost, pinCss + " div { overflow: hidden; width: 17px; }", []],
      ["overflow max-height 17px kill", pinHost, pinCss + " div { overflow: hidden; max-height: 17px; }", []],
      ["overflow block-size 17px kill", pinHost, pinCss + " div { overflow: hidden; block-size: 17px; }", []],
      ["overflow webkit logical-height 17px kill", pinHost, pinCss + " div { overflow: hidden; -webkit-logical-height: 17px; }", []],
      ["overflow height calc kill", pinHost, pinCss + " div { overflow: hidden; height: calc(17px); }", []],
      ["overflow aspect-ratio kill", pinHost, pinCss + " div { overflow: hidden; aspect-ratio: 1000 / 1; }", []],
      ["overflow grid-template-rows kill", pinHost, pinCss + " div { display: grid; grid-template-rows: 2px; overflow: hidden; }", []],
      ["overflow grid-template-columns kill", pinHost, pinCss + " div { display: grid; grid-template-columns: 2px; overflow: hidden; }", []],
      ["overflow flex-basis kill", pinHost, pinCss + " div { overflow: hidden; flex-basis: 2px; }", []],
      // Edge 7872211370 P1.1: shorthand/auto-track size
      // derivations evaded the overflow aggregate.
      ["overflow flex shorthand kill", pinHost, pinCss + " div { overflow: hidden; } div { flex: 0 0 2px; }", []],
      ["overflow grid shorthand kill", pinHost, pinCss + " div { display: grid; overflow: hidden; grid: 2px / 100px; }", []],
      ["overflow grid-auto-rows kill", pinHost, pinCss + " div { overflow: hidden; grid-auto-rows: 2px; }", []],
      ["overflow grid-auto-columns kill", pinHost, pinCss + " div { overflow: hidden; grid-auto-columns: 2px; }", []],
      ["overflow flex var kill", pinHost, pinCss + " div { overflow: hidden; flex: var(--x); }", []],
      ["overflow grid var kill", pinHost, pinCss + " div { overflow: hidden; grid: var(--x); }", []],
      ["overflow grid-auto-rows var kill", pinHost, pinCss + " div { overflow: hidden; grid-auto-rows: var(--x); }", []],
      ["overflow grid-auto-columns var kill", pinHost, pinCss + " div { overflow: hidden; grid-auto-columns: var(--x); }", []],
      // P1.2: vendor mask-box alias unscanned.
      ["webkit mask-box-image kill", pinHost, pinCss + " .pair-host { -webkit-mask-box-image: linear-gradient(transparent, transparent) 30; }", []],
      ["webkit mask-box-image-source kill", pinHost, pinCss + " .pair-host { -webkit-mask-box-image-source: linear-gradient(transparent, transparent); }", []],
      ["webkit mask-box-image var kill", pinHost, pinCss + " .pair-host { -webkit-mask-box-image: var(--x); }", []],
      // P1.3: focus-triggered ancestor kill (:focus-within
      // targeted; plain ancestor rules stay residual).
      ["body focus-within kill", pinHost, pinCss + " body:focus-within { opacity: 0; }", []],
      ["main focus-within kill", pinHost, pinCss + " main:focus-within { opacity: 0; }", []],
      ["html focus-within kill", pinHost, pinCss + " html:focus-within { visibility: hidden; }", []],
      ["root focus-within kill", pinHost, pinCss + " :root:focus-within { opacity: 0; }", []],
      ["app focus-within kill", pinHost, pinCss + " .app:focus-within { opacity: 0; }", []],
      ["bench focus-within kill", pinHost, pinCss + " .detective-bench:focus-within { opacity: 0; }", []],
      // P1.4: pseudo-element overlay covers figures/blocks tap.
      ["div after overlay kill", pinHost, pinCss + ' div::after { content: ""; position: fixed; inset: 0; background: #fff; }', []],
      ["universal before overlay kill", pinHost, pinCss + ' *::before { content: ""; position: fixed; inset: 0; background: #fff; }', []],
      ["bench after overlay kill", pinHost, pinCss + ' .detective-bench::after { content: ""; position: absolute; inset: 0; background: #fff; }', []],
      // Edge 7872625058 P1.1: :focus-within transform family was
      // blanket-exempt (lift/ring shapes); bound it, do not exempt.
      ["body focus-within transform scale kill", pinHost, pinCss + " body:focus-within { transform: scale(0); }", []],
      ["app focus-within scale kill", pinHost, pinCss + " .app:focus-within { scale: 0; }", []],
      ["bench focus-within translate kill", pinHost, pinCss + " .detective-bench:focus-within { translate: -9999px 0; }", []],
      ["main focus-within rotate kill", pinHost, pinCss + " main:focus-within { rotate: x 90deg; }", []],
      ["body focus-within transform var kill", pinHost, pinCss + " body:focus-within { transform: var(--x, scale(0)); }", []],
      ["board-card focus-within scale kill", pinHost, pinCss + " .board-card:focus-within { transform: scale(0); }", []],
      ["board-card focus-within huge lift kill", pinHost, pinCss + " .board-card:focus-within { transform: translateY(-9999px); }", []],
      // P1.2: ancestor state kills beyond :focus-within — hovering
      // the host hovers every ancestor; :active/:target likewise.
      ["body hover opacity kill", pinHost, pinCss + " body:hover { opacity: 0; }", []],
      ["html hover visibility kill", pinHost, pinCss + " html:hover { visibility: hidden; }", []],
      ["main hover display kill", pinHost, pinCss + " main:hover { display: none; }", []],
      ["app hover transform kill", pinHost, pinCss + " .app:hover { transform: scale(0); }", []],
      ["bench hover opacity kill", pinHost, pinCss + " .detective-bench:hover { opacity: 0; }", []],
      ["screen hover opacity kill", pinHost, pinCss + " .detective-screen:hover { opacity: 0; }", []],
      ["body active opacity kill", pinHost, pinCss + " body:active { opacity: 0; }", []],
      ["bench active visibility kill", pinHost, pinCss + " .detective-bench:active { visibility: collapse; }", []],
      ["main target opacity kill", pinHost, pinCss + " main:target { opacity: 0; }", []],
      ["app target display kill", pinHost, pinCss + " .app:target { display: none; }", []],
      // P1.3: pseudo-overlay holes — classed absolute, logical/var/
      // negative inset, min/huge/scale cover, split cascade.
      ["screen after overlay kill", pinHost, pinCss + ' .detective-screen::after { content: ""; position: absolute; inset: 0; }', []],
      ["unnamed class before overlay kill", pinHost, pinCss + ' .anything::before { content: ""; position: absolute; inset: 0; }', []],
      ["logical inset overlay kill", pinHost, pinCss + ' .x::after { content: ""; position: absolute; inset-inline: 0; inset-block: 0; }', []],
      ["var inset overlay kill", pinHost, pinCss + ' .x::after { content: ""; position: absolute; inset: var(--x, 0); }', []],
      ["negative inset overlay kill", pinHost, pinCss + ' .x::after { content: ""; position: absolute; inset: -10px; }', []],
      ["min viewport overlay kill", pinHost, pinCss + ' .x::after { content: ""; position: absolute; top: 0; left: 0; min-width: 100vw; min-height: 100vh; }', []],
      ["huge size overlay kill", pinHost, pinCss + ' .x::after { content: ""; position: absolute; top: 0; left: 0; width: 9999px; height: 9999px; }', []],
      ["scale overlay kill", pinHost, pinCss + ' .x::after { content: ""; position: absolute; top: 0; left: 0; width: 10px; height: 10px; transform: scale(1000); }', []],
      ["split cascade overlay kill", pinHost, pinCss + ' div::after { content: ""; position: fixed; } div::after { inset: 0; }', []],
      ["split cross-sheet overlay kill", pinHost, pinCss + ' .x::after { content: ""; position: absolute; }', ['.x::after { inset: 0; }']],
      // P1.4: plain-ancestor containment (no state pseudo needed).
      ["body content-visibility kill", pinHost, pinCss + " body { content-visibility: hidden; }", []],
      ["bench content-visibility kill", pinHost, pinCss + " .detective-bench { content-visibility: hidden; }", []],
      ["body contain strict kill", pinHost, pinCss + " body { contain: strict; }", []],
      ["bench contain strict kill", pinHost, pinCss + " .detective-bench { contain: strict; }", []],
      ["bench visibility collapse kill", pinHost, pinCss + " .detective-bench { visibility: collapse; }", []],
      ["body visibility collapse kill", pinHost, pinCss + " body { visibility: collapse; }", []],
      ["body contain size overflow kill", pinHost, pinCss + " body { contain: size; overflow: hidden; }", []],
      ["main plain opacity kill", pinHost, pinCss + " main { opacity: 0; }", []],
      ["app plain display kill", pinHost, pinCss + " .app { display: none; }", []],
      // Edge 7873089689 P1.1: bounded exemptions stack — repeated
      // functions in one rule, across the named ancestor chain,
      // and far transform-origin with an in-bounds rotate.
      ["stacked translateX kill", pinHost, pinCss + " body:focus-within { transform: " + "translateX(8px) ".repeat(40) + "; }", []],
      ["stacked rotate kill", pinHost, pinCss + " body:focus-within { transform: " + "rotate(15deg) ".repeat(6) + "; }", []],
      ["stacked scale kill", pinHost, pinCss + " body:focus-within { transform: " + "scale(0.91) ".repeat(20) + "; }", []],
      ["stacked brightness kill", pinHost, pinCss + " body:focus-within { filter: " + "brightness(0.5) ".repeat(6) + "; }", []],
      ["ancestor chain rotate kill", pinHost, pinCss + " body:focus-within { rotate: 15deg; } html:focus-within { rotate: 15deg; } main:focus-within { rotate: 15deg; } .app:focus-within { rotate: 15deg; } .detective-bench:focus-within { rotate: 15deg; } .detective-screen:focus-within { rotate: 15deg; }", []],
      ["ancestor chain opacity kill", pinHost, pinCss + " body { opacity: .5; } html { opacity: .5; } main { opacity: .5; } .app { opacity: .5; } .detective-bench { opacity: .5; } .detective-screen { opacity: .5; }", []],
      ["far transform-origin kill", pinHost, pinCss + " body:focus-within { rotate: 15deg; transform-origin: -9999px 0; }", []],
      // P1.2: plain-ancestor subjects (section mount ancestor,
      // qualified named classes), plain/state overflow+size,
      // zoom/padding/border box displacement.
      ["section opacity kill", pinHost, pinCss + " section { opacity: 0; }", []],
      ["section display kill", pinHost, pinCss + " section { display: none; }", []],
      ["section content-visibility kill", pinHost, pinCss + " section { content-visibility: hidden; }", []],
      ["section contain strict kill", pinHost, pinCss + " section { contain: strict; }", []],
      ["pick-flag section opacity kill", pinHost, pinCss + ' section[data-testid="pick-flag"] { opacity: 0; }', []],
      ["qualified app opacity kill", pinHost, pinCss + " div.app { opacity: 0; }", []],
      ["qualified bench opacity kill", pinHost, pinCss + " div.detective-bench { opacity: 0; }", []],
      ["universal bench content-visibility kill", pinHost, pinCss + " *.detective-bench { content-visibility: hidden; }", []],
      ["plain overflow small height kill", pinHost, pinCss + " main { overflow: hidden; height: 10px; }", []],
      ["split state overflow size kill", pinHost, pinCss + " body:hover { overflow: hidden; } body:hover { height: 10px; }", []],
      ["body zoom kill", pinHost, pinCss + " body { zoom: 999; }", []],
      ["body padding kill", pinHost, pinCss + " body { padding-top: 9999px; }", []],
      ["body border kill", pinHost, pinCss + " body { border: 9999px solid red; }", []],
      // P1.3: pseudo near-cover, unit gaps, co-matching spelling
      // splits, unbounded shipped-decor allowlist.
      ["pseudo inset 1px kill", pinHost, pinCss + ' .x::after { content: ""; position: absolute; inset: 1px; }', []],
      ["pseudo inset 8px kill", pinHost, pinCss + ' .x::after { content: ""; position: absolute; inset: 8px; }', []],
      ["pseudo inset 10pct kill", pinHost, pinCss + ' .x::after { content: ""; position: absolute; inset: 10%; }', []],
      ["pseudo 99vw kill", pinHost, pinCss + ' .x::after { content: ""; position: absolute; top: 0; left: 0; width: 99vw; height: 99vh; }', []],
      ["pseudo 999px kill", pinHost, pinCss + ' .x::after { content: ""; position: absolute; top: 0; left: 0; width: 999px; height: 999px; }', []],
      ["pseudo scaled 300px kill", pinHost, pinCss + ' .x::after { content: ""; position: absolute; top: 0; left: 0; width: 300px; height: 300px; transform: scale(3.9); }', []],
      ["pseudo rem kill", pinHost, pinCss + ' .x::after { content: ""; position: absolute; top: 0; left: 0; width: 200rem; height: 200rem; }', []],
      ["pseudo vmax kill", pinHost, pinCss + ' .x::after { content: ""; position: absolute; top: 0; left: 0; width: 100vmax; height: 100vmax; }', []],
      ["pseudo lvw kill", pinHost, pinCss + ' .x::after { content: ""; position: absolute; top: 0; left: 0; width: 100lvw; height: 100lvh; }', []],
      ["pseudo cqw kill", pinHost, pinCss + ' .x::after { content: ""; position: absolute; top: 0; left: 0; width: 100cqw; height: 100cqh; }', []],
      ["pseudo spelling split kill", pinHost, pinCss + ' .x::after { content: ""; position: absolute; } div.x::after { inset: 0; }', []],
      ["pseudo universal spelling split kill", pinHost, pinCss + ' .x::after { content: ""; position: absolute; } *.x::after { inset: 0; }', []],
      ["pseudo superset split kill", pinHost, pinCss + ' .x::after { content: ""; position: absolute; } .x.y::after { inset: 0; }', []],
      ["pseudo classless split kill", pinHost, pinCss + ' div::after { content: ""; position: absolute; } *::after { inset: 0; }', []],
      ["decor allowlist abuse kill", pinHost, pinCss + ' .atlas-bg::before { content: ""; position: fixed; inset: 0; z-index: 9999; }', []],
      // P1.4: pointer-events interactivity kill.
      ["body pointer-events kill", pinHost, pinCss + " body { pointer-events: none; }", []],
      ["main hover pointer-events kill", pinHost, pinCss + " main:hover { pointer-events: none; }", []],
      ["pair-host pointer-events kill", pinHost, pinCss + " .pair-host { pointer-events: none; }", []],
      // Edge 7873518988 P1.1: cross-mechanism fade — opacity and
      // brightness each pass their own floor but compose to ~0.26.
      ["cross-fade same rule kill", pinHost, pinCss + " body { opacity: .51; filter: brightness(.51); }", []],
      ["cross-fade split rule kill", pinHost, pinCss + " body { opacity: .51; } body { filter: brightness(.51); }", []],
      ["cross-fade split ancestor kill", pinHost, pinCss + " body { opacity: .51; } main { filter: brightness(.51); }", []],
      ["cross-fade focus-within kill", pinHost, pinCss + " body:focus-within { opacity: .51; filter: brightness(.51); }", []],
      ["webkit-opacity chain kill", pinHost, pinCss + " body { -webkit-opacity: .5; } main { opacity: .5; }", []],
      // P1.2: zoom/box chain aggregation, host box, rotate x origin.
      ["zoom chain x3 kill", pinHost, pinCss + " body { zoom: 2; } main { zoom: 2; } section { zoom: 2; }", []],
      ["zoom plus scale kill", pinHost, pinCss + " body { zoom: 2; } main { transform: scale(1.25); }", []],
      ["padding chain x6 kill", pinHost, pinCss + " body { padding-top: 64px; } html { padding-top: 64px; } main { padding-top: 64px; } section { padding-top: 64px; } .app { padding-top: 64px; } .detective-bench { padding-top: 64px; }", []],
      ["border chain x6 kill", pinHost, pinCss + " body { border-top: 16px solid red; } html { border-top: 16px solid red; } main { border-top: 16px solid red; } section { border-top: 16px solid red; } .app { border-top: 16px solid red; } .detective-bench { border-top: 16px solid red; }", []],
      ["host padding kill", pinHost, pinCss + " .pair-host { padding: 9999px; }", []],
      ["host border kill", pinHost, pinCss + " .pair-host { border: 9999px solid red; }", []],
      ["rotate origin px kill", pinHost, pinCss + " body { rotate: 15deg; transform-origin: 640px 640px; }", []],
      ["rotate origin pct kill", pinHost, pinCss + " body { rotate: 15deg; transform-origin: 100% 100%; }", []],
      // P1.3: pseudo near-cover thresholds, scale/zoom/stretch/
      // halves aggregation, decor background bound.
      ["pseudo inset 17px kill", pinHost, pinCss + ' .x::after { content: ""; position: absolute; inset: 17px; }', []],
      ["pseudo inset 11pct kill", pinHost, pinCss + ' .x::after { content: ""; position: absolute; inset: 11%; }', []],
      ["pseudo 89vw kill", pinHost, pinCss + ' .x::after { content: ""; position: absolute; top: 0; left: 0; width: 89vw; height: 89vh; }', []],
      ["pseudo 299px kill", pinHost, pinCss + ' .x::after { content: ""; position: absolute; top: 0; left: 0; width: 299px; height: 299px; }', []],
      ["pseudo scale stack kill", pinHost, pinCss + ' .x::after { content: ""; position: absolute; top: 0; left: 0; width: 100px; height: 100px; transform: scale(1.9) scale(1.9) scale(1.9) scale(1.9); }', []],
      ["pseudo zoom kill", pinHost, pinCss + ' .x::after { content: ""; position: absolute; top: 0; left: 0; width: 100px; height: 100px; zoom: 9; }', []],
      ["pseudo stretch kill", pinHost, pinCss + ' .x::after { content: ""; position: absolute; top: 0; left: 0; width: stretch; height: stretch; }', []],
      ["pseudo halves kill", pinHost, pinCss + ' .x::before { content: ""; position: absolute; top: 0; left: 0; right: 0; height: 50%; } .x::after { content: ""; position: absolute; bottom: 0; left: 0; right: 0; height: 50%; }', []],
      ["decor opaque bg kill", pinHost, pinCss + ' .atlas-bg::before { content: ""; position: absolute; inset: 0; z-index: 2; background: #000; }', []],
      // P1.4: overflow+unit/grid size derivations, button subject.
      ["main overflow width vw kill", pinHost, pinCss + " main { overflow: hidden; width: 10vw; }", []],
      ["main overflow height vh kill", pinHost, pinCss + " main { overflow: hidden; height: 10vh; }", []],
      ["main overflow grid rows kill", pinHost, pinCss + " main { overflow: hidden; display: grid; grid-template-rows: 10px; }", []],
      ["main overflow grid auto rows kill", pinHost, pinCss + " main { overflow: hidden; display: grid; grid-auto-rows: 10px; }", []],
      ["button pointer-events kill", pinHost, pinCss + " button { pointer-events: none; }", []],
      ["pair-strip button pointer-events kill", pinHost, pinCss + ' [data-testid="pair-strip"] button { pointer-events: none; }', []],
      // Edge 7873965272 P1.1: margin chain, classed state
      // composition, bounded classed-ancestor box exemption.
      ["margin chain x6 kill", pinHost, pinCss + " body { margin-inline-start: 64px; } html { margin-inline-start: 64px; } main { margin-inline-start: 64px; } section { margin-inline-start: 64px; } .app { margin-inline-start: 64px; } .detective-bench { margin-inline-start: 64px; }", []],
      ["classed state fade composition kill", pinHost, pinCss + " .wrap:focus-within { opacity: .51; } body { filter: brightness(.51); }", []],
      ["classed state zoom composition kill", pinHost, pinCss + " .wrap:focus-within { zoom: 2; } body { zoom: 2; }", []],
      ["classed ancestor padding kill", pinHost, pinCss + " .x > div { padding: 9999px; }", []],
      ["classed ancestor border kill", pinHost, pinCss + " .x > div { border: 9999px solid red; }", []],
      ["classed ancestor universal padding kill", pinHost, pinCss + " .x > * { padding: 9999px; }", []],
      // P1.2: pseudo centre-cover geometry, matrix/aspect/
      // zoom scale, halves across bases, decor paint bound.
      ["pseudo inset 33px kill", pinHost, pinCss + ' .x::after { content: ""; position: absolute; inset: 33px; }', []],
      ["pseudo inset 21pct kill", pinHost, pinCss + ' .x::after { content: ""; position: absolute; inset: 21%; }', []],
      ["pseudo 79vw 79vh kill", pinHost, pinCss + ' .x::after { content: ""; position: absolute; top: 0; left: 0; width: 79vw; height: 79vh; }', []],
      ["pseudo 199px kill", pinHost, pinCss + ' .x::after { content: ""; position: absolute; top: 0; left: 0; width: 199px; height: 199px; }', []],
      ["pseudo halves height 39 kill", pinHost, pinCss + ' .x::before { content: ""; position: absolute; top: 0; left: 0; right: 0; height: 39%; } .x::after { content: ""; position: absolute; bottom: 0; left: 0; right: 0; height: 39%; }', []],
      ["pseudo halves left-right kill", pinHost, pinCss + ' .x::before { content: ""; position: absolute; top: 0; bottom: 0; left: 0; width: 39%; } .x::after { content: ""; position: absolute; top: 0; bottom: 0; right: 0; width: 39%; }', []],
      ["pseudo halves split-base kill", pinHost, pinCss + ' .x::before { content: ""; position: absolute; top: 0; left: 0; right: 0; height: 39%; } div.x::after { content: ""; position: absolute; bottom: 0; left: 0; right: 0; height: 39%; }', []],
      ["pseudo halves different-base kill", pinHost, pinCss + ' .x::before { content: ""; position: absolute; top: 0; left: 0; right: 0; height: 39%; } .y::after { content: ""; position: absolute; bottom: 0; left: 0; right: 0; height: 39%; }', []],
      ["pseudo matrix scale kill", pinHost, pinCss + ' .x::after { content: ""; position: absolute; top: 0; left: 0; width: 100px; height: 100px; transform: matrix(9, 0, 0, 9, 0, 0); }', []],
      ["pseudo inch mm kill", pinHost, pinCss + ' .x::after { content: ""; position: absolute; top: 0; left: 0; width: 2.1in; height: 53mm; }', []],
      ["pseudo aspect-ratio size kill", pinHost, pinCss + ' .x::after { content: ""; position: absolute; top: 0; left: 0; width: 199px; aspect-ratio: 1 / 1; }', []],
      ["pseudo zoom 199pct kill", pinHost, pinCss + ' .x::after { content: ""; position: absolute; top: 0; left: 0; width: 100px; height: 100px; zoom: 199%; }', []],
      ["decor gradient solid kill", pinHost, pinCss + ' .atlas-bg::before { content: ""; position: absolute; inset: 0; z-index: 2; background-image: linear-gradient(#000, #000); }', []],
      ["decor box-shadow inset kill", pinHost, pinCss + ' .atlas-bg::before { content: ""; position: absolute; inset: 0; z-index: 2; box-shadow: inset 0 0 0 9999px #000; }', []],
      ["decor rgba 49 kill", pinHost, pinCss + ' .atlas-bg::before { content: ""; position: absolute; inset: 0; z-index: 2; background: rgba(0, 0, 0, .49); }', []],
      ["decor var background kill", pinHost, pinCss + ' .atlas-bg::before { content: ""; position: absolute; inset: 0; z-index: 2; background: var(--x); }', []],
      ["decor halves kill", pinHost, pinCss + ' .atlas-bg::before { content: ""; position: absolute; top: 0; left: 0; right: 0; height: 39%; } .atlas-bg::after { content: ""; position: absolute; bottom: 0; left: 0; right: 0; height: 39%; }', []],
      // P1.3: overflow+size all-unit/aspect/flex/grid.
      ["main overflow width inch kill", pinHost, pinCss + " main { overflow: hidden; width: 1in; }", []],
      ["main overflow width cm kill", pinHost, pinCss + " main { overflow: hidden; width: 2.54cm; }", []],
      ["main overflow width pt kill", pinHost, pinCss + " main { overflow: hidden; width: 72pt; }", []],
      ["main overflow width ch kill", pinHost, pinCss + " main { overflow: hidden; width: 10ch; }", []],
      ["main overflow width cqw kill", pinHost, pinCss + " main { overflow: hidden; width: 10cqw; }", []],
      ["main overflow height inch kill", pinHost, pinCss + " main { overflow: hidden; height: 1in; }", []],
      ["main overflow width aspect kill", pinHost, pinCss + " main { overflow: hidden; width: 132px; aspect-ratio: 4 / 1; }", []],
      ["main overflow flex basis kill", pinHost, pinCss + " main { overflow: hidden; flex: 0 0 10px; }", []],
      ["main overflow grid inch kill", pinHost, pinCss + " main { overflow: hidden; display: grid; grid-template-columns: 1in; }", []],
      ["main overflow grid ch kill", pinHost, pinCss + " main { overflow: hidden; display: grid; grid-template-columns: 10ch; }", []],
      ["main overflow grid vw kill", pinHost, pinCss + " main { overflow: hidden; display: grid; grid-template-columns: 33vw; }", []],
      // P1.4: button/svg/video subject kills + spellings.
      ["button opacity kill", pinHost, pinCss + " button { opacity: 0; }", []],
      ["button display kill", pinHost, pinCss + " button { display: none; }", []],
      ["button visibility kill", pinHost, pinCss + " button { visibility: hidden; }", []],
      ["button interactivity kill", pinHost, pinCss + " button { interactivity: inert; }", []],
      ["button clip-path kill", pinHost, pinCss + " button { clip-path: inset(100%); }", []],
      ["button transform scale kill", pinHost, pinCss + " button { transform: scale(0); }", []],
      ["button zoom kill", pinHost, pinCss + " button { zoom: .1; }", []],
      ["svg display kill", pinHost, pinCss + " svg { display: none; }", []],
      ["svg opacity kill", pinHost, pinCss + " svg { opacity: 0; }", []],
      ["video opacity kill", pinHost, pinCss + " video { opacity: 0; }", []],
      ["is button pointer-events kill", pinHost, pinCss + " :is(button) { pointer-events: none; }", []],
      ["where button pointer-events kill", pinHost, pinCss + " :where(button) { pointer-events: none; }", []],
      ["type button pointer-events kill", pinHost, pinCss + ' [type="button"] { pointer-events: none; }', []],
      ["role button pointer-events kill", pinHost, pinCss + ' [role="button"] { pointer-events: none; }', []],
      // P1.5: animation keyframe fade on scanned subjects.
      ["body animation fade kill", pinHost, pinCss + " body { animation: x .1s forwards; } @keyframes x { to { opacity: 0; } }", []],
      ["pair-host animation fade kill", pinHost, pinCss + " .pair-host { animation: x .1s forwards; } @keyframes x { to { opacity: 0; } }", []],
      ["button animation fade kill", pinHost, pinCss + " button { animation: x .1s forwards; } @keyframes x { to { opacity: 0; } }", []],

      // Edge 7874388522 P1.1: control-subject prop parity + canvas.
      ["button zero size overflow kill", pinHost, pinCss + " button { width: 0; height: 0; overflow: hidden; }", []],
      ["button offscreen absolute kill", pinHost, pinCss + " button { position: absolute; left: -9999px; }", []],
    ] as [string, string, string, string[]][]) {
      if (focusLandingPin(h, c, o) === null) evading.push(name);
    }
    assert.deepEqual(evading, [], "every sabotage fixture reds the pin");
  });
});
