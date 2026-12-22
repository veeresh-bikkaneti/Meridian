import { describe, it } from "node:test";
import assert from "node:assert/strict";
import { readFileSync, readdirSync } from "node:fs";
import { join } from "node:path";
import ts from "typescript";
import { here, read } from "./pair-guards-css.test.ts";
import { focusLandingPin } from "./pair-guards-focus.test.ts";

describe("pair guards focus pin controls 1", () => {
  it("focus pin positive controls and caps 1/2", () => {
    const pinHost = 'export function PairHost() { return (<div ref={hostRef} role="group" tabIndex={-1} aria-label="Holmes and Watson" className="pair-host" data-testid="pair-host" />); }';
    const pinCss = ".pair-host:focus { outline: 3px solid currentColor; outline-offset: 2px; }";
    assert.equal(focusLandingPin(pinHost, pinCss), null, "sabotage base pins");
    const hostMut = (from: string, to: string) => pinHost.replace(from, to);
    // Offscreen-family positive controls: shipped shapes still pin.
    assert.equal(focusLandingPin(pinHost, pinCss
      + " .pair-host { margin-top: 16px; } [data-testid=\"pair-strip\"] .pair-host { margin-top: 4px; }"), null,
      "shipped small positive margins pin");
    assert.equal(focusLandingPin(pinHost, pinCss
      + " .pair-host { margin: 0 auto; position: relative; z-index: 0; left: auto; top: 0; }"), null,
      "margin auto / relative / z-index 0 / zero offsets pin");
    assert.equal(focusLandingPin(pinHost, pinCss
      + ' .detective-staging-on article[aria-label^="Clue"] { margin-right: 118px; }'), null,
      "non-div element rule cannot match the host div");
    assert.equal(focusLandingPin(pinHost, pinCss
      + " .pair-host { inline-size: auto; block-size: auto; max-inline-size: none; max-block-size: none; }"), null,
      "logical size auto/none pin (same value logic as width/height)");
    // Edge 7870028597 P1.1 controls: :has-first must not blanket-
    // reject shipped shapes — a classed :has rule with a non-kill
    // declaration pins, and :is/:where/:not stay after the
    // class/id exemption (shipped .site-header-nav:not(...)
    // display:none is not a host kill).
    assert.equal(focusLandingPin(pinHost, pinCss
      + ' .home-v5 .hv5-hero:has([data-testid="map-mode-popover"]) { border: 2px solid red; }'), null,
      "shipped classed :has non-kill rule pins");
    assert.equal(focusLandingPin(pinHost, pinCss
      + " .site-header-nav:not(.site-header-panel) { display: none; }"), null,
      "shipped classed :not display none pins (not :has-first)");
    // Edge 7870272726 controls: composition/strip must not
    // blanket-reject nested or @scope rules naming other classes.
    assert.equal(focusLandingPin(pinHost, pinCss
      + " .wrapper { .other { opacity: 0; } } @scope (.wrapper) { .other { opacity: 0; } }"), null,
      "nested/@scope other-class rules pin");
    // Edge 7870560831 controls: quote-aware strip / implicit-
    // @scope inheritance must not blanket-reject other classes.
    assert.equal(focusLandingPin(pinHost, pinCss
      + ' .foo:is([aria-label="("]) { opacity: 0; }'), null,
      "classed :is quoted-paren other-class rule pins");
    assert.equal(focusLandingPin(pinHost, pinCss
      + " .wrapper { @scope { .other { opacity: 0; } } }"), null,
      "implicit @scope other-class rule pins");
    // Edge 7870894202 controls: escaping re-emission must not
    // blanket-reject other classes carrying quoted delimiters.
    assert.equal(focusLandingPin(pinHost, pinCss
      + " .foo:is([aria-label='a\" (']) { opacity: 0; }"), null,
      "classed :is quoted-quote other-class rule pins");
    // Edge 7871440920 controls: nth-of without :has, shipped body
    // scroll-lock (overflow alone, no small size), interactivity
    // auto, small vendor logical margin, classed bench overflow,
    // and inline-size containment must not blanket-reject.
    assert.equal(focusLandingPin(pinHost, pinCss
      + " article:nth-child(1 of .foo) { opacity: 0; }"), null,
      "nth-child of other-class rule pins");
    assert.equal(focusLandingPin(pinHost, pinCss
      + " body:has(.home-v5) { overflow-x: clip; }"), null,
      "shipped body scroll-lock pins (overflow alone)");
    assert.equal(focusLandingPin(pinHost, pinCss
      + " body:has(.why-learn-screen) { overflow-x: clip; } .error-screen-actions > * { width: 100%; }"), null,
      "shipped why-learn scroll-lock + classed size pin (named exemption)");
    assert.equal(focusLandingPin(pinHost, pinCss
      + " .pair-host { interactivity: auto; container-type: inline-size; }"), null,
      "interactivity auto / inline-size containment pin");
    assert.equal(focusLandingPin(pinHost, pinCss
      + " div { -webkit-margin-start: 16px; -moz-margin-before: 0; }"), null,
      "small vendor logical margins pin");
    assert.equal(focusLandingPin(pinHost, pinCss
      + " .detective-bench { height: 132px; overflow: hidden; }"), null,
      "shipped classed bench overflow+height pins");
    // Edge 7871761183 controls: container shorthand inline-size,
    // -webkit-opacity 1, vendor logical auto, and overflow with
    // only content-sized (auto) height must not blanket-reject.
    assert.equal(focusLandingPin(pinHost, pinCss
      + " .pair-host { container: foo / inline-size; -webkit-opacity: 1; }"), null,
      "container inline-size shorthand / -webkit-opacity 1 pin");
    assert.equal(focusLandingPin(pinHost, pinCss
      + " div { -webkit-logical-height: auto; -webkit-max-logical-width: none; }"), null,
      "vendor logical auto/none pin");
    assert.equal(focusLandingPin(pinHost, pinCss
      + " div { overflow: hidden; height: auto; aspect-ratio: auto; }"), null,
      "overflow with content-sized height pins (no definite size)");
    // Edge 7872211370 controls: content-sized shorthand/auto
    // tracks, mask-box none, shipped focus-within shapes, and
    // shipped pseudo shapes must not blanket-reject.
    assert.equal(focusLandingPin(pinHost, pinCss
      + " div { overflow: hidden; flex: none; grid: none; grid-auto-rows: auto; grid-auto-columns: minmax(0, 1fr); }"), null,
      "overflow with flex/grid none + auto tracks pins");
    assert.equal(focusLandingPin(pinHost, pinCss
      + " div { overflow: hidden; flex: auto; grid: 1fr / 1fr; }"), null,
      "overflow with flex auto + fr grid pins");
    assert.equal(focusLandingPin(pinHost, pinCss
      + " .pair-host { -webkit-mask-box-image: none; -webkit-mask-box-image-source: none; }"), null,
      "mask-box none pins");
    assert.equal(focusLandingPin(pinHost, pinCss
      + " .board-card:focus-within { transform: translateY(-2px); }"
      + " .why-learn-card:focus-within { outline: 3px solid var(--atlas-ink); outline-offset: 3px; }"), null,
      "shipped focus-within lift/ring shapes pin");
    assert.equal(focusLandingPin(pinHost, pinCss
      + ' .mode-screen::before { content: ""; position: fixed; inset: 0; z-index: -1; pointer-events: none; background: red; }'
      + ' .hv5-stretch::after { content: ""; position: absolute; inset: 0; border: 3px solid transparent; }'), null,
      "shipped behind/non-interactive + classed pseudo shapes pin");
    // Edge 7872625058 controls: bounded state shapes, named
    // shipped decor, and plain shipped ancestor shapes pin.
    assert.equal(focusLandingPin(pinHost, pinCss
      + " .board-card:hover, .board-card:focus-within { transform: translateY(-2px) rotateX(1.2deg) rotateY(-1.2deg); }"
      + " .atlas-card:hover { translate: 0 -4px; }"
      + " .atlas-card:hover .atlas-card-icon { transform: rotate(-12deg) scale(1.12); }"
      + " .home-v5 .hv5-btn:active { transform: scale(0.965); }"
      + " .atlas-btn-brass:hover { translate: 0 -2px; filter: brightness(1.07); color: var(--atlas-brass); }"), null,
      "shipped bounded hover/active lift/press shapes pin");
    assert.equal(focusLandingPin(pinHost, pinCss
      + ' .atlas-bg::before { content: ""; position: absolute; inset: 0; }'
      + ' .atlas-bg::after { content: ""; position: absolute; inset: 0; }'
      + ' .home-v5 .hv5-stretch::after { content: ""; position: absolute; inset: 0; border: 3px solid transparent; }'
      + ' .why-learn-screen::after { content: ""; position: absolute; inset: 0; z-index: -1; pointer-events: none; }'), null,
      "named shipped-decor + behind pseudo shapes pin");
    assert.equal(focusLandingPin(pinHost, pinCss
      + " html, body { height: 100%; } body { margin: 0; color: var(--fg); }"
      + " .detective-bench { position: relative; height: 132px; overflow: hidden; }"
      + " body { contain: layout style; content-visibility: auto; visibility: visible; }"), null,
      "shipped plain ancestor shapes pin");
    // Edge 7873089689 controls: aggregate-bounded chain, plain
    // shipped shapes, decor bound, scale(0.9) inclusive bound.
    assert.equal(focusLandingPin(pinHost, pinCss
      + " body:focus-within { rotate: 5deg; } main:focus-within { rotate: 5deg; }"
      + " body { opacity: .8; } main { opacity: .8; }"
      + " .board-card:hover { transform: scale(0.9); }"), null,
      "bounded ancestor chain + scale(0.9) inclusive bound pin");
    assert.equal(focusLandingPin(pinHost, pinCss
      + " main { overflow: hidden; height: 132px; }"
      + " body { zoom: 1.5; padding: 16px; border: 2px solid red; pointer-events: auto; }"
      + " section { opacity: 1; } div.app { opacity: 1; }"
      + " body:focus-within { rotate: 5deg; transform-origin: 50% 50%; }"), null,
      "plain ancestor shipped shapes pin (132px clip height, bounded box)");
  });
});
