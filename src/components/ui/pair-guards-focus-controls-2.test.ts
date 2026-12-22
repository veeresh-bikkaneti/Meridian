import { describe, it } from "node:test";
import assert from "node:assert/strict";
import { readFileSync, readdirSync } from "node:fs";
import { join } from "node:path";
import ts from "typescript";
import { here, read } from "./pair-guards-css.test.ts";
import { focusLandingPin } from "./pair-guards-focus.test.ts";

describe("pair guards focus pin controls 2", () => {
  it("focus pin positive controls and caps 2/2", () => {
    const pinHost = 'export function PairHost() { return (<div ref={hostRef} role="group" tabIndex={-1} aria-label="Holmes and Watson" className="pair-host" data-testid="pair-host" />); }';
    const pinCss = ".pair-host:focus { outline: 3px solid currentColor; outline-offset: 2px; }";
    assert.equal(focusLandingPin(pinHost, pinCss), null, "sabotage base pins");
    const hostMut = (from: string, to: string) => pinHost.replace(from, to);
    const host = read("./pair-host.tsx");
    // Adjacent includes() pins run on comment-stripped printed
    // source (edge P2): a comment string cannot satisfy them.
    const hostCode = ts.createPrinter({ removeComments: true }).printFile(
      ts.createSourceFile("pair-host.tsx", host, ts.ScriptTarget.Latest, true, ts.ScriptKind.TSX));
    const close = hostCode.slice(hostCode.indexOf("const closeFilm"),
      hostCode.indexOf("const closeFilm") + 900);
    const unInert = close.indexOf('removeAttribute("inert")');
    const focus = close.indexOf("? hostRef : watchBtnRef).current?.focus()");
    assert.ok(unInert >= 0 && focus > unInert, "focus after un-inert, never into an inert subtree");
    // Close-after-flip (edge P1.1): at the question moment Watch
    // unmounts on the close re-render, so focus must land on the
    // surviving host region, never the just-unmounted Watch (focus
    // would fall to body) and never Hear (disabled while muted).
    // Source pin only: no DOM harness mounts the dark pair, so the
    // executed keyboard journey (activeElement !== body) remains
    // third-party proof, not claimed here.
    assert.ok(close.includes('displayMomentRef.current === "question" ? hostRef : watchBtnRef'),
      "close at question focuses surviving host region");
    assert.equal(focusLandingPin(pinHost, pinCss
      + ' .x::after { content: ""; position: absolute; inset: 1px; z-index: -1; pointer-events: none; }'
      + ' .y::after { content: ""; position: absolute; top: 0; left: 0; width: 100px; height: 100px; }'), null,
      "near-cover behind/non-interactive + small pseudo pin");
    // Edge 7873518988 controls: composed fade/zoom/box/origin
    // inside bounds, host box, small pseudo, decor gradient,
    // button pointer-events auto must not blanket-reject.
    assert.equal(focusLandingPin(pinHost, pinCss
      + " body { opacity: .8; filter: brightness(.8); padding: 16px; border: 2px solid red; }"
      + " main { zoom: 1.5; padding-top: 16px; }"
      + " body:focus-within { rotate: 5deg; transform-origin: 50% 50%; }"
      + " .pair-host { padding: 16px; border: 2px solid red; }"
      + ' [data-testid="pair-strip"] button { pointer-events: auto; }'), null,
      "bounded cross-fade/zoom/box/origin + host box + button auto pin");
    assert.equal(focusLandingPin(pinHost, pinCss
      + ' .x::after { content: ""; position: absolute; top: 0; left: 0; width: 150px; height: 150px; }'
      + ' .atlas-bg::before { content: ""; position: absolute; inset: 0; background-image: repeating-linear-gradient(0deg, red 0 1px, transparent 1px 76px); }'
      + " main { overflow: hidden; height: 132px; width: 50vw; }"), null,
      "small pseudo + decor gradient + 132px/50vw clip size pin");
    // Edge 7873965272 controls: bounded margin/fade/zoom
    // composition, classed-ancestor small box, button/svg
    // shipped shapes, benign keyframes must not blanket-reject.
    assert.equal(focusLandingPin(pinHost, pinCss
      + " body { margin-inline-start: 16px; } main { margin-inline-start: 16px; }"
      + " .wrap:focus-within { opacity: .8; } body { filter: brightness(.8); }"
      + " .x > div { padding: 12px 14px; border: 1px solid red; }"
      + " button { opacity: .55; transform: scale(0.965); } svg { display: block; }"
      + " body { animation: wobble 1s; } @keyframes wobble { to { transform: rotate(2deg); } }"), null,
      "bounded margin/fade/box + button/svg + benign animation pin");

    // Edge 7874388522 controls: bounded control/animation/pseudo/
    // classed shapes must not blanket-reject.
    assert.equal(focusLandingPin(pinHost, pinCss
      + " button { padding: 12px; margin: 0; position: absolute; top: 8px; right: 8px; font-size: 16px; }"
      + " svg { width: 24px; height: 24px; } canvas { opacity: 1; display: block; }"
      + " .wrap { animation: fadein .1s forwards; } @keyframes fadein { to { opacity: 1; } }"
      + ' .x::after { content: ""; position: absolute; top: 33px; left: 80px; width: 50px; height: 20px; }'
      + ' .atlas-bg::before { content: ""; position: absolute; inset: 0; border: 3px solid transparent; background: linear-gradient(transparent 99%, #000); }'
      + " .a:focus-within { margin-inline-start: 16px; } .b:focus-within { margin-inline-start: 16px; transform: scale(1.1); }"
      + " .wrap { margin-inline-start: 16px; overflow: hidden; width: 200px; aspect-ratio: 2 / 1; }"
      + " :root { --p: 12px; } .x > div { padding: var(--p); } html { font-size: 16px; }"), null,
      "bounded control/animation/pseudo/decor/classed shapes pin");
    // Edge 7874940972 controls: shipped pair-component/element/
    // cue shapes, resting-state-safe animations, small pseudo/
    // decor, small var/root-font, bounded control props pin.
    assert.equal(focusLandingPin(pinHost, pinCss
      + " .pair-host-caption { flex: 1 1 220px; margin: 0; font-size: 15px; }"
      + " .pair-host-hear { min-width: 44px; min-height: 44px; padding: 8px 14px; }"
      + " .pair-film-transcript summary { min-height: 44px; display: flex; }"
      + " .detective-host-holmes-hidden { opacity: 0; visibility: hidden; }"
      + " path { fill: #000; } video::cue { color: #fff; font-size: 16px; }"
      + " .wrap { opacity: 1; scale: 1; translate: 0 0; }"), null,
      "shipped pair-component/element/cue/plain shapes pin");
    assert.equal(focusLandingPin(pinHost, pinCss
      + " .wrap { animation: kfr .1s reverse forwards; }"
      + " @keyframes kfr { from { opacity: 1; } to { opacity: 0; } }"
      + " .still { animation: kfs .1s paused; }"
      + " @keyframes kfs { from { opacity: 1; } to { opacity: 0; } }"), null,
      "resting-frame-safe reverse/paused animations pin");
    assert.equal(focusLandingPin(pinHost, pinCss
      + ' .x::after { content: ""; position: absolute; right: 8px; bottom: 8px; width: 50px; height: 20px; }'
      + ' .atlas-bg::before { content: ""; position: absolute; inset: 0; z-index: 2; backdrop-filter: blur(2px); }'
      + " :root { --p: var(--q); --q: 12px; } .wrap { margin: var(--p); }"
      + " html { font-size: 100%; }"), null,
      "small pseudo/decor/var/root-font shapes pin");
    assert.equal(focusLandingPin(pinHost, pinCss
      + " button { flex: 1 1 auto; aspect-ratio: 1 / 1; letter-spacing: 0.04em;"
      + " text-indent: 0; position: absolute; left: 8px; top: 8px;"
      + " margin-left: 8px; padding-left: 8px; } svg { fill: #000; fill-opacity: 1; }"), null,
      "bounded control prop shapes pin");
    // Edge 7875488066 controls: bounded var/animation/subject/
    // pseudo shapes must not blanket-reject.
    assert.equal(focusLandingPin(pinHost, pinCss
      + " :root { --c: #111; --p: 12px; } .wrap { color: var(--c); margin: var(--p); }"
      + " * { font-size: 16px; } circle { r: 8px; cx: 12px; } ellipse { rx: 8px; }"
      + " button { -webkit-text-fill-color: currentColor; }"
      + " .pair-host-caption { max-height: 200px; overflow: hidden; }"
      + " details::details-content { display: block; }"), null,
      "bounded var/universal/geometry/text-fill/box/details shapes pin");
    assert.equal(focusLandingPin(pinHost, pinCss
      + " .wrap { animation: kfv .1s var(--d, normal) forwards; }"
      + " @keyframes kfv { from { opacity: 1; } to { opacity: 1; } }"), null,
      "var() animation component with safe fallback + safe resting frame pins");
    // Edge 7876067976 controls: bounded var chains, other-sheet/
    // conditional/selector-spelling shapes, small overlay/pseudo,
    // alpha/drawn/stroke shapes must not blanket-reject.
    assert.equal(focusLandingPin(pinHost, pinCss
      + " :root { --e: normal; --d: var(--e); --c: #111; --x: var(--c); }"
      + " .wrap { animation: kfc .1s var(--d) forwards; color: var(--x);"
      + " -webkit-text-fill-color: rgba(0,0,0,1); }"
      + " @keyframes kfc { from { opacity: 1; } to { opacity: 1; } }"
      + " circle { r: 8px; cx: 12px; } path { d: path('M0 0 L24 0'); stroke-width: 3; }"), null,
      "bounded var chain/geometry/drawn/stroke shapes pin");
    assert.equal(focusLandingPin(pinHost, pinCss
      + " .wrap:not(.x) { opacity: 1; } *.wrap { transform: translateY(-2px); }"
      + " .wrap:is(.inner) { font-size: 16px; } [class] { opacity: 1; }"
      + " :is(*) { font-size: 16px; } :where(html) { font-size: 16px; }"
      + ' .x::after { content: ""; position: absolute; left: 0; top: 0;'
      + " width: 50px; height: 20px; translate: 4px 2px; }"
      + " .overlay { position: fixed; top: 0; left: 0; width: 100px; height: 40px; background: #000; }",
      [".wrap { transform: translateY(-2px); scale: 1; width: 200px; height: 100px; font-size: 16px; }"
      + " @media (max-width: 9999px) { .wrap { opacity: 1; } }"]), null,
      "bounded cross-sheet/conditional/spelling/overlay shapes pin");
    // Composition with real ASCII boundaries still pins (the cure
    // enumerates values, it does not blanket-reject wrapping).
    assert.equal(focusLandingPin(
      hostMut('className="pair-host"', "className={`${`pair-host pair-host-${displayMoment}`} pair-host-still`}"), pinCss), null,
      "nested template with ASCII boundaries pins");
    assert.equal(focusLandingPin(
      hostMut('className="pair-host"', "className={`pair-host pair-host-${displayMoment}${true ? \" pair-host-still\" : \"\"}`}"), pinCss), null,
      "conditional suffix with ASCII boundary pins");
    assert.equal(focusLandingPin(
      hostMut('className="pair-host"', 'className={`pair-host${true && " pair-host-still"}`}'), pinCss), null,
      "provably-truthy && left pins (no falsy stringification possible)");
    // Edge 7860717351 P1.1 cap: 64 leaves under && plus the falsy
    // set exceeds the 64 cap and fails closed, never 65 values.
    let capTree = '"pair-host"';
    for (let i = 0; i < 6; i++) capTree = `c ? (${capTree}) : (${capTree})`;
    assert.notEqual(focusLandingPin(
      hostMut('className="pair-host"', "className={`pair-host ${flag && (" + capTree + ")}`}"), pinCss), null,
      "64-leaf && return exceeds cap, fails closed");
    assert.equal(focusLandingPin(pinHost, '@import "./other.css"; ' + pinCss,
      [".other { color: red; }"], ["a/main.css", "a/other.css"]), null,
      "relative @import resolving to a scanned sheet passes");
    assert.notEqual(focusLandingPin(pinHost, '@import "../other.css"; ' + pinCss,
      [".other { color: red; }"], ["main.css", "other.css"]), null,
      "@import escaping the scanned root fails closed");
    assert.ok(!close.includes("watchBtnRef.current?.focus()"),
      "no unconditional Watch focus that unmounts under it");
    assert.ok(hostCode.includes("autoSpeak={autoSpeak && !filmOpen}"),
      "clip auto-sound gated by filmOpen, dedup not burned unheard");
  });
});
