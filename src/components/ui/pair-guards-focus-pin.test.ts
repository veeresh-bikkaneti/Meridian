import { describe, it } from "node:test";
import assert from "node:assert/strict";
import { readFileSync, readdirSync } from "node:fs";
import { join } from "node:path";
import ts from "typescript";
import { here, read } from "./pair-guards-css.test.ts";
import { focusLandingPin } from "./pair-guards-focus.test.ts";

describe("pair guards focus pin", () => {
  it("film close un-inerts before returning focus to Watch (fixtures 1/3)", () => {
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
    // Named landing (edge/opera P1.1): aria-label on a role-less div
    // is prohibited naming (generic role), so the SR announcement on
    // close-after-flip landing is unreliable. role="group" (not
    // region: no landmark) makes the name announceable; :focus (not
    // only :focus-visible) rings the programmatic landing. Pin
    // hardened per edge P1.2: AST co-location + parsed CSS outline,
    // not whole-file string presence (see focusLandingPin).
    const css = read("../../game/loop/detective/detective.css");
    const srcRoot = join(here, "../..");
    const otherRels = (readdirSync(srcRoot, { recursive: true }) as string[])
      .filter((rel) => /\.css$/.test(rel) && !rel.endsWith("detective/detective.css"));
    const otherCss = otherRels.map((rel) => readFileSync(join(srcRoot, rel), "utf8"));
    assert.ok(otherCss.length >= 20, `all other stylesheets scanned (${otherCss.length})`);
    assert.equal(focusLandingPin(host, css, otherCss,
      ["game/loop/detective/detective.css", ...otherRels]), null,
      "smoke pin: one returned div binds ref/role/label/tabIndex/pair-host, visible unconditional :focus outline, no enumerated kill rule (see focusLandingPin doc) in any stylesheet");
    // Committed sabotage fixtures (edge 7858702006 P1.2): every
    // cured evasion class must turn the pin red.
    const pinHost = 'export function PairHost() { return (<div ref={hostRef} role="group" tabIndex={-1} aria-label="Holmes and Watson" className="pair-host" data-testid="pair-host" />); }';
    const pinCss = ".pair-host:focus { outline: 3px solid currentColor; outline-offset: 2px; }";
    assert.equal(focusLandingPin(pinHost, pinCss), null, "sabotage base pins");
    const hostMut = (from: string, to: string) => pinHost.replace(from, to);
    const evading: string[] = [];
    for (const [name, h, c, o] of [
      ["transparent outline", pinHost, ".pair-host:focus { outline: 3px solid transparent; }", []],
      ["transparent outline-color", pinHost, pinCss + " .pair-host:focus { outline-color: transparent; }", []],
      ["alpha-0 outline-color", pinHost, pinCss + " .pair-host { outline-color: rgba(0,0,0,0); }", []],
      ["transparent color", pinHost, pinCss + " .pair-host { color: transparent; }", []],
      ["huge outline-offset", pinHost, pinCss + " .pair-host:focus { outline-offset: 9999px; }", []],
      ["visibility kill", pinHost, pinCss + " .pair-host { visibility: hidden; }", []],
      ["opacity kill", pinHost, pinCss + " .pair-host { opacity: 0; }", []],
      ["display kill", pinHost, pinCss + " .pair-host { display: none; }", []],
      ["all:unset", pinHost, pinCss + " .pair-host:focus { all: unset; }", []],
      ["nested @media kill", pinHost, pinCss + " @media (min-width: 1px) { .pair-host:focus { outline: none; } }", []],
      ["nested & kill", pinHost, pinCss + " .pair-host { &:focus { outline: none; } }", []],
      [":focus-visible kill", pinHost, pinCss + " .pair-host:focus-visible { outline: none; }", []],
      ["related-selector kill", pinHost, pinCss + " body div.pair-host { outline: none; }", []],
      ["broad-selector kill", pinHost, pinCss + " div:focus { outline: none; }", []],
      ["other-stylesheet kill", pinHost, pinCss, [".pair-host { opacity: 0; }"]],
      ["dead bound element", "function Dead() { return (<div ref={hostRef} role=\"group\" tabIndex={-1} aria-label=\"Holmes and Watson\" className=\"pair-host\" />); } export function PairHost() { return null; }", pinCss, []],
      ["hidden attr", hostMut('data-testid="pair-host"', "hidden"), pinCss, []],
      ["aria-hidden attr", hostMut('data-testid="pair-host"', 'aria-hidden="true"'), pinCss, []],
      ["inert attr", hostMut('data-testid="pair-host"', "inert"), pinCss, []],
      ["inline style", hostMut('data-testid="pair-host"', 'style={{ opacity: 0 }}'), pinCss, []],
      ["id attr", hostMut('data-testid="pair-host"', 'id="host"'), pinCss, []],
      ["custom component", hostMut("<div ", "<PairDiv "), pinCss, []],
      ["className template boundary", hostMut('className="pair-host"', "className={`pair-host${displayMoment}`}"), pinCss, []],
      ["className evil token", hostMut('className="pair-host"', 'className="pair-host sr-only"'), pinCss, []],
      ["className evil substitution", hostMut('className="pair-host"', "className={`pair-host ${evil}`}"), pinCss, []],
      ["comment-only label", hostMut('aria-label="Holmes and Watson"', 'aria-label="Other"') + " /* aria-label=\"Holmes and Watson\" role=\"group\" */", pinCss, []],
      // Edge 7859127509 P1.2: HTML element/attribute names are
      // case-insensitive, so uppercase selector kills match the host.
      ["uppercase DIV kill", pinHost, pinCss + " DIV { outline: none; }", []],
      ["uppercase DATA-TESTID kill", pinHost, pinCss + " [DATA-TESTID=\"pair-host\"] { outline: none; }", []],
      ["uppercase CLASS~= kill", pinHost, pinCss + " [CLASS~=\"pair-host\"] { opacity: 0; }", []],
      ["uppercase ARIA-LABEL kill", pinHost, pinCss + " [ARIA-LABEL=\"Holmes and Watson\"] { display: none; }", []],
      ["uppercase ROLE kill", pinHost, pinCss + " [ROLE=\"group\"] { visibility: hidden; }", []],
      ["namespaced DIV kill", pinHost, pinCss + " *|DIV { outline: none; }", []],
      // P2 visibility kills, cured cheaply fail-closed.
      ["clip-path kill", pinHost, pinCss + " .pair-host { clip-path: inset(50%); }", []],
      ["transform scale kill", pinHost, pinCss + " .pair-host { transform: scale(0); }", []],
      ["transform translate kill", pinHost, pinCss + " .pair-host { transform: translateX(-9999px); }", []],
      ["filter opacity kill", pinHost, pinCss + " .pair-host { filter: opacity(0); }", []],
      ["translate kill", pinHost, pinCss + " .pair-host { translate: -9999px 0; }", []],
      ["scale kill", pinHost, pinCss + " .pair-host { scale: 0; }", []],
      ["zoom kill", pinHost, pinCss + " .pair-host { zoom: 0.01; }", []],
      ["zero width kill", pinHost, pinCss + " .pair-host { width: 0; }", []],
      ["zero height kill", pinHost, pinCss + " .pair-host { height: 0; }", []],
      ["mask kill", pinHost, pinCss + " .pair-host { mask-image: linear-gradient(transparent, transparent); }", []],
      ["opacity 1% kill", pinHost, pinCss + " .pair-host { opacity: 0.01; }", []],
      ["external @import kill", pinHost, "@import url(\"https://evil.example/x.css\"); " + pinCss, []],
      ["className || left evil token", hostMut('className="pair-host"', 'className={"sr-only" || "pair-host"}'), pinCss, []],
      ["className || left identifier", hostMut('className="pair-host"', 'className={evil || "pair-host"}'), pinCss, []],
      // Edge 7859365437 P1.2: @import regex evasions + unbound
      // pair-host-foo token (each measured evading the parent pin).
      ["@import no-space https", pinHost, '@import"https://evil.example/x.css"; ' + pinCss, []],
      ["@import comment url https", pinHost, "@import/**/url(https://evil.example/x.css); " + pinCss, []],
      ["@import data uri", pinHost, '@import "data:text/css,.pair-host{opacity:0}"; ' + pinCss, []],
      ["@import absolute path", pinHost, '@import "/evil.css"; ' + pinCss, []],
      ["@import parent escape", pinHost, '@import "../evil.css"; ' + pinCss, []],
      ["@import bare internal", pinHost, '@import "evil.css"; ' + pinCss, []],
      ["@import relative unscanned", pinHost, '@import "./evil.css"; ' + pinCss, []],
      ["@import protocol-relative no-space", pinHost, '@import"//evil.example/x.css"; ' + pinCss, []],
      ["pair-host-foo token", hostMut('className="pair-host"', 'className="pair-host pair-host-foo"'), pinCss, []],
      // P2 cheap fail-closed: rotate/legacy clip/contain/
      // mask-border + threshold near-misses (evaded parent pin).
      ["rotate kill", pinHost, pinCss + " .pair-host { rotate: 180deg; }", []],
      ["legacy clip kill", pinHost, pinCss + " .pair-host { clip: rect(0 0 0 0); }", []],
      ["contain strict kill", pinHost, pinCss + " .pair-host { contain: strict; }", []],
      ["mask-border kill", pinHost, pinCss + " .pair-host { mask-border-source: linear-gradient(transparent, transparent); }", []],
      ["opacity 6% kill", pinHost, pinCss + " .pair-host { opacity: 0.06; }", []],
      ["zoom 0.5 kill", pinHost, pinCss + " .pair-host { zoom: 0.5; }", []],
      ["outline 0.01px kill", pinHost, pinCss + " .pair-host:focus { outline-width: 0.01px; }", []],
      // QA families already red on parent pin; pinned as regressions.
      ["class~= PAIR-HOST i kill", pinHost, pinCss + ' [class~="PAIR-HOST" i] { opacity: 0; }', []],
      [":has focus kill", pinHost, pinCss + " div:has(> .pair-host-figures):focus { outline: none; }", []],
      [":not focus kill", pinHost, pinCss + " div:not(.other):focus { outline: none; }", []],
      ["attr operator kill", pinHost, pinCss + ' [class^="pair-"] { opacity: 0; }', []],
      ["escaped class kill", pinHost, pinCss + " .pair\\-host { opacity: 0; }", []],
      // Edge 7859812400 P1.1: the displayMoment template fragment
      // pair-host- was a bound token but not a suspect class, so a
      // literal fragment class smuggled an unscanned kill rule.
      ["literal pair-host- fragment token", hostMut('className="pair-host"', 'className="pair-host pair-host-"'), pinCss + " .pair-host- { opacity: 0; }", []],
      ["pair-host- fragment class kill", pinHost, pinCss + " .pair-host- { opacity: 0; }", []],
      ["template pair-host- fragment token", hostMut('className="pair-host"', "className={`pair-host pair-host-`}"), pinCss, []],
      // P2 cheap fail-closed (each measured evading the parent pin).
      ["alpha 0.01 outline-color", pinHost, pinCss + " .pair-host { outline-color: rgba(0,0,0,0.01); }", []],
      ["alpha 0.01 outline shorthand", pinHost, ".pair-host:focus { outline: 3px solid rgba(0,0,0,0.01); }", []],
      ["alpha 0.01 color", pinHost, pinCss + " .pair-host { color: rgba(0,0,0,0.01); }", []],
      ["em outline-width", pinHost, pinCss + " .pair-host:focus { outline-width: 0.1em; }", []],
      ["rem outline-width", pinHost, pinCss + " .pair-host:focus { outline-width: 0.1rem; }", []],
      ["em outline-offset", pinHost, pinCss + " .pair-host:focus { outline-offset: 1em; }", []],
      ["overflow hidden 1px clip", pinHost, pinCss + " .pair-host { overflow: hidden; width: 1px; height: 1px; }", []],
      ["1px max-width", pinHost, pinCss + " .pair-host { max-width: 1px; }", []],
      ["escaped @import keyword (already red on parent)", pinHost, '@\\69mport "https://evil.example/x.css"; ' + pinCss, []],
      // Edge 7860212971 P1.1: fragment strip checked endsWith only,
      // so a glued prefix/suffix smuggled an unscanned class.
      ["fragment glued prefix token", hostMut('className="pair-host"', "className={`pair-host pair-hostpair-host-${displayMoment}`}"), pinCss + " .pair-hostpair-host-open { opacity: 0; }", []],
      ["fragment glued suffix token", hostMut('className="pair-host"', "className={`pair-host pair-host-${displayMoment}pair-host`}"), pinCss + " .pair-host-openpair-host { opacity: 0; }", []],
      // Edge 7860212971 P1.2: unparsed outline var() exception
      // accepted any length >0, widthTooThin never applied.
      ["unparsed outline 0.01px var kill", pinHost, pinCss + " .pair-host:focus { outline: 0.01px solid var(--c); }", []],
      ["unparsed outline 0.1em var kill", pinHost, pinCss + " .pair-host:focus { outline: 0.1em solid var(--c); }", []],
      // Edge 7860461820 P1.1: composition adjacency — a wrapped
      // template glued outside its substitution flattened to bound
      // fragments, smuggling one unscanned glued token.
      ["nested template glued suffix", hostMut('className="pair-host"', "className={`${`pair-host pair-host-${displayMoment}`}pair-host`}"), pinCss + " .pair-host-openpair-host { opacity: 0; }", []],
      ["nested template glued prefix", hostMut('className="pair-host"', "className={`pair-host${`pair-host-${displayMoment}`}`}"), pinCss + " .pair-hostpair-host-open { opacity: 0; }", []],
      ["conditional template glued suffix", hostMut('className="pair-host"', "className={`${displayMoment ? `pair-host pair-host-${displayMoment}` : \"pair-host\"}pair-host`}"), pinCss + " .pair-host-openpair-host { opacity: 0; }", []],
      ["paren template glued suffix", hostMut('className="pair-host"', "className={`${(`pair-host pair-host-${displayMoment}`)}pair-host`}"), pinCss + " .pair-host-openpair-host { opacity: 0; }", []],
      ["|| template glued suffix", hostMut('className="pair-host"', "className={`${`pair-host pair-host-${displayMoment}` || \"pair-host\"}pair-host`}"), pinCss + " .pair-host-openpair-host { opacity: 0; }", []],
      ["&& template glued suffix", hostMut('className="pair-host"', "className={`${true && `pair-host pair-host-${displayMoment}`}pair-host`}"), pinCss + " .pair-host-openpair-host { opacity: 0; }", []],
      // JS \s splits NBSP/VT/U+2028; HTML class tokens split only
      // on ASCII whitespace, so these are one glued browser token.
      ["NBSP fragment boundary", hostMut('className="pair-host"', "className={`pair-host\\u00A0pair-host-${displayMoment}`}"), pinCss, []],
      ["VT fragment boundary", hostMut('className="pair-host"', "className={`pair-host\\u000Bpair-host-${displayMoment}`}"), pinCss, []],
      ["U+2028 fragment boundary", hostMut('className="pair-host"', "className={`pair-host\\u2028pair-host-${displayMoment}`}"), pinCss, []],
      ["NBSP literal token glue", hostMut('className="pair-host"', 'className={"pair-host\\u00A0pair-host-still"}'), pinCss, []],
      // Edge 7860717351 P1.1: `a && b` returns a when falsy, and
      // inside a template that falsy left stringifies ("false",
      // "null", ...) — enumerating only "" + right missed it.
      ["&& bool-var glued falsy", hostMut('className="pair-host"', 'className={`pair-host${speaking && " pair-host-still"}`}'), pinCss + " .pair-hostfalse { opacity: 0; }", []],
      ["&& bool-var spaced falsy kill", hostMut('className="pair-host"', 'className={`pair-host ${flag && "pair-host-still"}`}'), pinCss + " .false { opacity: 0; }", []],
      ["&& unknown-call spaced falsy kill", hostMut('className="pair-host"', 'className={`pair-host ${ready() && "pair-host-still"}`}'), pinCss + " .false { opacity: 0; }", []],
      ["&& negated glued falsy", hostMut('className="pair-host"', 'className={`pair-host${!speaking && " pair-host-still"}`}'), pinCss + " .pair-hostfalse { opacity: 0; }", []],
      ["&& null literal spaced falsy", hostMut('className="pair-host"', 'className={`pair-host ${null && "pair-host-still"}`}'), pinCss + " .null { opacity: 0; }", []],
      ["&& zero literal glued falsy", hostMut('className="pair-host"', 'className={`pair-host${0 && " pair-host-still"}`}'), pinCss + " .pair-host0 { opacity: 0; }", []],
      ["&& document.all spaced falsy", hostMut('className="pair-host"', 'className={`pair-host ${document.all && "pair-host-still"}`}'), pinCss, []],
      // Edge 7869428066 P1.3: offscreen positioning family evaded
      // killProps entirely; every member must red the pin.
      ["offscreen fixed left/top", pinHost, pinCss + " .pair-host { position: fixed; left: -9999px; top: -9999px; }", []],
      ["offscreen inset shorthand", pinHost, pinCss + " .pair-host { inset: auto auto auto -9999px; }", []],
      ["offscreen margin-left", pinHost, pinCss + " .pair-host { margin-left: -9999px; }", []],
      ["position absolute alone", pinHost, pinCss + " .pair-host { position: absolute; }", []],
      ["position sticky alone", pinHost, pinCss + " .pair-host { position: sticky; }", []],
      ["right offset", pinHost, pinCss + " .pair-host { position: relative; right: -9999px; }", []],
      ["bottom offset", pinHost, pinCss + " .pair-host { position: relative; bottom: 9999px; }", []],
      ["inset-inline-start offset", pinHost, pinCss + " .pair-host { inset-inline-start: -9999px; }", []],
      ["inset-block offset", pinHost, pinCss + " .pair-host { inset-block: -9999px 0; }", []],
      ["margin shorthand negative", pinHost, pinCss + " .pair-host { margin: 0 0 0 -9999px; }", []],
      ["margin-top huge positive", pinHost, pinCss + " .pair-host { margin-top: 9999px; }", []],
      ["margin-inline negative", pinHost, pinCss + " .pair-host { margin-inline: -9999px; }", []],
      ["margin-block-end huge", pinHost, pinCss + " .pair-host { margin-block-end: 9999px; }", []],
      ["margin percentage push", pinHost, pinCss + " .pair-host { margin-left: 200%; }", []],
      ["margin em push", pinHost, pinCss + " .pair-host { margin-left: 999em; }", []],
      ["z-index negative relative", pinHost, pinCss + " .pair-host { position: relative; z-index: -9999; }", []],
      ["left var() unparsed", pinHost, pinCss + " .pair-host { left: var(--x); }", []],
      ["margin-left var() unparsed", pinHost, pinCss + " .pair-host { margin-left: var(--x); }", []],
      ["position var() unparsed", pinHost, pinCss + " .pair-host { position: var(--x); }", []],
      ["z-index var() unparsed", pinHost, pinCss + " .pair-host { z-index: var(--x); }", []],
      ["div aria-label margin kill", pinHost, pinCss + ' div[aria-label="Holmes and Watson"] { margin-left: -9999px; }', []],
      // Edge 7869739172 P1.1: cure-introduced non-div exemption ran
      // before the :is/:where/:has/:not suspect check, so an
      // ancestor rule keyed on the host evaded (selectorText drops
      // pseudo arguments, so body:has(.pair-host) is "body:has").
      ["body:has host offscreen kill", pinHost, pinCss + " body:has(.pair-host) { position: fixed; left: -9999px; }", []],
      ["main:has host margin kill", pinHost, pinCss + " main:has(.pair-host) { margin-left: -9999px; }", []],
      ["article:has host opacity kill", pinHost, pinCss + " article:has(.pair-host) { opacity: 0; }", []],
      ["article:is host opacity kill", pinHost, pinCss + " article:is(.pair-host) { opacity: 0; }", []],
      ["article:not host opacity kill", pinHost, pinCss + " article:not(.other) { opacity: 0; }", []],
      // Edge 7869739172 P1.2: logical size equivalents of
      // width/height/max-* were not in killProps at all.
      ["logical size zero kill", pinHost, pinCss + " .pair-host { inline-size: 0; block-size: 0; }", []],
      ["logical max-size zero kill", pinHost, pinCss + " .pair-host { max-inline-size: 0; max-block-size: 0; }", []],
      ["logical size var() unparsed", pinHost, pinCss + " .pair-host { inline-size: var(--x); }", []],
      // Edge 7870028597 P1.1: class/id exemption ran before the
      // pseudo check, so class/id-qualified :has ancestor kills
      // evaded; real wrappers carry class/id. :has (only) is
      // suspect before every exemption — the subject is an
      // ancestor keyed on the host, identity proves nothing.
      // selectorText now recurses into pseudo arguments, so a
      // :has nested in :where is visible too.
      ["body class :has host opacity kill", pinHost, pinCss + " body.foo:has(.pair-host) { opacity: 0; }", []],
      ["wrapper class :has host opacity kill", pinHost, pinCss + " .wrapper:has(.pair-host) { opacity: 0; }", []],
      ["app id :has host opacity kill", pinHost, pinCss + " #app:has(.pair-host) { opacity: 0; }", []],
      ["main id :has host offscreen kill", pinHost, pinCss + " main#app:has(.pair-host) { position: fixed; left: -9999px; }", []],
      ["where nested :has host opacity kill", pinHost, pinCss + " .foo:where(:has(.pair-host)) { opacity: 0; }", []],
      // Edge 7870028597 P1.2: :has in a non-last compound was
      // ignored (only the last compound was inspected) — same
      // host-keyed ancestor kill, one combinator later.
      ["body:has article opacity kill", pinHost, pinCss + " body:has(.pair-host) article { opacity: 0; }", []],
      ["body:has child main opacity kill", pinHost, pinCss + " body:has(.pair-host) > main { opacity: 0; }", []],
      ["main:has section opacity kill", pinHost, pinCss + " main:has(.pair-host) section { opacity: 0; }", []],
      // Edge 7870272726 P1.1: single-pass pseudo-strip left a
      // sibling class/id at depth >=2 to earn the exemption.
      ["depth2 is-where sibling class opacity kill", pinHost, pinCss + " div:is(:where(div), .foo) { opacity: 0; }", []],
      ["depth2 is-where host sibling class opacity kill", pinHost, pinCss + " :is(:where(.pair-host), .foo) { opacity: 0; }", []],
      ["depth2 article is-where host opacity kill", pinHost, pinCss + " article:is(:where(.pair-host), .foo) { opacity: 0; }", []],
      ["depth2 is not sibling class opacity kill", pinHost, pinCss + " div:is(.foo, :not(.bar)) { opacity: 0; }", []],
      // Edge 7870272726 P1.2: nesting/@scope split — parser never
      // composed the parent :has ancestor with the nested rule.
      ["nested body:has article opacity kill", pinHost, pinCss + " body:has(.pair-host) { article { opacity: 0; } }", []],
      ["scope body:has article opacity kill", pinHost, pinCss + " @scope (body:has(.pair-host)) { article { opacity: 0; } }", []],
      // Edge 7870560831 P1.1: fixed-point pseudo-strip was
      // quote-blind — a quoted paren pair hid a sibling class/id
      // inside the strip span, earning the exemption. Class/id
      // extraction must see only outside brackets+quotes.
      ["quoted-paren not sibling class opacity kill", pinHost, pinCss + ' div:not([data-x=") .foo ("]) { opacity: 0; }', []],
      ["quoted-paren is sibling class opacity kill", pinHost, pinCss + ' div:is(div, [aria-label=") .foo ("]) { opacity: 0; }', []],
      ["quoted-paren is class-first opacity kill", pinHost, pinCss + ' div:is(.foo, [aria-label="("], div) { opacity: 0; }', []],
      ["quoted-paren not sibling id opacity kill", pinHost, pinCss + ' div:not([data-x=") #foo ("]) { opacity: 0; }', []],
      ["quoted-paren where sibling class opacity kill", pinHost, pinCss + ' div:where(div, [aria-label=") .foo ("]) { opacity: 0; }', []],
      ["quoted-paren article is host opacity kill", pinHost, pinCss + ' article:is(.pair-host, [aria-label="("], article) { opacity: 0; }', []],
      ["quoted-paren single-quote sibling class opacity kill", pinHost, pinCss + " div:not([data-x=') .foo (']) { opacity: 0; }", []],
      ["quoted class in attr value opacity kill", pinHost, pinCss + ' div[data-x=".foo"] { opacity: 0; }', []],
      // Edge 7870560831 P1.2: implicit @scope (empty scopeStart)
      // composed to zero selectors, dropping the whole subtree
      // instead of inheriting the ancestor context.
      ["implicit scope nested body:has article opacity kill", pinHost, pinCss + " body:has(.pair-host) { @scope { article { opacity: 0; } } }", []],
      ["implicit scope to-limit div opacity kill", pinHost, pinCss + " @scope to (main) { div { opacity: 0; } }", []],
      ["implicit scope nested pair-host div opacity kill", pinHost, pinCss + " .pair-host { @scope { div { opacity: 0; } } }", []],
      ["implicit scope top-level div opacity kill", pinHost, pinCss + " @scope { div { opacity: 0; } }", []],
      // Edge 7870894202 P1.1: selectorText re-emitted decoded
      // attr values / class-id idents unescaped, so a decoded
      // quote or ) desynced the quote-aware strip and exposed
      // a fake sibling class/id earning the exemption.
      ["unescaped attr quote not sibling class opacity kill", pinHost, pinCss + " div:not([data-x='a\" ) .foo ( b']) { opacity: 0; }", []],
      ["escaped attr quote not sibling class opacity kill", pinHost, pinCss + ' div:not([data-x="a\\" ) .foo ( b"]) { opacity: 0; }', []],
      ["hex attr quote not sibling class opacity kill", pinHost, pinCss + " div:not([data-x='a\\22  ) .foo ( b']) { opacity: 0; }", []],
      ["unescaped attr quote is sibling class opacity kill", pinHost, pinCss + " div:is(div, [data-x='a\" ) .foo ( b']) { opacity: 0; }", []],
      ["unescaped attr quote where sibling class opacity kill", pinHost, pinCss + " div:where(div, [data-x='a\" ) .foo ( b']) { opacity: 0; }", []],
      ["unescaped attr quote not sibling id opacity kill", pinHost, pinCss + " div:not([data-x='a\" ) #foo ( b']) { opacity: 0; }", []],
      ["unescaped attr quote is sibling id opacity kill", pinHost, pinCss + " div:is(div, [data-x='a\" ) #foo ( b']) { opacity: 0; }", []],
      ["unescaped attr quote scope opacity kill", pinHost, pinCss + " @scope (div:not([data-x='a\" ) .foo ( b'])) { div { opacity: 0; } }", []],
      ["unescaped attr quote nested opacity kill", pinHost, pinCss + " div { &:not([data-x='a\" ) .foo ( b']) { opacity: 0; } }", []],
      ["unescaped attr quote media opacity kill", pinHost, pinCss + " @media (min-width: 1px) { div:not([data-x='a\" ) .foo ( b']) { opacity: 0; } }", []],
      ["escaped ident paren is sibling class opacity kill", pinHost, pinCss + " div:is(div, .foo\\)bar) { opacity: 0; }", []],
      ["escaped ident paren not opacity kill", pinHost, pinCss + " div:not(.foo\\)bar) { opacity: 0; }", []],
      ["escaped ident paren where sibling class opacity kill", pinHost, pinCss + " div:where(div, .foo\\)bar) { opacity: 0; }", []],
      ["escaped ident paren is sibling id opacity kill", pinHost, pinCss + " div:is(div, #foo\\)bar) { opacity: 0; }", []],
      ["escaped ident paren article is host opacity kill", pinHost, pinCss + " article:is(.pair-host, .foo\\)bar) { opacity: 0; }", []],
      ["escaped ident paren nested opacity kill", pinHost, pinCss + " div { &:is(div, .foo\\)bar) { opacity: 0; } }", []],
      ["escaped ident paren scope opacity kill", pinHost, pinCss + " @scope (div:is(div, .foo\\)bar)) { div { opacity: 0; } }", []],
      // Edge 7870894202 P2 (cheap): alias functional pseudos
      // and direct-declaration implicit @scope / comment forms.
      ["webkit-any article host opacity kill", pinHost, pinCss + " article:-webkit-any(.pair-host) { opacity: 0; }", []],
      ["moz-any article host opacity kill", pinHost, pinCss + " article:-moz-any(.pair-host) { opacity: 0; }", []],
      ["matches article host opacity kill", pinHost, pinCss + " article:matches(.pair-host) { opacity: 0; }", []],
      ["direct implicit scope pair-host opacity kill", pinHost, pinCss + " .pair-host { @scope { opacity: 0; } }", []],
      ["comment embedded not opacity kill", pinHost, pinCss + " div/*x*/:not(.foo) { opacity: 0; }", []],
      // Edge 7871440920 P1.1: :nth-child(of S) selector list lives
      // in `of`, not `selectors` — reconstruction dropped it, so a
      // :has(.pair-host) ancestor key was invisible to suspect().
      ["nth-child of has article opacity kill", pinHost, pinCss + " article:nth-child(1 of :has(.pair-host)) { opacity: 0; }", []],
      ["nth-child of has body opacity kill", pinHost, pinCss + " body:nth-child(1 of :has(.pair-host)) { opacity: 0; }", []],
      ["nth-child of has wrapper opacity kill", pinHost, pinCss + " .wrapper:nth-child(1 of :has(.pair-host)) { opacity: 0; }", []],
      ["nth-child of has root id opacity kill", pinHost, pinCss + " #root:nth-child(1 of :has(.pair-host)) { opacity: 0; }", []],
      ["nth-last-child of has article opacity kill", pinHost, pinCss + " article:nth-last-child(1 of :has(.pair-host)) { opacity: 0; }", []],
      // Edge 7871440920 P1.2: interactivity:inert was not a
      // kill-check at all (custom-form property, ignored).
      ["interactivity inert host kill", pinHost, pinCss + " .pair-host { interactivity: inert; }", []],
      ["interactivity inert div kill", pinHost, pinCss + " div { interactivity: inert; }", []],
      ["interactivity var() unparsed", pinHost, pinCss + " .pair-host { interactivity: var(--x); }", []],
      // Edge 7871440920 P1.3: vendor logical margins are aliases
      // of margin-inline/block-start/end; custom-form, ignored.
      ["webkit margin-start offscreen kill", pinHost, pinCss + " div { -webkit-margin-start: -9999px; }", []],
      ["webkit margin-before offscreen kill", pinHost, pinCss + " div { -webkit-margin-before: -9999px; }", []],
      ["webkit margin-end offscreen kill", pinHost, pinCss + " div { -webkit-margin-end: 9999px; }", []],
      ["webkit margin-after offscreen kill", pinHost, pinCss + " div { -webkit-margin-after: 9999px; }", []],
      ["moz margin-start offscreen kill", pinHost, pinCss + " div { -moz-margin-start: -9999px; }", []],
      ["moz margin-before offscreen kill", pinHost, pinCss + " div { -moz-margin-before: -9999px; }", []],
      ["moz margin-end offscreen kill", pinHost, pinCss + " div { -moz-margin-end: 9999px; }", []],
      ["moz margin-after offscreen kill", pinHost, pinCss + " div { -moz-margin-after: 9999px; }", []],
      // Edge 7871440920 P1.4: overflow exemption (broad selector)
      // + 2px size (above the <=1px floor) composed a clip kill;
      // logical overflow and vendor logical sizes were unscanned.
      ["div focus overflow height 2px kill", pinHost, pinCss + " div:focus { overflow: hidden; height: 2px; }", []],
      ["role group focus overflow height 2px kill", pinHost, pinCss + ' [role="group"]:focus { overflow: hidden; height: 2px; }', []],
      ["overflow-block block-size 2px kill", pinHost, pinCss + " div { overflow-block: hidden; block-size: 2px; }", []],
      ["overflow-inline inline-size 2px kill", pinHost, pinCss + " div { overflow-inline: hidden; inline-size: 2px; }", []],
      ["webkit logical-height zero overflow kill", pinHost, pinCss + " div { -webkit-logical-height: 0; overflow: hidden; }", []],
      ["webkit max-logical-width zero overflow kill", pinHost, pinCss + " div { -webkit-max-logical-width: 0; overflow: hidden; }", []],
      ["webkit logical-width zero kill", pinHost, pinCss + " div { -webkit-logical-width: 0; }", []],
      ["div overflow width 2px kill", pinHost, pinCss + " div { overflow: hidden; width: 2px; }", []],
      ["div overflow max-height 2px kill", pinHost, pinCss + " div { overflow: hidden; max-height: 2px; }", []],
      ["host overflow-block hidden kill", pinHost, pinCss + " .pair-host { overflow-block: hidden; }", []],
      // P2 cheap fail-closed: size containment collapses the box.
      ["container-type size host kill", pinHost, pinCss + " .pair-host { container-type: size; }", []],
      ["container-type size div kill", pinHost, pinCss + " div { container-type: size; }", []],
      // Edge 7871761183 P1.1: overflow+size combo was same-rule
      // only — a split cascade (either order, mixed selectors,
      // nested, @media, cross-sheet) evaded. Aggregate across
      // suspect rules/sheets.
      ["split overflow then size kill", pinHost, pinCss + " div:focus { overflow: hidden; } div:focus { height: 2px; }", []],
      ["split size then overflow kill", pinHost, pinCss + " div:focus { height: 2px; } div:focus { overflow: hidden; }", []],
      ["split mixed selector overflow size kill", pinHost, pinCss + ' div:focus { overflow: hidden; } [role="group"] { height: 2px; }', []],
      ["split nested overflow size kill", pinHost, pinCss + " div { overflow: hidden; &:focus { height: 2px; } }", []],
    ] as [string, string, string, string[]][]) {
      if (focusLandingPin(h, c, o) === null) evading.push(name);
    }
    assert.deepEqual(evading, [], "every sabotage fixture reds the pin");
  });
});
