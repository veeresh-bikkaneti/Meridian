import { describe, it } from "node:test";
import assert from "node:assert/strict";
import { readFileSync, readdirSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { transform } from "lightningcss";
import ts from "typescript";
const here = dirname(fileURLToPath(import.meta.url));
const read = (f: string) => readFileSync(join(here, f), "utf8");
/** Static guards for motion/voice/layout invariants that unit
 * logic cannot see (FW-09.10): walk is legs+knees+feet, never
 * bob-only; reduced motion stills the pair; expedition pair sits
 * in a reserved strip (map shrinks, summary dialog reserves it);
 * one voice via claimVoice. */

/** Finite-motion guard (edge P1.2 cure): real CSS parser
 * (lightningcss, already a direct dependency) instead of regex.
 * Scope, honestly: this proves every animation/transition span
 * <5s for each selector (same selector merged in cascade order,
 * pseudo-stripped variants merged too) in the pair stylesheet.
 * It does NOT prove cross-selector co-match combinations (two
 * different selectors matching one element in the real DOM) or
 * WAAPI/inline-style motion; those residuals are ticketed in
 * docs/branch-status/feat-pair-drawings-and-endings.md, not
 * claimed closed here. Unresolvable timing (var/env/attr/unparsed
 * animation or transition declarations) fails closed. */
type Decl = { property: string; value: unknown; important: boolean };
type CssRule = { selectors: string[]; decls: Map<string, string>; raw: Decl[]; order: number; conditional: boolean };
const rec = (v: unknown): Record<string, unknown> =>
  (typeof v === "object" && v !== null ? v : {}) as Record<string, unknown>;
const arr = (v: unknown): unknown[] => (Array.isArray(v) ? v : []);
const str = (v: unknown): string => (typeof v === "string" ? v : "");
// Re-emission must escape decoded values (edge 7870894202
// P1.1): lightningcss hands back decoded attr values and
// idents, so a value containing " or an ident containing )
// re-emitted raw desyncs suspect()'s quote-aware strip and
// exposes a fake sibling class/id. Escape every delimiter;
// suspect() scanners treat \x as one inert char.
const escIdent = (s: string): string => s.replace(/[^\w-]/g, (c) =>
  c.charCodeAt(0) >= 0x80 ? c
  : c.charCodeAt(0) < 0x20 || c.charCodeAt(0) === 0x7f
    ? `\\${c.charCodeAt(0).toString(16).padStart(6, "0")}` : `\\${c}`);
const escString = (s: string): string => [...s].map((c) =>
  c === '"' || c === "\\" ? `\\${c}`
  : c.charCodeAt(0) < 0x20 || c.charCodeAt(0) === 0x7f
    ? `\\${c.charCodeAt(0).toString(16).padStart(6, "0")}` : c).join("");
function selectorText(sel: unknown): string {
  return arr(sel).map((c) => {
    const o = rec(c);
    switch (o.type) {
      case "class": return `.${escIdent(str(o.name))}`;
      case "id": return `#${escIdent(str(o.name))}`;
      case "type": return escIdent(str(o.name));
      case "universal": return "*";
      case "nesting": return "&";
      case "attribute": {
        const op = rec(o.operation);
        return op.operator === "equal"
          ? `[${escIdent(str(o.name))}="${escString(str(op.value))}"]`
          : `[${escIdent(str(o.name))}]`;
      }
      case "pseudo-class": {
        // Recurse into selector-list arguments (:is/:where/:has/
        // :not) so a nested :has — .foo:where(:has(.pair-host))
        // — is visible to suspect() (edge 7870028597 P1.1).
        // :nth-child(of S) stores its list in `of`, not
        // `selectors` (edge 7871440920 P1.1): recurse there too
        // or article:nth-child(1 of :has(.pair-host)) drops the
        // :has ancestor key entirely.
        const inner = [...arr(o.selectors), ...arr(o.of)].map(selectorText);
        // :matches arrives as custom-function+name, vendor
        // :-webkit-any/-moz-any as kind "any" (edge 7870894202
        // P2): emit the real name so suspect() can see it.
        const name = o.kind === "custom-function" ? str(o.name) : str(o.kind);
        return `:${escIdent(name)}${inner.length ? `(${inner.join(",")})` : ""}`;
      }
      case "pseudo-element": return `::${escIdent(str(o.kind))}`;
      case "combinator":
        return o.value === "descendant" ? " " : o.value === "child" ? " > "
          : o.value === "next-sibling" ? " + " : " ~ ";
      default: return "";
    }
  }).join("").trim();
}
function parseCssRules(cssText: string): CssRule[] {
  const rules: CssRule[] = [];
  let order = 0;
  // Style rules nested in a conditional group (@media/@supports/
  // @container/@layer/...) are visited flat, indistinguishable from
  // top-level rules — record their locations when the group rule is
  // visited (groups visit before their children) so a pin can tell
  // an unconditional rule from one behind a never-matching query.
  const conditionalLocs = new Set<string>();
  const locKey = (loc: unknown): string => {
    const l = rec(loc);
    return `${String(l.line)}:${String(l.column)}`;
  };
  const markConditional = (inner: unknown): void => {
    for (const r of arr(inner)) {
      const o = rec(r);
      conditionalLocs.add(locKey(rec(o.value).loc));
      markConditional(rec(o.value).rules);
    }
  };
  // Ancestor composition (edge 7870272726 P1.2): nested rules
  // and @scope children are visited flat with only their own
  // selector, so body:has(.pair-host){ article{...} } and
  // @scope (body:has(.pair-host)){ article{...} } hid the :has
  // ancestor. Parents visit before children: register the
  // composed selector by child location, propagate through
  // conditional groups, compose on push (& / :scope replaced
  // by the ancestor, otherwise descendant).
  const ancestorCtx = new Map<string, string[]>();
  const registerCtx = (inner: unknown, ctx: string[]): void => {
    for (const r of arr(inner)) ancestorCtx.set(locKey(rec(rec(r).value).loc), ctx);
  };
  // Empty own (implicit @scope, edge 7870560831 P1.2) inherits
  // the ancestor ctx — composing to [] dropped the subtree.
  const compose = (ctx: string[], own: string[]): string[] =>
    own.length === 0 ? ctx
    : ctx.length === 0 ? own
    : ctx.flatMap((p) => own.map((sel) => !p ? sel
      : sel.includes("&") ? sel.replaceAll("&", p)
      : sel.includes(":scope") ? sel.replaceAll(":scope", p)
      : `${p} ${sel}`));
  const push = (selectors: string[], block: unknown, conditional = false) => {
    const b = rec(block);
    const raw: Decl[] = [
      ...arr(b.declarations).map((d) => ({ ...rec(d), important: false }) as Decl),
      ...arr(b.importantDeclarations).map((d) => ({ ...rec(d), important: true }) as Decl),
    ];
    const decls = new Map<string, string>();
    for (const d of raw) {
      if (d.property === "animation") {
        decls.set("animation", arr(d.value).map((a) => str(rec(rec(a).name).value) || "none").join(","));
      }
    }
    rules.push({ selectors, decls, raw, order: order++, conditional });
  };
  // Throws on invalid CSS: fail closed, never silently skip.
  transform({
    filename: "pair-guards.css",
    code: Buffer.from(cssText),
    visitor: {
      Rule(rule) {
        const r = rec(rule);
        const v = rec(r.value);
        if (r.type === "scope") {
          markConditional(v.rules);
          const ctx = ancestorCtx.get(locKey(v.loc)) ?? [""];
          registerCtx(v.rules, compose(ctx, arr(v.scopeStart).map(selectorText)));
        } else if (["media", "supports", "container", "layer-block", "starting-style"].includes(str(r.type))) {
          markConditional(v.rules);
          const ctx = ancestorCtx.get(locKey(v.loc));
          if (ctx) registerCtx(v.rules, ctx);
        } else if (r.type === "style") {
          const composed = compose(ancestorCtx.get(locKey(v.loc)) ?? [""],
            arr(v.selectors).map(selectorText));
          registerCtx(v.rules, composed);
          push(composed, v.declarations, conditionalLocs.has(locKey(v.loc)));
        } else if (r.type === "nested-declarations") push([`&nested-${order}`], v.declarations);
        // @media/@supports/@layer/@container style rules are visited
        // as their own style rules; @keyframes bodies hold no element
        // animation (a keyframes named "infinite" is a name, not a
        // count) and are not element rules.
      },
    },
  });
  return rules;
}
/** Parser-based @import list (edge 7859365437 P1.2): lightningcss
 * normalises every spelling (no-space, comment-separated,
 * uppercase @IMPORT) to the same url, so no regex evasion.
 * Throws on invalid CSS: caller fails closed. */
function cssImports(cssText: string): string[] {
  const urls: string[] = [];
  transform({
    filename: "pair-guards.css",
    code: Buffer.from(cssText),
    visitor: {
      Rule(rule) {
        const r = rec(rule);
        if (r.type === "import") urls.push(str(rec(r.value).url));
      },
    },
  });
  return urls;
}
/** @property initial-value registry (edge 7875488066 P1.2):
 * a registered custom property's initial value is its var()
 * resolution when unset — margin:var(--p) with
 * @property --p{initial-value:9999px} displaces like 9999px. */
function propertyInitials(cssText: string): Map<string, Decl[]> {
  const out = new Map<string, Decl[]>();
  transform({
    filename: "pair-guards.css",
    code: Buffer.from(cssText),
    visitor: {
      Rule(rule) {
        const r = rec(rule);
        if (r.type !== "property") return;
        const v = rec(r.value);
        const name = str(v.name);
        if (!name || v.initialValue === undefined) return;
        out.set(name, [...(out.get(name) ?? []),
          { property: "custom", value: { name, value: v.initialValue }, important: false }]);
      },
    },
  });
  return out;
}
// All-unit px equivalent at the shipped phone geometry
// (390x844, 16px root, ch/ex ~8px): absolute units exact,
// viewport/container units at phone size. Unknown unit is
// NaN so callers fail closed (edge 7873965272 P1.2/P1.3).
const pxEq = (n: number, unit: string): number => {
  const f: Record<string, number> = { px: 1, rem: 16, em: 16, in: 96,
    cm: 96 / 2.54, mm: 96 / 25.4, q: 96 / 101.6, pt: 96 / 72, pc: 16,
    ch: 8, ex: 8, vw: 3.9, svw: 3.9, lvw: 3.9, dvw: 3.9, cqw: 3.9,
    vi: 3.9, svi: 3.9, lvi: 3.9, dvi: 3.9, cqi: 3.9,
    vh: 8.44, svh: 8.44, lvh: 8.44, dvh: 8.44, cqh: 8.44,
    vb: 8.44, svb: 8.44, lvb: 8.44, dvb: 8.44, cqb: 8.44,
    vmin: 3.9, svmin: 3.9, lvmin: 3.9, dvmin: 3.9, cqmin: 3.9,
    vmax: 8.44, svmax: 8.44, lvmax: 8.44, dvmax: 8.44, cqmax: 8.44 };
  return unit in f ? n * f[unit] : Number.NaN;
};
/** @keyframes bodies by name (edge 7873965272 P1.5): a fade
 * keyframe referenced from a suspect/named/button subject is
 * a kill the static decl scan cannot see. */
function parseKeyframes(cssText: string): Map<string, { all: Decl[]; end: Decl[]; start: Decl[] }> {
  const out = new Map<string, { all: Decl[]; end: Decl[]; start: Decl[] }>();
  transform({
    filename: "pair-guards.css",
    code: Buffer.from(cssText),
    visitor: {
      Rule(rule) {
        const r = rec(rule);
        if (r.type !== "keyframes") return;
        const v = rec(r.value);
        const name = str(rec(v.name).value);
        if (!name) return;
        const decls: Decl[] = [];
        let end: Decl[] = [];
        let endAt = -1;
        let start: Decl[] = [];
        let startAt = 2;
        for (const kf of arr(v.keyframes)) {
          const b = rec(rec(kf).declarations);
          const frame = [...arr(b.declarations).map((d) => ({ ...rec(d), important: false }) as Decl),
            ...arr(b.importantDeclarations).map((d) => ({ ...rec(d), important: true }) as Decl)];
          decls.push(...frame);
          // End frame (edge 7874388522 P1.2): the forwards-fill
          // resting state; from/0% fade-in frames are not kills.
          const at = Math.max(...arr(rec(kf).selectors).map((sel) => {
            const o = rec(sel);
            return o.type === "to" ? 1 : o.type === "from" ? 0
              : o.type === "percentage" ? Number(o.value) : 0;
          }), 0);
          if (at >= 1 && at >= endAt) { endAt = at; end = frame; }
          // Start frame (edge 7874940972 P1.2): reverse/backwards/
          // paused resting state is the from/0% frame, not the end.
          const lo = Math.min(...arr(rec(kf).selectors).map((sel) => {
            const o = rec(sel);
            return o.type === "to" ? 1 : o.type === "from" ? 0
              : o.type === "percentage" ? Number(o.value) : 1;
          }), 1);
          if (lo <= 0 && lo <= startAt) { startAt = lo; start = frame; }
        }
        const prev = out.get(name);
        out.set(name, { all: [...(prev?.all ?? []), ...decls], end, start });
      },
    },
  });
  return out;
}
/** Named focus-landing SMOKE pin (edge 7858702006 P1.2 cure).
 * Proves exactly this, no more: one intrinsic <div> in PairHost's
 * returned JSX binds ref/role/aria-label/tabIndex/pair-host class
 * (allowlisted attrs only — no spread/hidden/aria-hidden/inert/
 * inline style/id/custom component; className value is literal
 * pair-* tokens plus the displayMoment suffix), detective.css has
 * an unconditional .pair-host:focus rule whose same-selector
 * cascade outline is visible, and NO rule in ANY src stylesheet
 * whose last compound could match that div (pair-host class,
 * div/universal/pseudo-only, host attr selectors, & nesting,
 * :is/:where/:has/:not; element/attribute names matched
 * case-insensitively, as HTML does) declares an enumerated
 * ring/visibility kill: outline none/hidden/<1px/non-px-width/
 * alpha<50%, outline-color or color alpha<50%, outline-offset
 * >16px or non-px, visibility hidden, opacity <50%, overflow
 * hidden/clip/scroll/auto, width/height/max-* and logical
 * inline-size/block-size/max-inline-size/max-block-size
 * <=1px or <=1%, display none/contents,
 * content-visibility hidden, all:*, clip-path/filter/mask other
 * than none, any transform/translate/scale, zoom <0.5,
 * width/height/max-width/max-height 0, rotate, legacy clip,
 * offscreen positioning (edge 7869428066 P1.3): position other
 * than static/relative, any nonzero left/right/top/bottom/
 * inset(-inline/-block)* offset, negative or >64px or non-px
 * margin(-inline/-block)* (shipped margin-top 16px/4px and
 * margin auto pass), negative z-index, or var()/unparsed forms
 * of any of those, :nth-child(of :has(...)) ancestor keys,
 * interactivity inert, vendor logical margins, logical
 * overflow, vendor logical sizes (non-token calc/var forms
 * fail closed), custom-form property names matched ASCII
 * case-insensitively, an overflow+definite-size combo
 * aggregated across suspect rules/sheets (any definite size,
 * aspect-ratio/grid-track/flex-basis derivations included;
 * overflow alone, the shipped body scroll-lock, passes;
 * flex/grid/grid-auto-rows/columns derivations included),
 * container-type:size and container shorthand size,
 * -webkit-mask-box-image(-source) other than none,
 * an ancestor state kill (any :focus-within/:hover/:active/
 * :target selector — hovering/focusing the host states every
 * ancestor — scanned with only bounded exemptions: small-px
 * translate, <=15deg rotate, 0.9-1.25 scale, brightness filter,
 * visible outline; shipped board-card lift / why-learn ring /
 * button press shapes pass, scale(0)/var() forms fail closed),
 * a plain named-ancestor kill (body/html/main/section/:root/
 * .app/.detective-bench/.detective-screen subject, element/
 * universal-qualified forms included, same bounded
 * scan: content-visibility/contain/visibility-collapse/
 * opacity/display/transform kills; shipped body/bench shapes
 * pass), a ::before/::after overlay aggregated per selector
 * across rules/sheets (content + fixed/absolute + covering
 * inset incl. logical/var/negative forms, full/huge/min size,
 * or scale blow-up, unless provably behind + non-interactive
 * or a named shipped-decor selector whose declarations stay
 * inside the shipped decor shape), near-cover insets/sizes,
 * co-matching-selector pseudo splits, aggregate transform/
 * filter/opacity stacking per rule and across the named
 * ancestor chain, transform-origin, pointer-events:none on
 * host/named-ancestor rules, and zoom/padding/border bounds
 * on named ancestors, cross-mechanism opacity x brightness
 * fade (incl. -webkit-opacity), zoom x scale and padding/
 * border chain sums, host padding/border bounds, rotate x
 * transform-origin swing, pseudo near-cover thresholds with
 * margin (32px/20% inset, 80% / 200px size), pseudo scale-
 * stacking product/zoom/stretch/halves, decor opaque-
 * background bound, overflow+unit/grid size derivations,
 * and pointer-events:none on button subjects, margin chain
 * sums, classed state-ancestor fade/zoom composition, bounded
 * classed-ancestor box exemption, pseudo centre-cover geometry
 * (inset <50%/centre px, size >half-axis, matrix/aspect/zoom in
 * the scale factor, halves across bases, decor paint bound),
 * overflow+size all-unit/aspect/flex/grid derivations,
 * button/svg/video subject kills incl. :is/[type]/[role]
 * spellings, and animation keyframe kills on suspect/named/
 * button subjects (edge 7873965272 P1.1-P1.5),
 * control-subject prop parity + canvas subject, animation
 * div/universal/plain-classed forwards end-frame parity/composition,
 * pseudo offset centre geometry/box derivations/matrix shear/
 * halves min-logical-scale-zoom, decor paint proportion incl.
 * border/outline/var-resolved/glyph, root font-size bound,
 * classed state chain all contrib fields, plain classed
 * displacement/clip in the pair stylesheet, var() box
 * exemption resolved (edge 7874388522 P1.1-P1.4),
 * -webkit-opacity <50%,
 * subject parity (pair-owned/component, bare text/svg element,
 * plain single-class pair-sheet, ::cue subjects; named shipped
 * exemptions only), animation resting state (direction/fill/
 * play-state/delay/count, var() name, keyframe custom-prop/
 * fill/offset-path parity, other-sheet plain div/classed fade),
 * pseudo full-rect derivation (end offsets, margin/translate
 * shift, padding+border+outline box-sum, halves padding) and
 * paint coverage (backdrop/border-image/content-url/tiled/
 * conic), recursive worst-case var() resolution, plain margin
 * chain, root-font %/var()/shorthand forms, control prop parity
 * (flex/aspect/letter-spacing/text-indent/mask-size, svg paint,
 * offset-path, displacement sums) (edge 7874940972 P1.1-P1.5),
 * animation var()/fractional/paused-negative-delay any-frame
 * resting state, @property initial-value registry, universal
 * root font, cross-sheet/compound/id subject + displacement
 * chains, text-fill/SVG-geometry/box/details-content parity,
 * matrix/offset-path pseudo shift, plain overlay element,
 * same-kind opaque halves, keyframe geometry/dash/inset-shadow/
 * var-colour parity (edge 7875488066 P1.1-P1.4),
 * size/paint containment, mask-border, opacity <50%, zoom <1,
 * outline width <1px, any @import not provably scanned (parser-
 * based: only a relative import resolving to a sheet in this
 * scan, plus the named tailwindcss generated-CSS residual in
 * styles.css), or an unparsed/var() form of those (fail closed).
 * Host class tokens are bound to the shipped set (pair-host,
 * pair-host-still, pair-host-<moment>; one shared set for binding
 * and suspect()), so an arbitrary pair-host-foo token — or the
 * literal pair-host- template fragment — cannot smuggle an
 * unscanned class; .pair-host- rules are kill-scanned anyway.
 * Class values are enumerated whole (finite displayMoment, cap
 * fail-closed) and tokenized on HTML ASCII whitespace only, so
 * composition adjacency (nested/conditional/paren/||/&&-wrapped
 * template glued outside its substitution) and NBSP/VT/U+2028
 * pseudo-boundaries stay one glued, unbound token. An && left
 * enumerates the closed falsy-string set (""/false/null/
 * undefined/0/NaN) it stringifies to inside a template, unless
 * provably a truthy literal; the && return is cap-checked.
 * It does NOT prove cascade-effective visibility in a browser:
 * generated/Tailwind CSS, keyframe/WAAPI outline animation and
 * keyframe end-states, offset-path, grid/flex placement,
 * text-indent/font-size displacement and unnamed plain
 * ancestors (explicitly out of scope, capped here — not
 * scanned), conditional-render
 * false branches, mount-wrapper ancestors, shadow DOM,
 * forced-colors/UA overrides, and the executed
 * computed-outline/activeElement/SR journey stay residuals
 * (TD-04.6 (k)) and third-party proof. Transitive var() graph
 * resolution, cross-sheet/conditional/selector-spelling plain
 * parity (named shipped selector+property exemptions only),
 * plain-overlay cross-rule/sheet/longhand aggregation +
 * near-cover, pseudo individual-translate/offset-circle centre
 * geometry, alpha-form text-fill, drawn-length d:path() and
 * stroke-width bound (edge 7876067976 P1.1-P1.4); exemption
 * scope: bench-collapsing height-only pair sheet, cheers-spark
 * shipped sheet only, site-header margin shipped styles.css
 * only (P2). Returns failure or null. */
function focusLandingPin(hostSrc: string, cssText: string, otherCssTexts: string[] = [],
  sheetPaths: string[] = []): string | null {
  // Single shared host-class set (edge 7859812400 P1.1): binding
  // and suspect() must never drift. The displayMoment template
  // fragment "pair-host-" is NOT a host class and NOT a bound
  // token; it is allowed only glued to ${displayMoment} below.
  const moments = ["open", "question", "correct", "wrong", "finished", "unsolved"];
  const hostClasses = new Set(["pair-host", "pair-host-still",
    ...moments.map((m) => `pair-host-${m}`)]);
  const file = ts.createSourceFile("pair-host.tsx", hostSrc, ts.ScriptTarget.Latest, true, ts.ScriptKind.TSX);
  // Adjacency-sound (edge 7860461820 P1.1): enumerate every class
  // string the expression can produce instead of flattening
  // fragments, so a wrapped template glued outside its substitution
  // stays one glued token. displayMoment is finite; any unknown
  // value or >64 combinations fails closed (null).
  const classValues = (node: ts.Expression): string[] | null => {
    if (ts.isStringLiteral(node) || ts.isNoSubstitutionTemplateLiteral(node)) return [node.text];
    if (ts.isIdentifier(node)) return node.text === "displayMoment" ? moments : null;
    if (ts.isTemplateExpression(node)) {
      let values = [node.head.text];
      for (const span of node.templateSpans) {
        const sub = classValues(span.expression);
        if (sub === null || values.length * sub.length > 64) return null;
        values = values.flatMap((v) => sub.map((s) => v + s + span.literal.text));
      }
      return values;
    }
    if (ts.isConditionalExpression(node)) {
      const a = classValues(node.whenTrue);
      const b = classValues(node.whenFalse);
      return a === null || b === null || a.length + b.length > 64 ? null : [...a, ...b];
    }
    if (ts.isBinaryExpression(node)
      && [ts.SyntaxKind.AmpersandAmpersandToken, ts.SyntaxKind.BarBarToken].includes(node.operatorToken.kind)) {
      // `a || b` can return either side. `a && b` returns a when
      // falsy, and inside a template that falsy left stringifies
      // (edge 7860717351 P1.1): the closed falsy-string set is
      // ""/false/null/undefined/0/NaN (0n/-0 stringify "0" too).
      // Only a provably-truthy literal left skips the set; every
      // other left (bool var, !flag, unknown, call) enumerates it.
      const right = classValues(node.right);
      if (right === null) return null;
      if (node.operatorToken.kind === ts.SyntaxKind.AmpersandAmpersandToken) {
        const l = node.left;
        const truthyLiteral = l.kind === ts.SyntaxKind.TrueKeyword
          || ((ts.isStringLiteral(l) || ts.isNoSubstitutionTemplateLiteral(l)) && l.text !== "");
        // "[object HTMLAllCollection]" is document.all, the one
        // falsy object; every other falsy value is a primitive above.
        const falsy = truthyLiteral ? []
          : ["", "false", "null", "undefined", "0", "NaN", "[object HTMLAllCollection]"];
        return falsy.length + right.length > 64 ? null : [...falsy, ...right];
      }
      const left = classValues(node.left);
      return left === null || left.length + right.length > 64 ? null : [...left, ...right];
    }
    if (ts.isParenthesizedExpression(node)) return classValues(node.expression);
    return null;
  };
  const isBound = (node: ts.JsxOpeningElement | ts.JsxSelfClosingElement): boolean => {
    if (node.tagName.getText() !== "div") return false;
    const allowed = new Set(["ref", "role", "tabIndex", "aria-label", "className",
      "data-testid", "data-moment", "data-surface", "data-speaking", "data-motion-live"]);
    const attrs = new Map<string, ts.JsxAttribute>();
    for (const a of node.attributes.properties) {
      if (ts.isJsxSpreadAttribute(a) || !allowed.has(a.name.getText())) return false;
      attrs.set(a.name.getText(), a);
    }
    const literal = (name: string): string | null => {
      const init = attrs.get(name)?.initializer;
      return init && ts.isStringLiteral(init) ? init.text : null;
    };
    const expr = (name: string): ts.Expression | null => {
      const init = attrs.get(name)?.initializer;
      return init && ts.isJsxExpression(init) ? init.expression ?? null : null;
    };
    const ref = expr("ref");
    const tab = expr("tabIndex");
    const clsExpr = expr("className");
    const values = literal("className") !== null
      ? [literal("className") as string]
      : clsExpr !== null ? classValues(clsExpr) : null;
    // HTML class tokens split only on ASCII whitespace; JS \s also
    // splits NBSP/VT/U+2028, which the browser keeps glued.
    const clsOk = values !== null && values.every((v) => {
      const tokens = v.split(/[\t\n\f\r ]+/).filter(Boolean);
      return tokens.includes("pair-host") && tokens.every((t) => hostClasses.has(t));
    });
    return ref !== null && ts.isIdentifier(ref) && ref.text === "hostRef"
      && literal("role") === "group"
      && literal("aria-label") === "Holmes and Watson"
      && tab !== null && ts.isPrefixUnaryExpression(tab)
      && tab.operator === ts.SyntaxKind.MinusToken
      && ts.isNumericLiteral(tab.operand) && tab.operand.text === "1"
      && clsOk;
  };
  let bound = 0;
  const scanReturned = (node: ts.Node): void => {
    if (ts.isArrowFunction(node) || ts.isFunctionExpression(node)) return;
    if ((ts.isJsxOpeningElement(node) || ts.isJsxSelfClosingElement(node)) && isBound(node)) bound++;
    ts.forEachChild(node, scanReturned);
  };
  const scanPairHost = (node: ts.Node): void => {
    if (ts.isFunctionDeclaration(node) && node.name?.text === "PairHost" && node.body) {
      const scanBody = (n: ts.Node): void => {
        if (n !== node.body && (ts.isArrowFunction(n) || ts.isFunctionExpression(n)
          || ts.isFunctionDeclaration(n))) return;
        if (ts.isReturnStatement(n) && n.expression) scanReturned(n.expression);
        ts.forEachChild(n, scanBody);
      };
      scanBody(node.body);
      return;
    }
    ts.forEachChild(node, scanPairHost);
  };
  scanPairHost(file);
  if (bound !== 1) return `expected exactly one returned JSX div binding ref/role/label/tabIndex/pair-host, found ${bound}`;
  const killProps = new Set(["outline", "outline-style", "outline-width", "outline-color",
    "outline-offset", "color", "visibility", "opacity", "display", "all", "content-visibility",
    "clip-path", "clip", "contain", "rotate", "transform", "filter", "translate", "scale",
    "mask", "mask-image", "mask-border", "mask-border-source",
    "mask-box-image", "mask-box-image-source",
    "-webkit-mask-box-image", "-webkit-mask-box-image-source",
    "width", "height", "max-width", "max-height",
    "inline-size", "block-size", "max-inline-size", "max-block-size",
    "overflow", "overflow-x", "overflow-y", "overflow-block", "overflow-inline",
    "interactivity", "container-type", "container", "-webkit-opacity",
    "pointer-events", "transform-origin",
    "padding", "padding-top", "padding-right", "padding-bottom", "padding-left",
    "padding-inline", "padding-block", "padding-inline-start", "padding-inline-end",
    "padding-block-start", "padding-block-end",
    "border", "border-width", "border-top", "border-right", "border-bottom",
    "border-left", "border-inline", "border-block", "border-inline-start",
    "border-inline-end", "border-block-start", "border-block-end",
    "border-top-width", "border-right-width", "border-bottom-width",
    "border-left-width", "border-inline-width", "border-block-width",
    "-webkit-margin-start", "-webkit-margin-end",
    "-webkit-margin-before", "-webkit-margin-after",
    "-moz-margin-start", "-moz-margin-end",
    "-moz-margin-before", "-moz-margin-after",
    "-webkit-logical-width", "-webkit-logical-height",
    "-webkit-max-logical-width", "-webkit-max-logical-height",
    "position", "left", "right", "top", "bottom", "inset", "inset-inline", "inset-block",
    "inset-inline-start", "inset-inline-end", "inset-block-start", "inset-block-end",
    "margin", "margin-top", "margin-right", "margin-bottom", "margin-left",
    "margin-inline", "margin-block", "margin-inline-start", "margin-inline-end",
    "margin-block-start", "margin-block-end", "z-index"]);
  const alphaZero = (v: unknown): boolean => typeof rec(v).alpha === "number" && (rec(v).alpha as number) < 0.5; // alpha <50% (0.01 near-miss, edge P2)
  // Sub-1px outline is a near-miss kill (0.01px ring); thin/
  // medium/thick keywords are >=1px. Unknown units fail closed.
  const widthTooThin = (w: unknown): boolean => {
    const o = rec(w);
    if (["thin", "medium", "thick"].includes(str(o.type))) return false;
    if (o.type !== "length") return true;
    const len = rec(rec(o.value).value);
    // px only: em/rem width rides on font-size, which a suspect
    // rule can shrink, so the 16px assumption fails closed (P2).
    return len.unit !== "px" || !Number.isFinite(Number(len.value)) || Number(len.value) < 1;
  };
  const killReason = (d: Decl): string | null => {
    const v = rec(d.value);
    if (d.property === "unparsed") {
      const id = str(rec(v.propertyId).property);
      if (!killProps.has(id)) return null;
      // One provably-visible shape passes: outline shorthand with
      // a visible style + nonzero width in the token stream (the
      // global :focus-visible ring; its var() colour resolving
      // transparent stays a TD-04.6 (k) residual).
      const toks = arr(v.value).map(rec);
      const idents = toks.map((t) => str(rec(t.value).value));
      // Width check applies here too (edge 7860212971 P1.2):
      // every length token must be px >= 1, same floor as
      // widthTooThin — 0.01px / 0.1em var() outlines fail closed.
      const lens = toks.filter((t) => t.type === "length");
      const visibleOutline = id === "outline"
        && idents.some((i) => ["solid", "dashed", "dotted", "double"].includes(i))
        && !idents.some((i) => ["none", "hidden", "transparent"].includes(i))
        && lens.length > 0
        && lens.every((t) => rec(t.value).unit === "px"
          && Number.isFinite(Number(rec(t.value).value))
          && Number(rec(t.value).value) >= 1);
      return visibleOutline ? null : `unparsed/var() ${id} fails closed`;
    }
    if (d.property === "custom") {
      // Property names (and keyword values) are ASCII
      // case-insensitive in Chromium (edge 7871761183 P1.2):
      // INTERACTIVITY:INERT, -WEBKIT-MARGIN-START, ZOOM etc.
      // evaded the case-sensitive custom handler. Lowercase once.
      const name = str(v.name).toLowerCase();
      if (name === "outline-offset") {
        for (const t of arr(v.value)) {
          const tok = rec(t);
          if (tok.type !== "length") return "non-length outline-offset fails closed";
          const len = rec(tok.value);
          if (len.unit !== "px" || !Number.isFinite(Number(len.value)) || Math.abs(Number(len.value)) > 16) return "outline-offset pushes ring off the host (non-px fails closed)";
        }
        return null;
      }
      if (name === "content-visibility") {
        const idents = arr(v.value).map((t) => str(rec(rec(t).value).value).toLowerCase()).filter(Boolean);
        return idents.length === 1 && ["auto", "visible"].includes(idents[0]) ? null
          : "content-visibility:hidden hides the host (or unparsed form fails closed)";
      }
      if (name === "zoom") {
        const tok = rec(arr(v.value)[0]);
        const num = rec(tok.value);
        // zoom parses as a custom property; only a plain factor
        // in [1, 2] passes (0.5 halves the host, 999 blows it
        // offscreen — edge 7873089689 P1.2).
        const factor = num.type === "number" || num.type === "percentage"
          ? Number(num.value) : Number.NaN;
        return tok.type === "token" && factor >= 1 && factor <= 2
          ? null : "zoom outside [1,2] shrinks/blows up the host (or unparsed zoom fails closed)";
      }
      if (name === "pointer-events") {
        const idents = arr(v.value).map((t) => str(rec(rec(t).value).value).toLowerCase()).filter(Boolean);
        return idents.length === 1 && idents[0] === "auto" ? null
          : "pointer-events:none makes the figure buttons untappable (edge 7873089689 P1.4)";
      }
      if (name === "contain" || name === "clip") {
        const idents = arr(v.value)
          .filter((t) => str(rec(rec(t).value).type) === "ident")
          .map((t) => str(rec(rec(t).value).value).toLowerCase()).filter(Boolean);
        const benign = name === "clip"
          ? idents.length === 1 && idents[0] === "auto"
          : idents.length > 0 && idents.every((i) => ["none", "layout", "style"].includes(i));
        return benign ? null : `${name} can clip/collapse the host (or unparsed form fails closed)`;
      }
      // Custom-form kills (edge 7871440920 P1.2-P1.4):
      // interactivity:inert, vendor logical margins (aliases of
      // margin-inline/block-start/end, same margin floor),
      // logical overflow, vendor logical sizes (aliases of
      // width/height/max-*, same <=1px floor alone; the
      // overflow+small-size combo below widens it).
      const toks = arr(v.value).map(rec);
      const idents = toks.map((t) => str(rec(t.value).value).toLowerCase()).filter(Boolean);
      if (name === "-webkit-opacity") {
        // Alias of opacity (edge 7871761183 P1.4): same <50%
        // floor; only a plain number/percentage >= 50% passes.
        const tok = toks[0];
        const inner = rec(tok?.value);
        const ok = toks.length === 1 && tok.type === "token"
          && ((inner.type === "number" && Number(inner.value) >= 0.5)
            || (inner.type === "percentage" && Number(inner.value) >= 0.5));
        return ok ? null : "-webkit-opacity <50% fades the host/ring (or unparsed form fails closed)";
      }
      if (name === "interactivity") {
        return idents.length === 1 && idents[0] === "auto" ? null
          : "interactivity inert (or unparsed form) makes the host inert";
      }
      if (name === "overflow-block" || name === "overflow-inline") {
        return idents.length > 0 && idents.every((i) => i === "visible") ? null
          : `${name} clips the host/ring`;
      }
      if (/^-(webkit|moz)-margin-(start|end|before|after)$/.test(name)) {
        const tok = toks[0];
        const len = rec(tok?.value);
        const ok = toks.length === 1 && (idents[0] === "auto"
          || (tok.type === "token" && rec(tok.value).type === "number"
            && Number(rec(tok.value).value) === 0)
          || (tok.type === "length" && (Number(len.value) === 0
            || (len.unit === "px" && Number(len.value) > 0 && Number(len.value) <= 64)))
          || (tok.type === "token" && rec(tok.value).type === "percentage"
            && Number(rec(tok.value).value) === 0));
        return ok ? null : `${name} can push the host offscreen`;
      }
      if (/^-webkit-(max-)?logical-(width|height)$/.test(name)) {
        const tok = toks[0];
        const len = rec(tok?.value);
        // Non-token forms (calc/var/min, edge 7871761183 P1.3)
        // fail closed: only a single length/percentage/0/auto/
        // none token is provably not a collapse.
        const plain = toks.length === 1 && (tok.type === "length"
          || (tok.type === "token" && ["number", "percentage"].includes(str(rec(tok.value).type)))
          || idents[0] === "auto" || idents[0] === "none");
        if (!plain) return `${name} unparsed form fails closed`;
        const tiny = (tok.type === "token"
            && rec(tok.value).type === "number" && Number(rec(tok.value).value) === 0)
          || (tok.type === "length" && (Number(len.value) === 0
            || (len.unit === "px" && Number(len.value) <= 1)))
          || (tok.type === "token" && rec(tok.value).type === "percentage"
            && Number(rec(tok.value).value) <= 0.01);
        return tiny ? `${name} <=1px/1% collapses the host box` : null;
      }
      return killProps.has(name) ? `custom-form ${name} fails closed` : null;
    }
    // Host box displacement (edge 7873518988 P1.2): padding
    // <=64px, border width <=16px per side on a suspect rule,
    // same bounds as named ancestors; colour/style/radius pass.
    if (d.property.startsWith("padding") || d.property.startsWith("border")) {
      if (/color|style|radius/.test(d.property)) return null;
      const bound = d.property.startsWith("padding") ? 64 : 16;
      let bad = false;
      const walk = (x: unknown): void => {
        const o = rec(x);
        if (o.type === "dimension") {
          const dim = rec(o.value);
          const n = Number(dim.value);
          const px = pxEq(n, str(dim.unit));
          if (!(px >= 0 && px <= bound)) bad = true;
        }
        if (o.type === "percentage" && Number(o.value) > 0.25) bad = true;
        if (typeof o.unit === "string" && typeof o.value === "number") {
          const px = pxEq(o.value, o.unit);
          if (!(px >= 0 && px <= bound)) bad = true;
        }
        for (const y of Object.values(o)) {
          if (Array.isArray(y)) y.forEach(walk); else walk(y);
        }
      };
      walk(d.value);
      return bad ? `${d.property} on a suspect rule pushes/clips the host (bound ${bound}px)` : null;
    }
    switch (d.property) {
      case "all": return "all:* resets the ring";
      case "outline": {
        const style = str(rec(v.style).value);
        if (style === "none" || style === "hidden" || widthTooThin(v.width) || alphaZero(v.color)) {
          return "outline shorthand kills the ring";
        }
        return null;
      }
      case "outline-style":
        return ["none", "hidden"].includes(str(v.value)) ? "outline-style kills the ring" : null;
      case "outline-width": return widthTooThin(d.value) ? "outline-width <1px kills the ring" : null;
      case "outline-color": return alphaZero(d.value) ? "transparent outline-color kills the ring" : null;
      case "color": return alphaZero(d.value) ? "transparent color kills the currentColor ring" : null;
      case "visibility":
        return ["hidden", "collapse"].includes(str(d.value)) ? "visibility hides the host" : null;
      case "opacity":
        return typeof d.value === "number" && d.value < 0.5
          ? "opacity <50% fades the host/ring" : null;
      case "clip-path":
        return v.type === "none" ? null : "clip-path can clip the host away";
      case "transform":
        // lightningcss parses transform:none as an empty list; any
        // actual transform on a suspect rule fails closed (scale /
        // translate kills are indistinguishable cheaply from benign).
        return Array.isArray(d.value) && d.value.length === 0
          ? null : "transform on a suspect rule fails closed";
      case "filter":
        return v.type === "none" ? null : "filter can fade/blur the host away";
      case "rotate":
        return d.value === "none" ? null : "rotate can turn the host/ring away";
      case "mask-border":
      case "mask-border-source":
      case "mask-box-image":
      case "mask-box-image-source": {
        // Vendor mask-box alias (edge 7872211370 P1.2) parses
        // as mask-box-image(-source) with vendorPrefix webkit;
        // same source-none floor as mask-border.
        const src = d.property.endsWith("-source") ? v : rec(v.source);
        return src.type === "none" ? null : "mask-border/mask-box can mask the host away";
      }
      case "translate":
      case "scale":
        return d.value === "none" ? null : `${d.property} can move/shrink the host away`;
      case "mask":
      case "mask-image": {
        const benign = arr(d.value).every((m) => {
          const o = rec(m);
          return o.type === "none" || rec(o.image).type === "none";
        });
        return benign ? null : "mask can mask the host away";
      }
      // Logical equivalents included (edge 7869739172 P1.2):
      // same value shape and <=1px/<=1% floor; auto/none pass.
      case "font-size": {
        const inner = rec(v.value);
        if (v.type !== "length") return ["xx-small", "x-small"].includes(str(v.type))
          ? "tiny font-size hides text/ring" : null;
        const dim = rec(inner.value);
        const px = inner.type === "percentage" ? Number(inner.value) * 16
          : pxEq(Number(dim.value), str(dim.unit));
        return px < 8 ? "font-size <8px hides text/ring" : null;
      }
      case "width":
      case "height":
      case "max-width":
      case "max-height":
      case "inline-size":
      case "block-size":
      case "max-inline-size":
      case "max-block-size": {
        const inner = rec(v.value);
        const dim = rec(inner.value);
        const tinySize = v.type === "length-percentage"
          && ((inner.type === "dimension" && (Number(dim.value) === 0
              || (dim.unit === "px" && Number(dim.value) <= 1)))
            || (inner.type === "percentage" && Number(inner.value) <= 0.01));
        return tinySize ? `${d.property} <=1px/1% collapses the host box` : null;
      }
      case "overflow":
      case "overflow-x":
      case "overflow-y": {
        const vals = d.property === "overflow" ? [str(v.x), str(v.y)] : [str(d.value)];
        return vals.some((x) => ["hidden", "clip", "scroll", "auto"].includes(x))
          ? "overflow clips the host/ring" : null;
      }
      case "container-type":
        // Size containment collapses a box with no definite size
        // (edge 7871440920 P2); inline-size containment does not.
        return str(d.value) === "size" ? "container-type:size collapses the host box" : null;
      case "container":
        // Shorthand form (edge 7871761183 P1.4): container:foo /
        // size is container-type:size; inline-size/normal pass.
        return ["inline-size", "normal"].includes(str(v.containerType)) ? null
          : "container shorthand size containment collapses the host box";
      case "interactivity":
        return str(d.value) === "auto" ? null : "interactivity inert makes the host inert";
      case "display": {
        const s = JSON.stringify(d.value);
        return s.includes('"none"') || s.includes('"contents"') ? "display removes the host box" : null;
      }
      case "position":
        return ["static", "relative"].includes(str(v.type)) ? null
          : `position:${str(v.type)} takes the host out of flow (offscreen kill)`;
      case "z-index":
        return v.type === "auto" || (v.type === "integer" && Number(v.value) >= 0) ? null
          : "negative z-index buries the host/ring";
      case "left": case "right": case "top": case "bottom":
      case "inset": case "inset-inline": case "inset-block":
      case "inset-inline-start": case "inset-inline-end":
      case "inset-block-start": case "inset-block-end": {
        // auto or exactly 0 only: any real offset on a suspect
        // rule can park the host offscreen (fail closed).
        const sides = v.type ? [v] : Object.values(v).map(rec);
        const bad = sides.some((side) => {
          if (side.type === "auto") return false;
          const inner = rec(side.value);
          if (side.type !== "length-percentage") return true;
          return inner.type === "percentage" ? Number(inner.value) !== 0
            : Number(rec(inner.value).value) !== 0;
        });
        return bad ? `${d.property} offset can park the host offscreen` : null;
      }
      case "margin": case "margin-top": case "margin-right":
      case "margin-bottom": case "margin-left": case "margin-inline":
      case "margin-block": case "margin-inline-start":
      case "margin-inline-end": case "margin-block-start":
      case "margin-block-end": {
        // auto, 0, or small positive px (shipped 16px/4px) only:
        // negative/huge/non-px margins push the host offscreen.
        const sides = v.type ? [v] : Object.values(v).map(rec);
        const bad = sides.some((side) => {
          if (side.type === "auto") return false;
          const inner = rec(side.value);
          if (side.type !== "length-percentage") return true;
          if (inner.type === "percentage") return Number(inner.value) !== 0;
          const dim = rec(inner.value);
          const n = Number(dim.value);
          return !(n === 0 || (dim.unit === "px" && n > 0 && n <= 64));
        });
        return bad ? `${d.property} can push the host offscreen` : null;
      }
      case "transform-origin": {
        // Far origin + in-bounds rotate swings the host
        // offscreen (edge 7873089689 P1.1): keywords, 0-100%,
        // or 0-640px-equivalent only; negative/var fail closed.
        const axisOk = (x: unknown): boolean => {
          const o = rec(x);
          if (o.type === "side" || o.type === "center") return true;
          if (o.type !== "length") return false;
          const inner = rec(o.value);
          if (inner.type === "percentage") {
            const n = Number(inner.value);
            return n >= 0 && n <= 1;
          }
          const dim = rec(inner.value);
          const n = Number(dim.value);
          const px = pxEq(n, str(dim.unit));
          return px >= 0 && px <= 640;
        };
        return axisOk(v.x) && axisOk(v.y) ? null
          : "transform-origin far from the host swings it offscreen";
      }
      default: return null;
    }
  };
  // Ancestor state pseudos (edge 7872625058 P1.1/P1.2):
  // focusing/hovering/pressing the host states every ancestor,
  // and :target can name one. Any such selector is scanned; the
  // scan loop applies boundedKill (small lift/press/ring shapes
  // pass, hiding/transform kills fail closed) instead of the
  // old blanket transform exemption.
  const stateRe = /:(focus-within|hover|active|target)\b/i;
  const suspect = (sel: string, ignoreState = false): boolean => {
    if (!ignoreState && stateRe.test(sel)) return true;
    // :has anywhere — any compound, class/id-qualified, nested
    // in :where — is suspect before every exemption (edge
    // 7870028597 P1.1/P1.2): the subject is an ancestor keyed
    // on the host, so its class/id/element identity proves
    // nothing. :is/:where/:not stay after the class/id
    // exemption below (blanket pseudo-first false-positives
    // shipped .site-header-nav:not(.site-header-panel)).
    if (/:has\b/i.test(sel)) return true;
    // Last compound: split on combinators outside []/()/quotes,
    // so a quoted attr value with spaces ([aria-label="Holmes
    // and Watson"]) is not torn into fake compounds.
    const compounds: string[] = [];
    let cur = "";
    let depth = 0;
    let quote = "";
    for (let i = 0; i < sel.length; i++) {
      const ch = sel[i];
      // Escaped char is inert (edge 7870894202 P1.1): \" does
      // not close a quote, \) / \  are not delimiters.
      if (ch === "\\" && i + 1 < sel.length) { cur += ch + sel[++i]; continue; }
      if (quote) { cur += ch; if (ch === quote) quote = ""; continue; }
      if (ch === '"' || ch === "'") { quote = ch; cur += ch; continue; }
      if (ch === "[" || ch === "(") depth++;
      if (ch === "]" || ch === ")") depth--;
      if (depth === 0 && /[\s>+~]/.test(ch)) {
        if (cur) compounds.push(cur);
        cur = "";
        continue;
      }
      cur += ch;
    }
    if (cur) compounds.push(cur);
    // Strip pseudo arguments before the class/id/element checks:
    // div:not(.foo) still matches the host, so the inner class
    // must not earn the class exemption (selectorText recursed
    // into arguments for the :has check above).
    // Quote-aware strip (edge 7870560831 P1.1; supersedes the
    // fixed-point regex strip of 7870272726 P1.1, which was
    // quote-blind: div:not([data-x=") .foo ("]) hid .foo inside
    // the strip span). Remove (...) groups respecting quotes
    // and nesting, then [...] groups likewise, so class/id
    // extraction sees only outside brackets+quotes.
    const stripGroups = (s: string, open: string, close: string): string => {
      let out = "";
      let depth = 0;
      let quote = "";
      for (let i = 0; i < s.length; i++) {
        const ch = s[i];
        if (ch === "\\" && i + 1 < s.length) {
          if (depth === 0) out += ch + s[i + 1];
          i++;
          continue;
        }
        if (quote) { if (depth === 0) out += ch; if (ch === quote) quote = ""; continue; }
        if (ch === '"' || ch === "'") { quote = ch; if (depth === 0) out += ch; continue; }
        if (ch === open) { depth++; continue; }
        if (ch === close && depth > 0) { depth--; continue; }
        if (depth === 0) out += ch;
      }
      return out;
    };
    const last = stripGroups(compounds.pop() ?? "", "(", ")");
    const bare = stripGroups(last, "[", "]");
    if (bare.includes("&") || bare.includes("\\")) return true; // escaped ident could name the host
    // Host classes are pinned pair-* only and it carries no id:
    // a last compound naming another class/id cannot match it.
    const classes = [...bare.matchAll(/\.([\w-]+)/g)].map((m) => m[1]);
    // Host-carriable classes only (child classes like
    // pair-host-hear cannot match the host div; a future
    // PairMoment value is a TD-04.6 (k) residual). The fragment
    // class .pair-host- is suspect too, defence in depth: if it
    // ever reached the DOM its kill rules are still scanned.
    if (classes.some((c) => hostClasses.has(c) || c === "pair-host-")) return true;
    if (classes.length > 0 || /#[\w-]/.test(bare)) return false;
    // HTML element/attribute/pseudo names are case-insensitive
    // (edge 7859127509 P1.2): DIV, [DATA-TESTID=...], [CLASS~=...]
    // all match the host. Class names stay case-sensitive above.
    // selectorText drops namespaces, so *|DIV arrives as DIV.
    // :is/:where/:not BEFORE the non-div exemption (edge
    // 7869739172 P1.1): article:is(.pair-host) is a host rule,
    // not a plain article rule. Class/id exemption above still
    // applies first for these (only :has jumps it, edge
    // 7870028597 P1.1).
    if (/:(is|where|has|not|matches|any)\b/i.test(bare)) return true;
    // A named non-div element type cannot match the host div
    // (article[aria-label] margin is not a host kill); div/*,
    // class/attr/pseudo-only compounds stay suspect below.
    const el = bare.match(/^([a-z][a-z0-9-]*)/i)?.[1].toLowerCase();
    if (el && el !== "div") return false;
    if (/\[(tabindex|class|role|aria-label|data-(testid|moment|surface|speaking|motion-live))/i.test(last)) return true;
    return /^(div|\*)?(:[a-z-]+)*$/i.test(bare) && !/^:(root|host)\b/i.test(bare);
  };
  const declName = (d: Decl): string => d.property === "unparsed"
    ? str(rec(rec(d.value).propertyId).property)
    : d.property === "custom" ? str(rec(d.value).name).toLowerCase()
    : d.property;
  // Last compound, combinators split outside []/()/quotes.
  const lastCompound = (sel: string): string => {
    let cur = "";
    let depth = 0;
    let quote = "";
    for (let i = 0; i < sel.length; i++) {
      const ch = sel[i];
      if (ch === "\\" && i + 1 < sel.length) { cur += ch + sel[++i]; continue; }
      if (quote) { cur += ch; if (ch === quote) quote = ""; continue; }
      if (ch === '"' || ch === "'") { quote = ch; cur += ch; continue; }
      if (ch === "[" || ch === "(") depth++;
      if (ch === "]" || ch === ")") depth--;
      if (depth === 0 && /[\s>+~]/.test(ch)) { cur = ""; continue; }
      cur += ch;
    }
    return cur;
  };
  // Plain named ancestors (edge 7872625058 P1.4): the subject
  // is a known wrapper of the host, so containment/visibility/
  // opacity/display kills on it hide the host with no state
  // pseudo needed. Qualified forms (body.foo, main#app) count;
  // :has/state subjects are handled by their own paths.
  // section is a real mount ancestor (pick-flag screen,
  // edge 7873089689 P1.2); element/universal-qualified named
  // classes (div.app, *.detective-bench) count too.
  const namedAncestorRe = /^(body|html|main|section|:root|(?:[a-z][\w-]*|\*)?\.(app|detective-bench|detective-screen))([.#[:]|$)/i;
  const plainAncestor = (sel: string): boolean =>
    !stateRe.test(sel) && !/:has\b/i.test(sel) && !/::(before|after)\b/i.test(sel)
    && namedAncestorRe.test(lastCompound(sel));
  const namedStateAncestor = (sel: string): boolean =>
    stateRe.test(sel) && namedAncestorRe.test(lastCompound(sel));
  // Bounded kill scan for state/plain-ancestor rules: every
  // killReason kill applies, except the shipped lift/press/ring
  // shapes, bounded — small-px translate (board-card -2px,
  // atlas-card -4px), <=15deg rotate (icon -12deg), 0.9-1.25
  // scale (press 0.965, plush 1.18), brightness-only filter,
  // visible outline (why-learn ring). var()/unparsed forms of
  // the transform family fail closed. Overflow alone passes
  // (shipped bench/scroll-lock); the state overflow+size combo
  // is checked in the scan loop.
  const smallPx = (x: unknown): boolean => {
    const o = rec(x);
    if (o.type === "dimension") {
      const dim = rec(o.value);
      const n = Number(dim.value);
      return n === 0 || (dim.unit === "px" && Math.abs(n) <= 8);
    }
    if (o.type === "length-percentage") return smallPx(o.value);
    if (o.type === "value") return smallPx({ type: "dimension", value: o.value });
    return false;
  };
  const smallAngle = (x: unknown): boolean => {
    const o = rec(x);
    const n = Number(o.value);
    if (!Number.isFinite(n)) return false;
    const deg = o.type === "deg" ? n : o.type === "rad" ? n * 180 / Math.PI
      : o.type === "turn" ? n * 360 : o.type === "grad" ? n * 0.9 : Number.NaN;
    return Math.abs(deg) <= 15;
  };
  const boundedScale = (x: unknown): boolean => {
    const o = rec(x);
    return o.type === "number" && Number(o.value) >= 0.9 - 1e-6 && Number(o.value) <= 1.25 + 1e-6; // float32 0.9 parses below the inclusive bound (edge P2)
  };
  // Numeric extractors for aggregate bounds (edge 7873089689
  // P1.1): bounded exemptions must not stack — repeated
  // functions in one rule and the same exemption on every
  // named ancestor compose in the browser, so translate/
  // rotate sums, scale/brightness/opacity products are
  // bounded per rule and across the named-ancestor chain.
  const pxOf = (x: unknown): number => {
    const o = rec(x);
    if (o.type === "dimension") {
      const dim = rec(o.value);
      return dim.unit === "px" ? Number(dim.value) : Number.NaN;
    }
    if (o.type === "length-percentage") return pxOf(o.value);
    if (o.type === "value") return pxOf({ type: "dimension", value: o.value });
    return Number.NaN;
  };
  const degOf = (x: unknown): number => {
    const o = rec(x);
    const n = Number(o.value);
    return o.type === "deg" ? n : o.type === "rad" ? n * 180 / Math.PI
      : o.type === "turn" ? n * 360 : o.type === "grad" ? n * 0.9 : Number.NaN;
  };
  type Contrib = { trans: number; rot: number; scaleX: number; scaleY: number; bright: number; opacity: number; zoom: number; pad: number; border: number; margin: number; origin: number };
  const contribOf = (decls: Decl[]): Contrib => {
    const c: Contrib = { trans: 0, rot: 0, scaleX: 1, scaleY: 1, bright: 1, opacity: 1, zoom: 1, pad: 0, border: 0, margin: 0, origin: 0 };
    // Largest px-equivalent length in a box decl (edge
    // 7873518988 P1.2): padding/border chain sums use it.
    const boxPx = (x: unknown): number => {
      const o = rec(x);
      let best = 0;
      if (o.type === "dimension") {
        const dim = rec(o.value);
        const n = Number(dim.value);
        const px = pxEq(n, str(dim.unit));
        best = Math.max(best, Number.isFinite(px) ? px : 9999);
      }
      if (o.type === "percentage") best = Math.max(best, Number(o.value) * 390);
      if (typeof o.unit === "string" && typeof o.value === "number") {
        const px = pxEq(o.value, o.unit);
        best = Math.max(best, Number.isFinite(px) ? px : 9999);
      }
      for (const y of Object.values(o)) {
        if (Array.isArray(y)) for (const z of y) best = Math.max(best, boxPx(z));
        else best = Math.max(best, boxPx(y));
      }
      return best;
    };
    for (const d of decls) {
      const v = rec(d.value);
      if (d.property === "transform") {
        for (const f of arr(d.value)) {
          const fn = rec(f);
          const t = str(fn.type);
          if (/^translate/.test(t)) {
            for (const a of Array.isArray(fn.value) ? fn.value : [fn.value]) {
              const px = pxOf(a);
              if (Number.isFinite(px)) c.trans += Math.abs(px);
            }
          } else if (/^rotate/.test(t)) {
            const deg = degOf(fn.value);
            if (Number.isFinite(deg)) c.rot += Math.abs(deg);
          } else if (/^scale/.test(t)) {
            const args = Array.isArray(fn.value) ? fn.value : [fn.value];
            const axes = t === "scaleY" ? ["scaleY"] : t === "scaleX" ? ["scaleX"]
              : ["scaleX", "scaleY"];
            axes.forEach((axis, i) => {
              const a = args[Math.min(i, args.length - 1)];
              if (rec(a).type === "number") c[axis as "scaleX"] *= Number(rec(a).value);
            });
          }
        }
      } else if (d.property === "translate" && d.value !== "none") {
        for (const a of [v.x, v.y]) {
          const px = pxOf(a);
          if (Number.isFinite(px)) c.trans += Math.abs(px);
        }
      } else if (d.property === "rotate" && d.value !== "none") {
        const deg = degOf(v.angle);
        if (Number.isFinite(deg)) c.rot += Math.abs(deg);
      } else if (d.property === "scale" && d.value !== "none") {
        if (rec(v.x).type === "number") c.scaleX *= Number(rec(v.x).value);
        if (rec(v.y).type === "number") c.scaleY *= Number(rec(v.y).value);
      } else if (d.property === "filter" && v.type === "filters") {
        for (const f of arr(v.value)) {
          const fn = rec(f);
          if (fn.type === "brightness") c.bright *= Number(rec(fn.value).value);
        }
      } else if (d.property === "opacity" && typeof d.value === "number") {
        c.opacity *= d.value;
      } else if (d.property === "custom") {
        // -webkit-opacity is opacity; zoom composes with scale
        // (edge 7873518988 P1.1/P1.2).
        const name = str(v.name).toLowerCase();
        const tok = rec(arr(v.value)[0]);
        const num = rec(tok.value);
        if (name === "-webkit-opacity" && tok.type === "token"
          && ["number", "percentage"].includes(str(num.type))) c.opacity *= Number(num.value);
        if (name === "zoom" && tok.type === "token"
          && ["number", "percentage"].includes(str(num.type))) c.zoom *= Number(num.value);
      } else if (d.property.startsWith("padding")) {
        c.pad += boxPx(d.value);
      } else if (d.property.startsWith("border")
        && !/color|style|radius/.test(d.property)) {
        c.border += boxPx(d.value);
      } else if (d.property.startsWith("margin")
        || (d.property === "custom"
          && /^-(webkit|moz)-margin-/.test(str(v.name).toLowerCase()))) {
        // Margin chain (edge 7873965272 P1.1): 64px passes per
        // named ancestor, x6 pushes the host offscreen.
        c.margin += boxPx(d.value);
      } else if (d.property === "transform-origin") {
        // Origin distance (px-equivalent, 100% = 640) for the
        // rotate x origin displacement bound (P1.2).
        for (const axis of [v.x, v.y]) {
          const o = rec(axis);
          if (o.type === "side") c.origin = Math.max(c.origin, 640);
          else if (o.type === "center") c.origin = Math.max(c.origin, 320);
          else if (o.type === "length") {
            const inner = rec(o.value);
            c.origin = Math.max(c.origin, inner.type === "percentage"
              ? Number(inner.value) * 640 : boxPx(axis));
          }
        }
      }
    }
    return c;
  };
  const aggKill = (c: Contrib, where: string): string | null =>
    c.trans > 8 ? `aggregate translate ${c.trans}px ${where} moves the host away`
    : c.rot > 15 ? `aggregate rotate ${c.rot}deg ${where} turns the host away`
    : Math.min(c.scaleX, c.scaleY) < 0.9 - 1e-6 || Math.max(c.scaleX, c.scaleY) > 1.25 + 1e-6
      ? `aggregate scale ${c.scaleX}x${c.scaleY} ${where} shrinks/blows up the host`
    : c.bright < 0.5 - 1e-6 ? `aggregate brightness ${c.bright} ${where} fades the host away`
    : c.opacity < 0.5 - 1e-6 ? `aggregate opacity ${c.opacity} ${where} fades the host/ring`
    // Cross-mechanism composition (edge 7873518988 P1.1/P1.2):
    // opacity x brightness fade, zoom x scale blow-up, padding/
    // border chain displacement, rotate x origin swing.
    : c.opacity * c.bright < 0.5 - 1e-6
      ? `aggregate opacity x brightness ${c.opacity * c.bright} ${where} fades the host away`
    : c.zoom > 2 + 1e-6 || c.zoom * Math.max(c.scaleX, c.scaleY) > 2 + 1e-6
      ? `aggregate zoom x scale ${c.zoom * Math.max(c.scaleX, c.scaleY)} ${where} blows up the host`
    : c.pad > 96 ? `aggregate padding ${c.pad}px ${where} pushes the host away`
    : c.border > 32 ? `aggregate border ${c.border}px ${where} pushes the host away`
    : c.margin > 96 ? `aggregate margin ${c.margin}px ${where} pushes the host away`
    : Math.sin(Math.min(c.rot, 90) * Math.PI / 180) * c.origin > 64
      ? `rotate x transform-origin swing ${where} moves the host away`
    : null;
  const boundedKill = (d: Decl, namedState: boolean, named = false): string | null => {
    const name = declName(d);
    const v = rec(d.value);
    if (name.startsWith("overflow")) return null;
    if (name === "pointer-events" && !named) return null; // classed state decor may go tap-through; host/named may not
    if (named && (name.startsWith("padding") || name.startsWith("border"))) {
      // Box displacement on a named ancestor (edge 7873089689
      // P1.2): padding <=64px, border width <=16px per side;
      // var()/unparsed forms fail closed. Border colour/style/
      // radius carry no displacement and pass.
      if (/^border(-(top|right|bottom|left|inline|block)(-(start|end))?)?-(color|style)$/.test(name)
        || name.startsWith("border-radius") || name.includes("radius")) return null;
      const bound = name.startsWith("padding") ? 64 : 16;
      let bad = d.property === "unparsed" || d.property === "custom";
      const walk = (x: unknown): void => {
        const o = rec(x);
        if (o.type === "dimension") {
          const dim = rec(o.value);
          const n = Number(dim.value);
          const px = pxEq(n, str(dim.unit));
          if (!(px >= 0 && px <= bound)) bad = true;
        }
        if (o.type === "percentage" && Number(o.value) > 0.25) bad = true;
        if (typeof o.unit === "string" && typeof o.value === "number") {
          const px = pxEq(o.value, o.unit);
          if (!(px >= 0 && px <= bound)) bad = true;
        }
        for (const y of Object.values(o)) {
          if (Array.isArray(y)) y.forEach(walk); else walk(y);
        }
      };
      walk(d.value);
      return bad ? `${name} on a named ancestor pushes/clips the host (bound ${bound}px)` : null;
    }
    if (name === "color" && d.property === "unparsed") {
      // Shipped hover/body colour is var(--token); only a named
      // ancestor in a state rule fails closed (ring currentColor).
      return namedState ? "unparsed/var() color on a named ancestor state rule fails closed" : null;
    }
    if (d.property === "transform") {
      const ok = arr(d.value).every((f) => {
        const fn = rec(f);
        const arg = fn.value;
        switch (str(fn.type)) {
          case "translateX": case "translateY": case "translateZ":
            return smallPx(arg);
          case "translate": case "translate3d":
            return arr(arg).every(smallPx);
          case "rotate": case "rotateX": case "rotateY": case "rotateZ":
            return smallAngle(arg);
          case "scale": case "scale3d":
            return arr(arg).every(boundedScale);
          case "scaleX": case "scaleY": case "scaleZ":
            return boundedScale(arg);
          default: return false;
        }
      });
      return ok ? null : "unbounded transform on a state/ancestor rule can hide the host";
    }
    if (d.property === "translate") {
      return d.value === "none" || [v.x, v.y, v.z].every((x) => x === undefined || smallPx(x))
        ? null : "unbounded translate on a state/ancestor rule can move the host away";
    }
    if (d.property === "scale") {
      return d.value === "none" || [v.x, v.y].every((x) => x === undefined || boundedScale(x))
        ? null : "unbounded scale on a state/ancestor rule can shrink the host away";
    }
    if (d.property === "rotate") {
      return d.value === "none" || smallAngle(v.angle)
        ? null : "unbounded rotate on a state/ancestor rule can turn the host away";
    }
    if (d.property === "filter") {
      const ok = v.type === "none" || (v.type === "filters" && arr(v.value).every((f) => {
        const fn = rec(f);
        const inner = rec(fn.value);
        return fn.type === "brightness"
          && ((inner.type === "number" && Number(inner.value) >= 0.5)
            || (inner.type === "percentage" && Number(inner.value) >= 0.5));
      }));
      return ok ? null : "filter on a state/ancestor rule can fade/blur the host away";
    }
    return killReason(d);
  };
  // Overflow+definite-size combo (edge 7871440920 P1.4, widened
  // edge 7871761183 P1.1/P1.5): the broad-selector overflow
  // exemption below (shipped body scroll-lock) composed with a
  // definite size into a clip kill — 17px/32px/2rem/5vh clipped
  // caption+controls, so no px threshold is justified: ANY
  // definite size (length-percentage, vendor logical alias,
  // var()/calc, aspect-ratio derivation, definite grid track,
  // flex-basis) aggregated across ALL suspect rules/sheets with
  // a clipping overflow (incl. logical overflow-block/inline)
  // fails closed, split cascade included. Overflow alone
  // (scroll-lock) and classed bench (non-suspect) still pass.
  const sizeProps = new Set(["width", "height", "max-width", "max-height",
    "inline-size", "block-size", "max-inline-size", "max-block-size",
    "flex-basis", "aspect-ratio", "flex", "grid",
    "grid-auto-rows", "grid-auto-columns",
    "grid-template-rows", "grid-template-columns", "grid-template"]);
  const overflowClip = (d: Decl): boolean => {
    const v = rec(d.value);
    if (d.property === "unparsed") return str(rec(v.propertyId).property).startsWith("overflow");
    if (d.property === "custom") {
      return ["overflow-block", "overflow-inline"].includes(str(v.name).toLowerCase())
        && arr(v.value).some((t) => ["hidden", "clip", "scroll", "auto"]
          .includes(str(rec(rec(t).value).value).toLowerCase()));
    }
    if (!d.property.startsWith("overflow")) return false;
    const vals = d.property === "overflow" ? [str(v.x), str(v.y)] : [str(d.value)];
    return vals.some((x) => ["hidden", "clip", "scroll", "auto"].includes(x));
  };
  // Definite grid track: any positive length/percentage in the
  // track list (minmax(0,1fr) shipped shape has only 0/fr).
  const definiteTrack = (v: unknown): boolean => {
    const o = rec(v);
    if (o.type === "dimension" && Number(rec(o.value).value) > 0) return true;
    if (o.type === "percentage" && Number(o.value) > 0) return true;
    return Object.values(o).some((x) => Array.isArray(x)
      ? x.some(definiteTrack) : definiteTrack(x));
  };
  const definiteSize = (d: Decl): boolean => {
    const v = rec(d.value);
    if (d.property === "unparsed") return sizeProps.has(str(rec(v.propertyId).property));
    if (d.property === "custom") {
      // Custom-form shorthand/auto-track (edge 7872211370
      // P1.1) fails closed like the unparsed/var form.
      if (sizeProps.has(str(v.name).toLowerCase())) return true;
      if (!/^-webkit-(max-)?logical-(width|height)$/.test(str(v.name).toLowerCase())) return false;
      const toks = arr(v.value).map(rec);
      const ident = str(rec(toks[0]?.value).value).toLowerCase();
      return !(toks.length === 1 && (ident === "auto" || ident === "none"));
    }
    if (d.property === "aspect-ratio") return Array.isArray(v.ratio);
    // Shorthand/auto-track derivations (edge 7872211370
    // P1.1): flex basis length-percentage (flex:none/auto
    // basis auto passes), grid/grid-auto track lists via
    // definiteTrack (grid:none, fr tracks, auto/minmax(0,1fr)
    // auto-tracks pass).
    if (d.property === "flex") return str(rec(v.basis).type) === "length-percentage";
    if (d.property === "grid" || d.property.startsWith("grid-")) return definiteTrack(d.value);
    if (!sizeProps.has(d.property)) return false;
    // auto/none/content keywords size to content, no clip;
    // length-percentage and any unknown form are definite.
    return !["auto", "none", "fit-content", "min-content",
      "max-content", "content"].includes(str(v.type));
  };
  // Small definite size for plain/state overflow aggregation
  // (edge 7873089689 P1.2): 10px clips, shipped bench 132px
  // passes; var()/unparsed size fails closed with a clip.
  const smallSize = (d: Decl): boolean => {
    if (!definiteSize(d)) return false;
    if (d.property === "unparsed" || d.property === "custom") return true;
    // Axis bounds (edge 7873965272 P1.3): a definite width
    // under half the 320px minimum phone, or height under the
    // 128px clip bound (shipped 132px bench passes), clips.
    // All units convert via pxEq; unknown units fail closed.
    const bound = /width|inline|flex|column/.test(d.property) ? 160 : 128;
    const dimSmall = (x: unknown): boolean => {
      const o = rec(x);
      if (o.type === "percentage") return Number(o.value) < 0.5;
      if (o.type === "dimension") {
        const dim = rec(o.value);
        if (dim.unit === "fr") return false;
        const px = pxEq(Number(dim.value), str(dim.unit));
        return !Number.isFinite(px) || (px > 0 && px < bound);
      }
      return Object.values(o).some((y) => Array.isArray(y)
        ? y.some(dimSmall) : dimSmall(y));
    };
    if (d.property === "grid" || d.property.startsWith("grid-")) {
      return dimSmall(d.value);
    }
    if (d.property === "flex") return dimSmall(rec(d.value).basis);
    if (d.property === "aspect-ratio") {
      // Ratio alone on a phone-width ancestor derives a
      // clipped height (or width) past 3:1 either way; the
      // width+aspect cross-decl case is aggregated below.
      const ratio = arr(rec(d.value).ratio).map(Number);
      return ratio.length === 2 && ratio[1] > 0
        && (ratio[0] / ratio[1] > 3 || ratio[0] / ratio[1] < 1 / 3);
    }
    const v = rec(d.value);
    if (v.type !== "length-percentage") return false;
    return dimSmall(v.value);
  };
  // Definite px size of a width/height decl, for aspect
  // cross-decl derivation (width:132px + aspect-ratio:4/1
  // derives a 33px height under a clip).
  const sizePx = (d: Decl): number => {
    const v = rec(d.value);
    if (v.type !== "length-percentage") return Number.NaN;
    const inner = rec(v.value);
    if (inner.type === "percentage") return Number(inner.value) * 390;
    const dim = rec(inner.value);
    return pxEq(Number(dim.value), str(dim.unit));
  };
  const sheets = [cssText, ...otherCssTexts];
  const scanned = new Set(sheetPaths);
  let clipSel: string | null = null;
  let sizeSel: string | null = null;
  // Named shipped scroll-locks (overflow-x:clip on body keyed to
  // screens the pair never mounts on): the only overflow-side
  // exemption from aggregation, exact selectors only — any other
  // suspect clipping overflow aggregates and fails closed.
  const scrollLocks = new Set(["body:has(.home-v5)", "body:has(.why-learn-screen)"]);
  const pseudoAgg = new Map<string, Map<string, Decl>>();
  // Named-ancestor chain aggregate + plain/state clip+size
  // per subject base (edge 7873089689 P1.1/P1.2).
  const chain: Contrib = { trans: 0, rot: 0, scaleX: 1, scaleY: 1, bright: 1, opacity: 1, zoom: 1, pad: 0, border: 0, margin: 0, origin: 0 };
  const clipSize = new Map<string, { clip: boolean; small: boolean; w: number; h: number; ratio: number; classed?: boolean }>();
  const baseKey = (sel: string): string => lastCompound(sel)
    .replace(/:(focus-within|hover|active|target)\b/gi, "")
    .replace(/^[a-z][\w-]*(?=\.)/i, "").replace(/^\*(?=\.)/, "").toLowerCase();
  // Animation fade (edge 7873965272 P1.5): keyframes from
  // every sheet, so a cross-sheet name still resolves; an
  // unresolvable/var() animation on a scanned subject fails
  // closed. Bounded kill: shipped wobble rotate/translate
  // keyframes pass, opacity/visibility/scale kills red.
  const keyframes = new Map<string, { all: Decl[]; end: Decl[]; start: Decl[] }>();
  for (const sheet of sheets) {
    try {
      for (const [name, frames] of parseKeyframes(sheet)) {
        const prev = keyframes.get(name);
        keyframes.set(name, { all: [...(prev?.all ?? []), ...frames.all], end: frames.end, start: frames.start });
      }
    } catch { return "unparseable stylesheet fails closed"; }
  }
  // Subject parity (edge 7874388522 P1.1): control/keyframe
  // subjects scan the full killProps geometry/mask/font/outline
  // set, not a fade-only subset. Position alone passes (shipped
  // absolute icons/buttons); offsets are bounded, not zero-only.
  const subjectKillProps = new Set([...killProps, "font-size", "flex-basis", "zoom",
    "min-width", "min-height", "min-inline-size", "min-block-size",
    "r", "rx", "ry", "cx", "cy", "x", "y", "d", "stroke-dasharray",
    "stroke-dashoffset", "box-shadow", "-webkit-text-fill-color", "color",
    "width", "height", "max-width", "max-height", "max-inline-size", "max-block-size"]);
  const subjectKill = (d: Decl): string | null => {
    const name = declName(d);
    if (name === "position" || name.startsWith("overflow")) return null;
    if (/^(left|right|top|bottom|inset)/.test(name)) {
      if (d.property === "unparsed" || d.property === "custom") {
        return `unparsed/var() ${name} on a subject fails closed`;
      }
      const v = rec(d.value);
      const sides = v.type ? [v] : Object.values(v).map(rec);
      const bad = sides.some((side) => {
        if (side.type === "auto") return false;
        const inner = rec(side.value);
        if (side.type !== "length-percentage") return true;
        if (inner.type === "percentage") return Math.abs(Number(inner.value)) > 0.5;
        const dim = rec(inner.value);
        const px = pxEq(Number(dim.value), str(dim.unit));
        return !Number.isFinite(px) || Math.abs(px) > 64;
      });
      return bad ? `${name} offset parks a subject offscreen` : null;
    }
    if (/^mask/.test(name) && !/mask-(size|position)$/.test(name)) {
      const alphas: number[] = [];
      const walk = (x: unknown): void => {
        const o = rec(x);
        if (typeof o.alpha === "number") alphas.push(o.alpha);
        for (const y of Object.values(o)) {
          if (Array.isArray(y)) y.forEach(walk); else walk(y);
        }
      };
      walk(d.value);
      return alphas.length > 0 && Math.max(...alphas) < 0.5
        ? "mask with no opaque stop masks a subject away" : null;
    }
    if (/^(padding|border)/.test(name) && !/color|style|radius/.test(name)) {
      const bound = name.startsWith("padding") ? 64 : 16;
      const vars = varNames(d);
      const varBad = vars.some((n) => varDimPx(n) > bound
        || (!customProps.has(n) && name.startsWith("padding")));
      return maxDimPx(d.value) > bound || varBad
        ? `${name} on a subject pushes/clips it (bound ${bound}px)` : null;
    }
    if (/^(min-|flex-basis)/.test(name)) {
      const v = rec(d.value);
      const inner = rec(v.value);
      const dim = rec(inner.value);
      const tiny = v.type === "length-percentage"
        && ((inner.type === "dimension" && pxEq(Number(dim.value), str(dim.unit)) <= 1)
          || (inner.type === "percentage" && Number(inner.value) <= 0.01));
      return tiny ? `${name} <=1px collapses a subject box` : null;
    }
    // Control/subject prop parity (edge 7874940972 P1.5/P1.1):
    // flex/aspect/letter-spacing/text-indent/mask-size, svg
    // paint, offset-path displacement, backdrop blur — same
    // kill by another property name.
    const signedDims = (x: unknown, out: number[] = []): number[] => {
      const o = rec(x);
      if (o.type === "dimension") {
        const dim = rec(o.value);
        out.push(pxEq(Number(dim.value), str(dim.unit)));
      }
      if (typeof o.unit === "string" && typeof o.value === "number") {
        out.push(pxEq(o.value, o.unit));
      }
      if (o.type === "percentage") out.push(Number(o.value) * 390);
      for (const y of Object.values(o)) {
        if (Array.isArray(y)) y.forEach((z) => signedDims(z, out));
        else signedDims(y, out);
      }
      return out;
    };
    if (/^(fill|stroke)(-opacity)?$/.test(name)) {
      const alphas: number[] = [];
      const walkA = (x: unknown): void => {
        const o = rec(x);
        if (typeof o.alpha === "number") alphas.push(o.alpha);
        for (const y of Object.values(o)) {
          if (Array.isArray(y)) y.forEach(walkA); else walkA(y);
        }
      };
      walkA(d.value);
      const num = typeof d.value === "number" ? d.value : Number.NaN;
      return (alphas.length > 0 && Math.max(...alphas) < 0.5)
        || (Number.isFinite(num) && num < 0.5)
        || d.property === "unparsed"
        ? `${name} transparent paints a subject away` : null;
    }
    if (name.startsWith("offset-")) {
      const toks = JSON.stringify(d.value).toLowerCase();
      return toks.includes('"none"') && !toks.includes("path")
        ? null : `${name} displaces a subject along a path`;
    }
    if (name === "backdrop-filter" || name === "-webkit-backdrop-filter") {
      const bad = arr(rec(d.value).value).some((f) => {
        const fn = rec(f);
        if (fn.type === "blur") return signedDims(fn.value).some((px) => !(px <= 8));
        if (fn.type === "brightness" || fn.type === "opacity") {
          return Number(rec(fn.value).value) < 0.5;
        }
        return false;
      });
      return bad || d.property === "unparsed"
        ? "backdrop-filter blurs/darkens a subject away" : null;
    }
    // Text-fill / SVG geometry / dash / inset shadow / var
    // colour parity (edge 7875488066 P1.3/P1.4): same kill by
    // another property name, keyframes included.
    if (name === "-webkit-text-fill-color" || name === "color") {
      // Alpha forms (P1.4): rgba(0,0,0,0) / color-mix(...
      // transparent 100%) parse to a nested colour token with
      // alpha 0 — any alpha <50% anywhere, var graph included.
      const j = JSON.stringify(d.value).toLowerCase();
      const vars = varNames(d);
      return alphaZero(d.value) || alphaLtHalf(j) || j.includes('"transparent"')
        || vars.some((n) => {
            const gj = varGraphJson(n);
            return gj.includes("transparent") || alphaNearZero(gj);
          })
        ? `${name} transparent paints a subject away` : null;
    }
    if (/^(r|rx|ry|cx|cy|x|y)$/.test(name)) {
      const dims = signedDims(d.value);
      const nums = [...JSON.stringify(d.value)
        .matchAll(/"type":"number","value":(-?[\d.]+)/g)].map((m) => Number(m[1]));
      // Defined-var geometry (P1.1): circle{r:var(--r)} --r:0
      // resolves through the graph; an undefined var fails
      // closed (no shipped var() geometry).
      const vars = varNames(d);
      const varVals = vars.flatMap((n) => varGraphNums(n));
      const vals = [...(dims.length ? dims : nums), ...varVals];
      if (vars.some((n) => !customProps.has(n))) {
        return `unresolved var() ${name} fails closed`;
      }
      return /^(r|rx|ry)$/.test(name)
        ? (vals.some((x) => x <= 1) ? `${name} <=1 collapses SVG geometry` : null)
        : (vals.some((x) => Math.abs(x) > 64) ? `${name} parks SVG geometry offscreen` : null);
    }
    if (name === "d") {
      const j = JSON.stringify(d.value);
      const path = /"value":"([^"]*)"/.exec(j)?.[1] ?? "";
      // Drawn length (P1.4): path("M0 0 L0.1 0") has two
      // commands but draws 0.1 units — sum point-to-point
      // distance over the coordinate pairs.
      const coords = [...path.matchAll(/-?[\d.]+/g)].map((m) => Number(m[0]));
      let drawn = 0;
      for (let i = 2; i + 1 < coords.length; i += 2) {
        drawn += Math.hypot(coords[i] - coords[i - 2], coords[i + 1] - coords[i - 1]);
      }
      return d.property === "unparsed" || drawn < 2
        ? "d:path() with no drawn segment erases SVG geometry" : null;
    }
    if (name === "stroke-width") {
      // Stroke bound (P1.4): shipped <=8; 9999 paints over.
      return declDimPx(d) > 32
        || varNames(d).some((n) => varGraphNums(n).some((x) => x > 32))
        ? "stroke-width paints over a subject" : null;
    }
    if (name === "stroke-dasharray") {
      const nums = [...[...JSON.stringify(d.value)
        .matchAll(/"value":(-?[\d.]+)/g)].map((m) => Number(m[1])),
        ...varNames(d).flatMap((n) => varGraphNums(n))];
      return nums.some((x) => x >= 390)
        || (nums.includes(0) && nums.some((x) => x > 10))
        ? "stroke-dasharray gaps the whole stroke away" : null;
    }
    if (name === "box-shadow") {
      const j = JSON.stringify(d.value).toLowerCase();
      return (j.includes('"inset":true') || j.includes('"value":"inset"')) && declDimPx(d) > 16
        ? "inset box-shadow paints over a subject" : null;
    }
    if (/^(width|height|max-width|max-height|max-inline-size|max-block-size)$/.test(name)) {
      const v = rec(d.value);
      const inner = rec(v.value);
      const dim = rec(inner.value);
      const tiny = v.type === "length-percentage"
        && ((inner.type === "dimension" && pxEq(Number(dim.value), str(dim.unit)) <= 1)
          || (inner.type === "percentage" && Number(inner.value) <= 0.01));
      return tiny ? `${name} <=1px collapses a subject box` : null;
    }
    if (name === "flex") {
      const basis = rec(rec(d.value).basis);
      const dims = signedDims(basis);
      return d.property === "unparsed"
        || (Number(rec(d.value).grow) === 0 && dims.length > 0
          && Math.max(...dims) <= 1)
        ? "flex basis collapses a subject box" : null;
    }
    if (name === "aspect-ratio") {
      const ratio = arr(rec(d.value).ratio).map(Number);
      return d.property === "unparsed"
        || (ratio.length === 2 && ratio[1] > 0
          && (ratio[0] / ratio[1] > 10 || ratio[0] / ratio[1] < 0.1))
        ? "aspect-ratio collapses a subject axis" : null;
    }
    if (name === "letter-spacing") {
      return signedDims(d.value).some((px) => px < -8)
        ? "letter-spacing crushes subject text" : null;
    }
    if (name === "text-indent") {
      return d.property === "unparsed"
        || signedDims(d.value).some((px) => Math.abs(px) > 64)
        ? "text-indent pushes subject text away" : null;
    }
    if (/^(-webkit-)?mask-(size|position)$/.test(name)) {
      const dims = signedDims(d.value);
      return d.property === "unparsed"
        || (dims.length > 0 && Math.max(...dims) <= 1)
        || dims.some((px) => Math.abs(px) > 390)
        ? `${name} masks a subject away` : null;
    }
    if (name === "font") {
      const dims = signedDims(rec(d.value).size);
      return (d.property === "unparsed" && varNames(d).length > 0)
        || dims.some((px) => px > 64 || (px > 0 && px < 8))
        ? "font shorthand size hides/blows up a subject" : null;
    }
    return subjectKillProps.has(name) ? boundedKill(d, false, true) : null;
  };
  // Button/svg/video subject (edge 7873965272 P1.4): element
  // subject incl. :is/:where spelling and [type]/[role]
  // button attributes in the last compound.
  const controlSubject = (sel: string): boolean => {
    const last = lastCompound(sel);
    return /(^|[:(,])(button|svg|video|canvas)([.#[:),]|$)/i.test(last)
      || /\[(type|role)\s*=\s*"(button)"/i.test(last);
  };
  // Keyframe parity (edge 7874388522 P1.2): every keyframe decl
  // is subject-scanned; unenumerated props fail closed outside a
  // benign paint/geometry list. Composition: static rule contrib
  // x keyframe contrib (opacity .51 x brightness .51) aggregates.
  const benignKeyframe = /^(background|border-color|border-radius|animation-timing-function)/;
  // Resting-state animation scan (edge 7874940972 P1.2): the
  // frame a subject rests in is direction/fill/play-state/
  // delay/count aware — reverse+forwards rests on from,
  // backwards+delay shows from during the delay, paused shows
  // its first frame. endOnly subjects (plain classed/div) scan
  // resting frames only; named/control subjects scan all frames.
  const animationKill = (rule: CssRule, endOnly = false): string | null => {
    const longhand = (n: string): string[] => rule.raw
      .filter((d) => declName(d) === n)
      .flatMap((d) => arr(d.value).map((a) => str(a) || str(rec(a).value)));
    const fillLH = longhand("animation-fill-mode");
    const dirLH = longhand("animation-direction");
    const playLH = longhand("animation-play-state");
    const delayLH = rule.raw.filter((d) => declName(d) === "animation-delay")
      .flatMap((d) => arr(d.value).map((a) => Number(rec(a).value) || 0));
    const countLH = rule.raw.filter((d) => declName(d) === "animation-iteration-count")
      .flatMap((d) => arr(d.value).map((a) => Number(rec(a).value) || 0));
    // Var() animation components (edge 7875488066 P1.1): a var
    // resolving to a direction/fill/play keyword, a time, or a
    // count makes the resting frame unknowable statically —
    // scan every frame. Easing vars (cubic-bezier defs) pass.
    const varAnyFrame = rule.raw.some((d) => {
      if (!declName(d).startsWith("animation")) return false;
      if (declName(d) === "animation-timing-function") return false;
      return varNames(d).some((n) => {
        const defs = customProps.get(n) ?? [];
        if (defs.length === 0) {
          // Undefined var: the fallback is the resting value —
          // a time/number/keyword fallback (var(--t,-.5s))
          // rests anywhere like a defined one (P1.1).
          const j = JSON.stringify(d.value).toLowerCase();
          return /reverse|forwards|backwards|both|paused/.test(j)
            || !/"fallback":(?!null)/.test(j)
            || /"value":-/.test(j)
            || /"type":"number","value":\d+\.\d+/.test(j);
        }
        const j = varGraphJson(n);
        return /reverse|forwards|backwards|\bboth\b|paused/.test(j)
          || (/"type":"(number|time|dimension)"/.test(j)
            && !j.includes("cubic") && !j.includes("bezier"));
      });
    });
    type Entry = { anim: string; fill: string; dir: string; play: string;
      delay: number; count: number };
    const entries: Entry[] = [];
    for (const d of rule.raw) {
      const name = declName(d);
      if (name !== "animation" && name !== "animation-name") continue;
      if (d.property === "unparsed" || d.property === "custom") {
        // var() name (animation:var(--a) .1s forwards): no ident
        // token naming scanned keyframes => fail closed. A named
        // animation with var() timing still scans its frames.
        const toks = JSON.stringify(d.value);
        const idents = [...toks.matchAll(/"type":"ident","value":"([\w-]+)"/g)]
          .map((m) => m[1]);
        const named = idents.find((i) => keyframes.has(i));
        if (!named) return `unparsed/var() ${name} on a scanned subject fails closed`;
        entries.push({ anim: named,
          fill: /forwards|both/.test(toks) ? "both" : /backwards/.test(toks) ? "backwards" : "none",
          dir: /alternate-reverse/.test(toks) ? "alternate-reverse"
            : /alternate/.test(toks) ? "alternate" : /reverse/.test(toks) ? "reverse" : "normal",
          play: /paused/.test(toks) ? "paused" : "running",
          delay: 0, count: 1 });
        continue;
      }
      if (name === "animation") {
        for (const a of arr(d.value).map(rec)) {
          entries.push({ anim: str(rec(a.name).value),
            fill: str(a.fillMode) || "none", dir: str(a.direction) || "normal",
            play: str(a.playState) || "running",
            delay: Number(rec(a.delay).value) || 0,
            count: rec(a.iterationCount).type === "infinite" ? Number.POSITIVE_INFINITY
              : Number(rec(a.iterationCount).value) || 1 });
        }
      } else {
        for (const a of arr(d.value)) {
          entries.push({ anim: str(rec(a).value), fill: "none", dir: "normal",
            play: "running", delay: 0, count: 1 });
        }
      }
    }
    // Split longhands override the shorthand lists (same rule).
    entries.forEach((e, i) => {
      if (fillLH.length) e.fill = fillLH[i % fillLH.length];
      if (dirLH.length) e.dir = dirLH[i % dirLH.length];
      if (playLH.length) e.play = playLH[i % playLH.length];
      if (delayLH.length) e.delay = delayLH[i % delayLH.length];
      if (countLH.length) e.count = countLH[i % countLH.length];
    });
    for (const e of entries) {
      if (!e.anim || e.anim === "none") continue;
      const frames = keyframes.get(e.anim);
      if (!frames) return `animation ${e.anim} has no scanned @keyframes (fails closed)`;
      const first = e.dir === "reverse" || e.dir === "alternate-reverse"
        ? frames.end : frames.start;
      const last = e.dir === "normal" ? frames.end
        : e.dir === "reverse" ? frames.start
        : !Number.isFinite(e.count) ? [...frames.start, ...frames.end]
        : (e.count % 2 === 1) === (e.dir === "alternate") ? frames.end : frames.start;
      const resting: Decl[] = [];
      if (e.play === "paused") resting.push(...first);
      if ((e.fill === "backwards" || e.fill === "both") && e.delay > 0) {
        resting.push(...first);
      }
      if ((e.fill === "forwards" || e.fill === "both")
        && Number.isFinite(e.count)) resting.push(...last);
      // Fractional count rests mid-iteration; paused with a
      // negative delay rests mid-frame; var() components rest
      // anywhere (P1.1) — any-frame resting state.
      const anyFrame = varAnyFrame
        || (Number.isFinite(e.count) && e.count % 1 !== 0)
        || (e.play === "paused" && e.delay < 0);
      const decls = anyFrame ? frames.all : endOnly ? resting : frames.all;
      if (decls.length === 0) continue;
      // Keyframe custom-prop kill (edge 7874940972 P1.2):
      // @keyframes x{to{--o:0}} + opacity:var(--o) rests invisible.
      const kfVars = new Map<string, string>();
      for (const kd of decls) {
        if (declName(kd).startsWith("--")) {
          kfVars.set(declName(kd), JSON.stringify(kd.value).toLowerCase());
        }
      }
      for (const d of rule.raw) {
        if (declName(d).startsWith("animation")) continue;
        for (const ref of varNames(d)) {
          const v = kfVars.get(ref);
          if (v && /"value":0[,\]}]|transparent|"hidden"|"none"/.test(v)) {
            return `animation ${e.anim} keyframe ${ref} kill via var() in ${declName(d)}`;
          }
        }
      }
      for (const kd of decls) {
        if (declName(kd).startsWith("--")) continue;
        // Resting transform: bounded, not exempt — translate
        // 999% / scale 0 rests displaced/shrunk (P1.2); shipped
        // centring translate(-50%) and small wobble pass.
        let kill: string | null = null;
        if (["transform", "translate", "scale", "rotate"].includes(declName(kd))) {
          const c = contribOf([kd]);
          const pcts = [...JSON.stringify(kd.value)
            .matchAll(/"type":"percentage","value":(-?[\d.]+)/g)]
            .map((m) => Math.abs(Number(m[1])));
          kill = c.trans > 64 || pcts.some((x) => x > 1)
            || Math.min(c.scaleX, c.scaleY) < 0.5
            || Math.max(c.scaleX, c.scaleY) > 2 || c.rot > 45
            ? `${declName(kd)} rests displaced/shrunk` : null;
        } else {
          kill = subjectKill(kd)
            ?? (subjectKillProps.has(declName(kd)) || benignKeyframe.test(declName(kd))
              ? null : `unenumerated keyframe ${declName(kd)} fails closed`);
        }
        if (kill) return `animation ${e.anim} keyframe kill: ${kill}`;
      }
      const agg = aggKill(contribOf([...rule.raw.filter((x) =>
        !declName(x).startsWith("animation")), ...decls]),
        `in animation ${e.anim} keyframe x static rule`);
      if (agg) return agg;
    }
    return null;
  };
  // Custom-property definitions across sheets (edge 7874388522
  // P1.3/P1.4): var() paint/box exemptions resolve against them;
  // a var defined huge/opaque cannot hide behind a transparent
  // fallback or a dimension-free token stream.
  // All definitions per name (edge 7874940972 P1.4): last-wins
  // hid a scoped huge def behind a later :root small def
  // (.wrap{--p:9999px}:root{--p:12px}); resolution is worst-case
  // over every definition, recursively through var() chains.
  const customProps = new Map<string, Decl[]>();
  for (const sheet of sheets) {
    try {
      for (const rule of parseCssRules(sheet)) {
        for (const d of rule.raw) {
          if (declName(d).startsWith("--")) {
            customProps.set(declName(d), [...(customProps.get(declName(d)) ?? []), d]);
          }
        }
        for (const [name, defs] of propertyInitials(sheet)) {
          customProps.set(name, [...(customProps.get(name) ?? []), ...defs]);
        }
      }
    } catch { return "unparseable stylesheet fails closed"; }
  }
  const varDimPx = (name: string, seen = new Set<string>()): number => {
    if (seen.has(name)) return 9999; // cyclic var() fails closed
    seen.add(name);
    let best = 0;
    for (const def of customProps.get(name) ?? []) {
      best = Math.max(best, maxDimPx(def.value));
      for (const ref of varNames(def)) {
        if (ref !== name) best = Math.max(best, varDimPx(ref, seen));
      }
    }
    return best;
  };
  // Dimension carried by a decl incl. var()/calc() tokens,
  // recursively resolved (edge 7874940972 P1.4).
  const declDimPx = (d: Decl): number => Math.max(maxDimPx(d.value),
    ...varNames(d).map((n) => varDimPx(n)), 0);
  const varNames = (d: Decl): string[] =>
    [...JSON.stringify(d.value).matchAll(/--[\w-]+/g)].map((m) => m[0]);
  // Transitive var() graph (edge 7876067976 P1.1): one hop
  // (--d:var(--e), --e:reverse) defeated every direct-def
  // check. Resolution walks the whole graph, worst-case over
  // all definitions; cycles contribute nothing new (seen set).
  const varGraphJson = (name: string, seen = new Set<string>()): string => {
    if (seen.has(name)) return "";
    seen.add(name);
    return (customProps.get(name) ?? []).map((def) =>
      JSON.stringify(def.value).toLowerCase() + " "
      + varNames(def).map((ref) => varGraphJson(ref, seen)).join(" ")).join(" ");
  };
  const varGraphNums = (name: string): number[] =>
    [...varGraphJson(name).matchAll(/"value":(-?[\d.]+)/g)].map((m) => Number(m[1]));
  const alphaLtHalf = (j: string): boolean =>
    [...j.matchAll(/"alpha":(-?[\d.]+)/g)].some((m) => Number(m[1]) < 0.5);
  // Var-graph alpha: shipped decor tokens carry alpha .15;
  // only a (near-)zero alpha in the graph is a paint-away.
  const alphaNearZero = (j: string): boolean =>
    [...j.matchAll(/"alpha":(-?[\d.]+)/g)].some((m) => Number(m[1]) < 0.05);
  const maxDimPx = (x: unknown): number => {
    const o = rec(x);
    let best = 0;
    if (o.type === "dimension") {
      const dim = rec(o.value);
      const px = pxEq(Number(dim.value), str(dim.unit));
      best = Math.max(best, Number.isFinite(px) ? px : 9999);
    }
    if (typeof o.unit === "string" && typeof o.value === "number") {
      const px = pxEq(o.value, o.unit);
      best = Math.max(best, Number.isFinite(px) ? px : 9999);
    }
    for (const y of Object.values(o)) {
      if (Array.isArray(y)) for (const z of y) best = Math.max(best, maxDimPx(z));
      else best = Math.max(best, maxDimPx(y));
    }
    return best;
  };
  for (const [i, sheet] of sheets.entries()) {
    // Parser-based @import gate (edge 7859365437 P1.2): an import
    // passes only if provably scanned — a relative path resolving
    // (posix, against the importing sheet's src-relative path) to
    // a sheet in this scan. External/data:/absolute/bare/escaping
    // imports fail closed. Sole named exception: tailwindcss in
    // styles.css, the generated-CSS TD-04.6 (k) residual.
    let imports: string[];
    try { imports = cssImports(sheet); } catch { return "unparseable stylesheet fails closed"; }
    for (const url of imports) {
      if (url === "tailwindcss" && sheetPaths[i] === "styles.css") continue;
      const from = sheetPaths[i] ?? "";
      const parts = from.split("/").slice(0, -1);
      let ok = /^(\.\/|\.\.\/)/.test(url) && !/[?#\\]/.test(url);
      if (ok) {
        for (const seg of url.split("/")) {
          if (seg === "..") { if (parts.length === 0) { ok = false; break; } parts.pop(); }
          else if (seg !== "." && seg !== "") parts.push(seg);
        }
      }
      if (!ok || !scanned.has(parts.join("/"))) {
        return `@import "${url}" is not provably scanned`;
      }
    }
    for (const rule of parseCssRules(sheet)) {
      // Pseudo-overlay aggregation (edge 7872625058 P1.3):
      // collect ::before/::after declarations per exact selector
      // across rules/sheets (split cascade), evaluated after the
      // sheet loop. Later wins; !important beats normal.
      for (const sel of rule.selectors) {
        if (!/::(before|after)\b/i.test(lastCompound(sel))) continue;
        let agg = pseudoAgg.get(sel);
        if (!agg) { agg = new Map(); pseudoAgg.set(sel, agg); }
        for (const d of rule.raw) {
          const prev = agg.get(declName(d));
          if (!prev || d.important || !prev.important) agg.set(declName(d), d);
        }
      }
      // Button/svg/video subject scan (edge 7873965272 P1.4,
      // widening 7873518988): the pair's figure/Watch controls
      // are <button> + inline <svg>, the film a <video>; any
      // bounded kill on such a subject hides/untaps them.
      // Sole named exemption: shipped .detective-rig3d > svg
      // opacity:0 (canvas replaces that svg). Animation kills
      // (P1.5) scan the same subjects plus suspect/named ones.
      const controlSel = rule.selectors.some((sel) =>
        controlSubject(sel) && sel !== ".detective-rig3d > svg");
      if (controlSel) {
        for (const d of rule.raw) {
          const kill = subjectKill(d);
          if (kill) return `${kill} on a button/svg/video subject (${rule.selectors.join(", ")})`;
        }
        const animKill = animationKill(rule);
        if (animKill) return `${animKill} (${rule.selectors.join(", ")})`;
      }
      const fullSuspect = rule.selectors.some((sel) => suspect(sel, true));
      const stateSuspect = rule.selectors.some((sel) => stateRe.test(sel));
      const plainSuspect = rule.selectors.some(plainAncestor);
      if (!fullSuspect && !stateSuspect && !plainSuspect) {
        // Expanded animation subjects (edge 7874388522 P1.2):
        // div/*/plain classed ancestor in the pair stylesheet,
        // forwards-fill end frame only (shipped fade-in/infinite
        // decor passes; other sheets' classed decor fade-outs are
        // not pair-ancestor evidence, named/control scan all).
        const expanded = rule.selectors.some((sel) => {
          const last = lastCompound(sel);
          return !/::(before|after)/i.test(last)
            && (/^(div|\*)([.#[:]|$)/i.test(last) || /\.[\w-]/.test(last));
        });
        if (expanded && !controlSel && i === 0) {
          const animKill = animationKill(rule, true);
          if (animKill) return `${animKill} (${rule.selectors.join(", ")})`;
        }
        // Plain classed ancestor displacement + clip (P1.4):
        // .wrap margin 9999 / overflow+aspect clip hide the host
        // with no state pseudo; bounds are centre geometry.
        const classed = i === 0 ? rule.selectors.filter((sel) =>
          /\.[\w-]/.test(lastCompound(sel)) && !/::(before|after)/i.test(lastCompound(sel))
          && baseKey(sel) !== ".sr-only") : [];
        if (classed.length > 0) {
          // Plain lengths only: shipped calc() centring margins
          // carry large dimension tokens but centre, not push.
          const displaced = rule.raw.some((d) => {
            const name = declName(d);
            // var()/calc() resolved worst-case (edge 7874940972
            // P1.4): margin:var(--p) / calc(100% + 9999px) /
            // border:var(--b) displace like the plain length.
            if (/^(margin|padding)/.test(name)) return declDimPx(d) > 160;
            if (/^border/.test(name) && !/color|style|radius/.test(name)) {
              return declDimPx(d) > 32;
            }
            return false;
          });
          if (displaced) {
            return `plain classed ancestor box displacement (${rule.selectors.join(", ")})`;
          }
          for (const sel of classed) {
            const key = baseKey(sel);
            const entry = clipSize.get(key) ?? { clip: false, small: false, w: Number.NaN, h: Number.NaN, ratio: Number.NaN };
            if (rule.raw.some(overflowClip)) entry.clip = true;
            if (rule.raw.some((d) => smallSize(d)
              && rec(d.value).type === "length-percentage"
              && ["dimension", "percentage"].includes(str(rec(rec(d.value).value).type)))) entry.small = true;
            for (const d of rule.raw) {
              if (["width", "inline-size", "max-width", "max-inline-size"].includes(d.property)) entry.w = sizePx(d);
              if (["height", "block-size", "max-height", "max-block-size"].includes(d.property)) entry.h = sizePx(d);
              if (d.property === "aspect-ratio") {
                const ratio = arr(rec(d.value).ratio).map(Number);
                if (ratio.length === 2 && ratio[1] > 0) entry.ratio = ratio[0] / ratio[1];
              }
            }
            entry.classed = true;
            clipSize.set(key, entry);
          }
        }
        continue;
      }
      if (fullSuspect) {
        if (clipSel === null && rule.raw.some(overflowClip)
          && !rule.selectors.every((sel) => scrollLocks.has(sel))) clipSel = rule.selectors.join(", ");
        if (sizeSel === null && rule.raw.some(definiteSize)) sizeSel = rule.selectors.join(", ");
      } else if (stateSuspect && rule.raw.some(overflowClip) && rule.raw.some(definiteSize)) {
        return `state-rule overflow + definite size clips the host/ring (${rule.selectors.join(", ")})`;
      }
      const namedState = rule.selectors.some(namedStateAncestor);
      const named = plainSuspect || namedState;
      if (!fullSuspect) {
        const agg = aggKill(contribOf(rule.raw), `in one rule (${rule.selectors.join(", ")})`);
        if (agg) return agg;
        if (!named && stateSuspect) {
          // Classed state chain (edge 7874388522 P1.4): every
          // contrib field composes across classed state subjects
          // (.a:focus-within margin 64 x6, scale .9 x2, scale
          // 1.25 x body zoom 2). Box/fade/zoom compose for any
          // state; translate/rotate/scale only for :focus-within
          // subjects, so shipped hover lifts do not stack.
          const subjects = rule.selectors.filter((sel) => stateRe.test(lastCompound(sel)));
          if (subjects.length > 0) {
            const c = contribOf(rule.raw);
            chain.bright *= c.bright; chain.opacity *= c.opacity;
            chain.zoom *= c.zoom; chain.pad += c.pad;
            chain.border += c.border; chain.margin += c.margin;
            if (subjects.some((sel) => /:focus-within/i.test(lastCompound(sel)))) {
              chain.trans += c.trans; chain.rot += c.rot;
              chain.scaleX *= c.scaleX; chain.scaleY *= c.scaleY;
              chain.origin = Math.max(chain.origin, c.origin);
            }
          }
        }
        if (named) {
          const c = contribOf(rule.raw);
          chain.trans += c.trans; chain.rot += c.rot;
          chain.scaleX *= c.scaleX; chain.scaleY *= c.scaleY;
          chain.bright *= c.bright; chain.opacity *= c.opacity;
          chain.zoom *= c.zoom; chain.pad += c.pad; chain.border += c.border; chain.margin += c.margin;
          chain.origin = Math.max(chain.origin, c.origin);
        }
        for (const sel of rule.selectors) {
          if (!plainAncestor(sel) && !namedStateAncestor(sel)
            && !(stateRe.test(sel) && namedAncestorRe.test(lastCompound(sel)))
            && !(stateRe.test(lastCompound(sel)) && /\.[\w-]/.test(lastCompound(sel)))) continue;
          const key = baseKey(sel);
          const entry = clipSize.get(key) ?? { clip: false, small: false, w: Number.NaN, h: Number.NaN, ratio: Number.NaN };
          if (rule.raw.some(overflowClip)) entry.clip = true;
          if (rule.raw.some(smallSize)) entry.small = true;
          for (const d of rule.raw) {
            if (["width", "inline-size", "max-width", "max-inline-size"].includes(d.property)) entry.w = sizePx(d);
            if (["height", "block-size", "max-height", "max-block-size"].includes(d.property)) entry.h = sizePx(d);
            if (d.property === "aspect-ratio") {
              const ratio = arr(rec(d.value).ratio).map(Number);
              if (ratio.length === 2 && ratio[1] > 0) entry.ratio = ratio[0] / ratio[1];
            }
          }
          clipSize.set(key, entry);
        }
      }
      // Animation subjects: host class, named ancestor, or a
      // state ancestor (classed included) — generic suspect
      // attr/div subjects carry the pair's own limb animations.
      const animSubject = rule.selectors.some((sel) =>
        plainAncestor(sel) || namedStateAncestor(sel)
        || /\.pair-host([.#[:]|$)/.test(lastCompound(sel))
        || (stateRe.test(sel) && /[.#]|[a-z]/i.test(lastCompound(sel))));
      const genericAnim = i === 0 && rule.selectors.some((sel) =>
        /^(div|\*)([.#[:]|$)/i.test(lastCompound(sel)));
      if (!controlSel && (animSubject || genericAnim)) {
        const animKill = animationKill(rule, !animSubject);
        if (animKill) return `${animKill} (${rule.selectors.join(", ")})`;
      }
      for (const d of rule.raw) {
        // Root font-size (edge 7874388522 P1.3): rem geometry
        // assumes a 16px root; a huge root font blows every rem
        // size past the pin's px equivalents.
        if ((declName(d) === "font-size" || declName(d) === "font")
          && rule.selectors.some((sel) => /^(html|:root|\*)([.#[:]|$)/i.test(lastCompound(sel))
            || /^:(is|where|matches)\((html|:root|\*)([,)]|$)/i.test(lastCompound(sel)))) {
          // Root font all forms (edge 7874940972 P1.4): 300% /
          // var(--f) / font:100px break rem geometry like 100px.
          const pct = [...JSON.stringify(d.value)
            .matchAll(/"type":"percentage","value":(-?[\d.]+)/g)]
            .map((m) => Number(m[1]));
          const dim = declDimPx(d);
          if (dim > 32 || pct.some((x) => x > 2)
            || (d.property === "unparsed" && varNames(d)
              .some((n) => !customProps.has(n)))) {
            return `root font-size ${dim}px breaks rem geometry (${rule.selectors.join(", ")})`;
          }
        }
        if (fullSuspect) {
          // Overflow blast radius: shipped body:has(...) scroll-lock
          // is suspect via :has but cannot clip the host ring; only
          // a selector naming the host can (broad div overflow is a
          // TD-04.6 (k) residual).
          // Shipped [data-testid="pair-strip"] is tap-through
          // with tappable children; pointer-events:none kills
          // only on host/named/plain-element subjects.
          if (declName(d) === "pointer-events"
            && !rule.selectors.some((sel) => /pair-host/.test(sel)
              || namedAncestorRe.test(lastCompound(sel))
              || /^(div|\*|body|html|main|section)([.#[:]|$)/i.test(lastCompound(sel)))) continue;
          if (d.property.startsWith("overflow")
            && !rule.selectors.some((sel) => /pair-host|\[(class|data-testid|aria-label)/i.test(sel))) continue;
          // Box decls under a classed/id ancestor that does not
          // name the host (shipped .site-header-exit > *,
          // .board-principles > div var() shapes): the host
          // subject and plain-element subjects stay bounded.
          if ((declName(d).startsWith("padding") || declName(d).startsWith("border"))
            && rule.selectors.every((sel) => {
              const last = lastCompound(sel);
              const ancestor = sel.slice(0, sel.length - last.length);
              return !/pair-host/.test(last) && /[.#][\w-]/.test(ancestor);
            })) {
            // Bounded exemption (edge 7873965272 P1.1): shipped
            // classed-ancestor box shapes are small or var()
            // tokens; a plain 9999px padding/border under .x
            // still pushes the host away and stays scanned.
            const bound = declName(d).startsWith("padding") ? 64 : 16;
            let huge = false;
            const walkBox = (x: unknown): void => {
              const o = rec(x);
              if (o.type === "dimension") {
                const dim = rec(o.value);
                const px = pxEq(Number(dim.value), str(dim.unit));
                if (Number.isFinite(px) && px > bound) huge = true;
              }
              if (o.type === "percentage" && Number(o.value) > 0.25) huge = true;
              if (typeof o.unit === "string" && typeof o.value === "number") {
                const px = pxEq(o.value, o.unit);
                if (Number.isFinite(px) && px > bound) huge = true;
              }
              for (const y of Object.values(o)) {
                if (Array.isArray(y)) y.forEach(walkBox); else walkBox(y);
              }
            };
            walkBox(d.value);
            if (d.property === "unparsed" || d.property === "custom") {
              const vars = varNames(d);
              if (vars.some((name) => !customProps.has(name)
                || varDimPx(name) > bound)) huge = true;
            }
            if (!huge) continue;
          }
          const kill = killReason(d);
          if (kill) return `${kill} (${rule.selectors.join(", ")})`;
        } else {
          const kill = boundedKill(d, namedState, named);
          if (kill) return `${kill} (${rule.selectors.join(", ")})`;
        }
      }
    }
  }
  // Subject parity (edge 7874940972 P1.1/P1.5): the kill set
  // applies to every subject that can hide pair content —
  // pair-owned/component classes, bare text/svg element
  // subjects, plain single-class subjects in the pair sheet,
  // ::cue, and control displacement sums — not only the host
  // div and button/svg/video. Named shipped exemptions only:
  // solver-hide slot, faded bench board, rig3d canvas swap.
  const subjectExempt = new Set([".detective-host-holmes-hidden",
    ".detective-bench-board-faded", ".detective-rig3d > svg",
    ".detective-bench-collapsing"]);
  const pairKill = (d: Decl, strictColor = true): string | null => {
    const name = declName(d);
    if (/^(flex|aspect-ratio|letter-spacing|text-indent|font|fill|stroke|stroke-width|offset-|backdrop-filter|-webkit-backdrop-filter|-webkit-text-fill-color|r|rx|ry|cx|cy|x|y|d|stroke-dasharray|box-shadow|width|height|max-width|max-height|max-inline-size|max-block-size)$/.test(name)
      || /^(flex|aspect-ratio|letter-spacing|text-indent|font|fill|stroke|offset-|backdrop-filter|-webkit-backdrop-filter)/.test(name)
      || /^(-webkit-)?mask-(size|position)$/.test(name)) return subjectKill(d);
    if (d.property === "unparsed" || d.property === "custom") {
      if (name === "-webkit-opacity" || name === "zoom") {
        const tok = rec(arr(rec(d.value).value)[0]);
        const num = rec(tok.value);
        const factor = tok.type === "token"
          && ["number", "percentage"].includes(str(num.type))
          ? Number(num.value) : Number.NaN;
        return factor >= 0.5 && factor <= 2 ? null
          : `${name} outside [0.5,2] on a pair subject`;
      }
      if (name === "color") {
        // Transparent definition reds even for plain subjects;
        // unknown var() inherits (not transparent) unless strict.
        // var() colour resolves worst-case over definitions;
        // shipped token colours are opaque, transparent def reds.
        const vars = varNames(d);
        const fallbackOpaque = /"alpha":1(?![.\d])|"type":"hash"/.test(JSON.stringify(d.value));
        return (vars.length === 0
          && !/"value":"(inherit|currentcolor|initial|unset|revert)"/i.test(JSON.stringify(d.value)))
          || vars.some((n) =>
          (strictColor && !(customProps.get(n) ?? []).length && !fallbackOpaque)
          || (() => { const j = varGraphJson(n);
            return j.includes("transparent") || alphaNearZero(j); })())
          ? "var() color on a pair subject resolves transparent/unknown" : null;
      }
      return ["opacity", "display", "visibility", "clip-path",
        "filter", "scale", "translate", "rotate", "transform", "all", "content-visibility",
        "-webkit-opacity", "zoom"].includes(name)
        ? `unparsed/var() ${name} on a pair subject fails closed` : null;
    }
    switch (name) {
      case "opacity": case "-webkit-opacity":
        return typeof d.value === "number" && d.value < 0.5
          ? "opacity <50% fades a pair subject" : null;
      case "display": {
        const v = JSON.stringify(d.value);
        return v.includes('"none"') || v.includes('"contents"')
          ? "display removes a pair subject" : null;
      }
      case "visibility":
        return ["hidden", "collapse"].includes(str(d.value))
          ? "visibility hides a pair subject" : null;
      case "color":
        return alphaZero(d.value) ? "transparent color hides pair text/cues" : null;
      case "clip-path":
        return rec(d.value).type === "none" ? null : "clip-path clips a pair subject";
      case "filter": case "backdrop-filter": {
        const bad = arr(rec(d.value).value).some((f) => {
          const fn = rec(f);
          if (fn.type === "blur") return maxDimPx(fn.value) > 8;
          if (fn.type === "brightness" || fn.type === "opacity") {
            return Number(rec(fn.value).value) < 0.5;
          }
          return false;
        });
        return rec(d.value).type !== "none" && bad
          ? "filter fades/blurs a pair subject" : null;
      }
      case "scale": {
        if (d.value === "none") return null;
        const axes = [rec(d.value).x, rec(d.value).y]
          .filter((x) => rec(x).type === "number").map((x) => Number(rec(x).value));
        return axes.some((x) => x < 0.5 || x > 2)
          ? "scale shrinks/blows up a pair subject" : null;
      }
      case "translate": {
        if (d.value === "none") return null;
        const pcts = [...JSON.stringify(d.value)
          .matchAll(/"type":"percentage","value":(-?[\d.]+)/g)]
          .map((m) => Math.abs(Number(m[1])));
        return maxDimPx(d.value) > 64 || pcts.some((x) => x > 1)
          ? "translate displaces a pair subject" : null;
      }
      case "transform": {
        // Transform parity (P1.2): bounded like translate/
        // scale/rotate — shipped lifts pass, 9999px/scale(0)
        // park/shrink a plain subject in any sheet.
        const c = contribOf([d]);
        const pcts = [...JSON.stringify(d.value)
          .matchAll(/"type":"percentage","value":(-?[\d.]+)/g)]
          .map((m) => Math.abs(Number(m[1])));
        return c.trans > 64 || pcts.some((x) => x > 1)
          || Math.min(c.scaleX, c.scaleY) < 0.5
          || Math.max(c.scaleX, c.scaleY) > 2 || c.rot > 45
          ? "transform displaces/shrinks a pair subject" : null;
      }
      case "rotate": {
        if (d.value === "none") return null;
        const deg = degOf(rec(d.value).angle);
        return !Number.isFinite(deg) || Math.abs(deg) > 45
          ? "rotate turns a pair subject away" : null;
      }
      case "font-size": {
        const inner = rec(rec(d.value).value);
        const dim = rec(inner.value);
        const px = rec(d.value).type !== "length" ? Number.NaN
          : inner.type === "percentage" ? Number(inner.value) * 16
          : pxEq(Number(dim.value), str(dim.unit));
        return px < 8 ? "font-size <8px hides pair text" : null;
      }
      case "all": return "all:* resets a pair subject";
      case "content-visibility":
        return str(d.value) === "hidden" ? "content-visibility hides a pair subject" : null;
      default:
        return /^mask/.test(name) ? subjectKill(d) : null;
    }
  };
  const mergedBySelector = new Map<string, { decls: Map<string, Decl>; sheet: number }>();
  for (const [i, sheet] of sheets.entries()) {
    for (const rule of parseCssRules(sheet)) {
      for (const sel of rule.selectors) {
        // .detective-bench-collapsing exemption scoped to its
        // shipped height:0 in the pair sheet (P2) — any
        // other property on it scans like any pair subject.
        if (subjectExempt.has(sel) && sel !== ".detective-bench-collapsing") continue;
        const last = lastCompound(sel);
        const ancestor = sel.slice(0, sel.length - last.length);
        const pairOwned = /\.(pair|detective)-[\w-]+/.test(last);
        const bareElement = /^(p|strong|span|summary|details|path|g|circle|ellipse)(:[a-z-]+)?$/i
          .test(last) && (ancestor.trim() === "" || /\.(pair|detective)-/.test(ancestor));
        const cue = /::(cue|details-content)\b/i.test(last);
        // Cross-sheet + compound/id parity (edge 7875488066
        // P1.2/P1.3): a plain .wrap/.wrap.inner/#wrap kill in
        // any sheet hides pair content like the pair-sheet form.
        const plainClassed = sel === last
          && (/^([a-z][\w-]*|\*)?(\.[a-z][\w-]*)+(:[a-z-]+(\([^()]*\))?)*$/i.test(last)
            || /^#[a-z][\w-]*(:[a-z-]+)?$/i.test(last)
            || /^\[class[^\]]*\]$/i.test(last))
          && !pairOwned && baseKey(sel) !== ".sr-only"
          && !(sel === ".cheers-spark"
            && sheetPaths[i] === "components/ui/grandpa-coffee-run.css")
          && ![".cs-counter-step", ".storyteller-leave", ".site-header-nav:not(.site-header-panel)",
            // Named shipped non-pair subjects (exact selectors
            // only): animation-start / hidden-by-design elements
            // in other sheets, never pair ancestors.
            ".agep-primary:disabled", ".comet-backplate", ".comet-greeting-word", ".cs-dim", ".cs-wash", ".grandpa-donation-bubble", ".kettle-stage", ".kettle-stream", ".mug-puff", ".park-vignette", ".pose-front", ".pose-seated", ".pour-steam", ".scroll-cue-wrap", ".seated-spark", ".site-header-exit", ".site-header-join-label-short", ".soil-hint:empty", ".storyteller-idle", ".storyteller-sendoff", ".storyteller-sendoff-hide", ".storyteller-word", ".tour-caption", ".tour-compass-pop", ".tour-trail", ".why-learn-drift", ".wl-gk-cloud-b", ".wl-gk-pin", ".wl-gk-ring"].includes(sel);
        if (pairOwned || bareElement || cue || plainClassed) {
          for (const d of rule.raw) {
            // Named shipped plain subjects, exact selector +
            // property, other sheets only (P1.2 parity cure):
            // responsive hides / decor paint in shipped sheets
            // that are never pair ancestors.
            const shippedPlain: Record<string, string[]> = {
              ".game-chrome": ["backdrop-filter"],
              ".ct-overlap-pulse": ["display"],
              ".site-header-join-label": ["display"],
              ".wl-resume-of": ["display"], ".wl-world": ["display"],
              ".wl-gk-over": ["display"],
              ".board-side-label": ["display"],
              ".board-side-card": ["display"],
              ".board-side-foot": ["display"],
              ".board-graph-line": ["stroke"],
              ".storyteller-idle-note": ["opacity"],
              ".storyteller-idle-scroll": ["opacity", "transform"],
              ".grandpa-path": ["clip-path"],
              ".trail-dots": ["stroke"],
              ".tour-compass-ring": ["stroke"],
              ".tour-compass-star": ["fill"],
              ".tour-compass-dot": ["fill"],
              ".tour-layer": ["display"], ".tour-skip": ["display"],
              ".pose-side": ["opacity"], ".mm-perf": ["flex"],
            };
            if (plainClassed && i > 0
              && (shippedPlain[sel] ?? []).includes(declName(d))) continue;
            if (sel === ".detective-bench-collapsing" && i === 0
              && declName(d) === "height") continue;
            // Full parity (P1.2): no cross-sheet prop blanket,
            // no conditional exemption — a plain subject kill
            // reds in any sheet, @media included; shipped
            // shapes are named exemptions above, exact only.
            // Other-sheet single-axis tiny is shipped decor
            // (1px rules); both-axes-tiny merged below is the
            // parity kill (width:0;height:0, P1.2).
            if (plainClassed && i > 0
              && /^(width|height|max-width|max-height|max-inline-size|max-block-size)$/.test(declName(d))) continue;
            const kill = pairKill(d, pairOwned || bareElement || cue)
              ?? (plainClassed && i === 0 && /^(left|right|top|bottom|inset)/.test(declName(d))
                ? subjectKill(d) : null);
            if (kill) return `${kill} (${sel})`;
          }
        }
        // Control displacement sums (P1.5): offset + margin +
        // padding per axis, centre geometry, %-offset without
        // compensating translate.
        if (controlSubject(sel)) {
          const axis = (off: string[], mar: string[], pad: string[],
            centre: number): boolean => {
            let sum = 0;
            let pct = 0;
            for (const d of rule.raw) {
              const n = declName(d);
              if (off.includes(n)) {
                pct = Math.max(pct, ...[...JSON.stringify(d.value)
                  .matchAll(/"type":"percentage","value":(-?[\d.]+)/g)]
                  .map((m) => Math.abs(Number(m[1]))), 0);
                sum += declDimPx(d);
              } else if (mar.includes(n) || pad.includes(n)) sum += declDimPx(d);
            }
            const compensated = rule.raw.some((d) =>
              ["transform", "translate"].includes(declName(d))
              && /"type":"percentage","value":-0\.5/.test(JSON.stringify(d.value)));
            return sum > centre || (pct >= 0.5 && !compensated);
          };
          if (axis(["left", "inset-inline-start"], ["margin-left", "margin-inline-start", "margin", "margin-inline"],
              ["padding-left", "padding-inline-start", "padding", "padding-inline"], 160)
            || axis(["top", "inset-block-start"], ["margin-top", "margin-block-start", "margin", "margin-block"],
              ["padding-top", "padding-block-start", "padding", "padding-block"], 66)) {
            return `control displacement sum parks a control off-centre (${sel})`;
          }
        }
        // Merged per-selector decls for split-cascade animation
        // resting state + plain margin chain (P1.2/P1.4).
        const entry = mergedBySelector.get(sel) ?? { decls: new Map(), sheet: i };
        for (const d of rule.raw) {
          const prev = entry.decls.get(declName(d));
          if (!prev || d.important || !prev.important) entry.decls.set(declName(d), d);
        }
        mergedBySelector.set(sel, entry);
      }
    }
  }
  for (const [sel, { decls, sheet }] of mergedBySelector) {
    const last = lastCompound(sel);
    if (/::(before|after|cue)\b/i.test(last)) continue;
    const merged: CssRule = { selectors: [sel], decls: new Map(),
      raw: [...decls.values()], order: 0, conditional: false };
    // Expanded animation subjects, every sheet (P1.2): div/*
    // and classed resting frames; named shipped decor fade
    // exemptions are exact selectors only.
    // Other sheets: plain single-class/div subjects only —
    // ancestor-qualified shipped decor fades are not pair
    // ancestors; a plain .wrap/div fade in any sheet is.
    const expanded = sheet === 0
      ? /^(div|\*)([.#[:]|$)/i.test(last) || /\.[a-z][\w-]*/i.test(last)
      : sel === last && (/^(div|\*)$/i.test(last) || /^\.[a-z][\w-]*$/i.test(last));
    if (expanded && !controlSubject(sel)
      && ![".cs-counter-step", ".storyteller-leave"].includes(sel)) {
      const animKill = animationKill(merged, true);
      if (animKill) return `${animKill} (${sel})`;
    }
    // Plain overlay aggregation (P1.3): merged decls across
    // rules/sheets — longhand sides, viewport size, near-cover
    // inset, gradient/var paint all cover like inset:0 solid.
    // Shipped film modal is the named exemption; other shipped
    // overlays are named exact selectors below.
    if (sel === last && !/::(before|after)/i.test(last)
      && (/^([a-z][\w-]*|\*)?(\.[a-z][\w-]*)+(:[a-z-]+(\([^()]*\))?)*$/i.test(last)
        || /^#[a-z][\w-]*$/i.test(last))
      && sel !== ".pair-film-overlay"
      && !(sheet > 0 && [".atlas-bg", "div.first-visit-modal-backdrop",
        ".agep-screen", ".agep-dialog-backdrop",
        ".comet-backplate"].includes(sel))) {
      const pos = decls.get("position");
      if (pos && /fixed|absolute/.test(JSON.stringify(pos.value))) {
        const sidePx = (names: string[]): number => {
          let best = Number.POSITIVE_INFINITY;
          for (const n of names) {
            const d = decls.get(n);
            if (!d) continue;
            if (d.property === "unparsed" || d.property === "custom") return 0;
            const v = rec(d.value);
            const vals = v.type ? [v] : Object.values(v).map(rec);
            for (const side of vals) {
              if (side.type !== "length-percentage") continue;
              const inner = rec(side.value);
              if (inner.type === "percentage") best = Math.min(best, Number(inner.value) * 390);
              else {
                const dim = rec(inner.value);
                const px = pxEq(Number(dim.value), str(dim.unit));
                if (Number.isFinite(px)) best = Math.min(best, px);
              }
            }
          }
          return best;
        };
        const top = sidePx(["top", "inset-block-start", "inset-block", "inset"]);
        const left = sidePx(["left", "inset-inline-start", "inset-inline", "inset"]);
        const right = sidePx(["right", "inset-inline-end", "inset-inline", "inset"]);
        const bottom = sidePx(["bottom", "inset-block-end", "inset-block", "inset"]);
        const wDecl = decls.get("width") ?? decls.get("inline-size");
        const hDecl = decls.get("height") ?? decls.get("block-size");
        const bigW = wDecl !== undefined && declDimPx(wDecl) >= 300;
        const bigH = hDecl !== undefined && declDimPx(hDecl) >= 132;
        const cover = (top <= 32 && left <= 32 && right <= 32 && bottom <= 32)
          || (top <= 32 && left <= 32 && bigW && bigH);
        const paint = ["background", "background-color", "background-image"]
          .map((n) => decls.get(n)).filter((d) => d !== undefined)
          .some((d) => {
            const j = JSON.stringify((d as Decl).value).toLowerCase();
            if (/"alpha":(0\.[5-9]|1)|"type":"hash"/.test(j)) return true;
            return varNames(d as Decl).some((n) => {
              const gj = varGraphJson(n);
              return /"alpha":(0\.[5-9]|1)|"type":"hash"/.test(gj);
            });
          });
        if (cover && paint) {
          return `plain overlay element covers the pair (${sel})`;
        }
      }
    }
    if (sel === last && /^\.[a-z][\w-]*$/i.test(last)
      && baseKey(sel) !== ".sr-only") {
      const w = decls.get("width") ?? decls.get("max-width");
      const h = decls.get("height") ?? decls.get("max-height");
      if (w && h && subjectKill(w) && subjectKill(h)) {
        return `plain subject zero size in both axes (${sel})`;
      }
    }
    // Plain displacement chain composition (P1.4, widened
    // edge 7875488066 P1.2): split margin/padding sides/rules
    // sum past centre geometry, any sheet, compound/id too.
    if (sel === last
      && (/^([a-z][\w-]*)?(\.[a-z][\w-]*)+$/i.test(last)
        || /^#[a-z][\w-]*$/i.test(last))
      && !/\.(pair|detective)-/.test(last) && baseKey(sel) !== ".sr-only"
      && !(sel === ".site-header" && sheetPaths[sheet] === "styles.css")
      && sel !== ".mm-dlg-card") {
      let marginSum = 0;
      for (const d of decls.values()) {
        if (/^(margin|padding)/.test(declName(d))) marginSum += declDimPx(d);
      }
      if (marginSum > 160) {
        return `plain classed displacement chain ${marginSum}px displaces the host (${sel})`;
      }
    }
  }
  const chainKill = aggKill(chain, "across the named ancestor chain");
  if (chainKill) return chainKill;
  for (const [base, entry] of clipSize) {
    const derivedSmall = Number.isFinite(entry.ratio)
      && ((Number.isFinite(entry.w) && entry.w / entry.ratio < (entry.classed ? 66 : 128))
        || (Number.isFinite(entry.h) && entry.h * entry.ratio < 160));
    if (entry.clip && (entry.small || derivedSmall)) {
      return `plain/state overflow + small definite size clips the host/ring (${base})`;
    }
  }
  // Pseudo-element overlay verdict on the aggregated decls:
  // content + fixed/absolute (unparsed position fails closed) +
  // near-cover inset (<=16px/<=10% sides, logical/var/negative
  // forms), near-full/huge/effective size in both axes
  // (>=90% viewport/container units, >=300px effective after
  // scale), or a scale blow-up — on ANY base, classed included
  // (edge 7873089689 P1.3). Provably behind + non-interactive
  // (shipped .mode-screen::before, .why-learn-screen::after)
  // passes; named shipped-decor selectors pass only while
  // their declarations stay in the shipped decor shape
  // (absolute, z-index <=2, no scale blow-up — a fixed
  // z-9999 .atlas-bg::before is an overlay, not decor).
  // Co-matching spellings (.x::after + div.x::after, *.x,
  // .x.y, div::after + *::after) aggregate by union-find over
  // shared last-compound classes / classless compounds.
  const shippedDecor = new Set([".atlas-bg::before", ".atlas-bg::after",
    ".home-v5 .hv5-stretch::after", ".hv5-stretch::after",
    ".board-v3 .v3-map-stage::before",
    ".board-v3 .v4-stop-dot::after", ".comet-mascot::before",
    ".verdict-strip-dot::after", ".home-v5 .hv5-globe-zone::before"]);
  const pseudoKill = (sel: string, agg: Map<string, Decl>,
    decorSelector: boolean): string | null => {
    const content = agg.get("content");
    if (!content) return null;
    if (content.property === "custom"
      && arr(rec(content.value).value).every((t) =>
        ["none", "normal"].includes(str(rec(rec(t).value).value).toLowerCase()))) return null;
    const pos = agg.get("position");
    const posType = pos?.property === "position" ? str(rec(pos.value).type)
      : pos ? "fixed" : "";
    if (posType !== "fixed" && posType !== "absolute") return null;
    // Centre-cover geometry (edge 7873965272 P1.2), not a
    // threshold step: an inset side under 50% necessarily
    // covers the centre; in px, under half the host axis
    // (132px bench / 320px minimum phone) does. Unknown
    // units fail closed as cover.
    const sideOf = (x: unknown, axisBound: number): string => {
      const o = rec(x);
      if (o.type !== "length-percentage") return "other";
      const inner = rec(o.value);
      if (inner.type === "percentage") return Number(inner.value) < 0.5 ? "cover" : "other";
      const dim = rec(inner.value);
      const px = pxEq(Number(dim.value), str(dim.unit));
      return !Number.isFinite(px) || px < axisBound ? "cover" : "other";
    };
    const sides: Record<string, string> = {};
    const setSides = (d: Decl | undefined, keys: string[]) => {
      if (!d) return;
      if (d.property === "unparsed" || d.property === "custom") {
        for (const k of keys) sides[k] = "var";
        return;
      }
      const v = rec(d.value);
      const boundOf = (k: string) => (k === "top" || k === "bottom" ? 66 : 160);
      if (v.type) { for (const k of keys) sides[k] = sideOf(v, boundOf(k)); return; }
      const vals = Object.values(v);
      keys.forEach((k, idx) => { sides[k] = sideOf(vals[idx], boundOf(k)); });
    };
    setSides(agg.get("inset"), ["top", "right", "bottom", "left"]);
    setSides(agg.get("inset-inline"), ["left", "right"]);
    setSides(agg.get("inset-block"), ["top", "bottom"]);
    setSides(agg.get("inset-inline-start"), ["left"]);
    setSides(agg.get("inset-inline-end"), ["right"]);
    setSides(agg.get("inset-block-start"), ["top"]);
    setSides(agg.get("inset-block-end"), ["bottom"]);
    for (const k of ["top", "right", "bottom", "left"]) setSides(agg.get(k), [k]);
    const insetCover = ["top", "right", "bottom", "left"]
      .every((k) => sides[k] === "cover" || sides[k] === "var");
    const tf = agg.get("transform");
    // Scale stacking multiplies (edge 7873518988 P1.3):
    // scale(1.9) x4 and pseudo zoom compose, not max.
    let scaleFactor = 1;
    if (tf?.property === "transform") {
      for (const f of arr(tf.value)) {
        const fn = rec(f);
        if (/^scale/.test(str(fn.type))) {
          const axes = (Array.isArray(fn.value) ? fn.value : [fn.value])
            .filter((x) => rec(x).type === "number")
            .map((x) => Number(rec(x).value));
          if (axes.length) scaleFactor *= Math.max(...axes);
        } else if (fn.type === "matrix") {
          // matrix column norms (edge 7874388522 P1.3): shear
          // terms scale as surely as diagonal terms.
          const m = rec(fn.value);
          scaleFactor *= Math.max(
            Math.hypot(Number(m.a), Number(m.b)),
            Math.hypot(Number(m.c), Number(m.d)));
        } else if (fn.type === "matrix3d") {
          const m = rec(fn.value);
          scaleFactor *= Math.max(
            Math.hypot(Number(m.m11), Number(m.m12)),
            Math.hypot(Number(m.m21), Number(m.m22)));
        }
      }
    }
    const sc = agg.get("scale");
    if (sc?.property === "scale") {
      const v = rec(sc.value);
      const axes = [v.x, v.y].filter((x) => rec(x).type === "number")
        .map((x) => Number(rec(x).value));
      if (axes.length) scaleFactor *= Math.max(...axes);
    }
    const zm = agg.get("zoom");
    if (zm?.property === "custom") {
      const tok = rec(arr(rec(zm.value).value)[0]);
      const num = rec(tok.value);
      if (tok.type === "token" && ["number", "percentage"].includes(str(num.type))) {
        scaleFactor *= Number(num.value);
      } else scaleFactor = Number.POSITIVE_INFINITY;
    }
    // Size centre-cover: over half the axis (160px width /
    // 66px height at shipped geometry, 50% in relative
    // units) after scale/zoom, any unit via pxEq; unknown
    // units fail closed. aspect-ratio derives the missing
    // axis from the declared one.
    const axisSize = (names: string[]): { pct: number; px: number } => {
      let pct = 0;
      let px = 0;
      for (const name of names) {
        const d = agg.get(name);
        if (!d) continue;
        if (d.property === "unparsed" || d.property === "custom") return { pct: 1, px: 9999 };
        const v = rec(d.value);
        if (v.type === "stretch") return { pct: 1, px: 9999 };
        if (v.type !== "length-percentage") continue;
        const inner = rec(v.value);
        if (inner.type === "percentage") pct = Math.max(pct, Number(inner.value));
        else {
          const dim = rec(inner.value);
          const eq = pxEq(Number(dim.value), str(dim.unit));
          px = Math.max(px, Number.isFinite(eq) ? eq : 9999);
        }
      }
      return { pct, px };
    };
    const widthSize = axisSize(["width", "min-width", "inline-size", "min-inline-size"]);
    const heightSize = axisSize(["height", "min-height", "block-size", "min-block-size"]);
    const aspect = agg.get("aspect-ratio");
    if (aspect) {
      const ratio = arr(rec(aspect.value).ratio).map(Number);
      if (ratio.length === 2 && ratio[0] > 0 && ratio[1] > 0) {
        if (widthSize.px > 0) heightSize.px = Math.max(heightSize.px, widthSize.px * ratio[1] / ratio[0]);
        if (heightSize.px > 0) widthSize.px = Math.max(widthSize.px, heightSize.px * ratio[0] / ratio[1]);
        if (widthSize.pct > 0) heightSize.pct = Math.max(heightSize.pct, widthSize.pct * ratio[1] / ratio[0]);
        if (heightSize.pct > 0) widthSize.pct = Math.max(widthSize.pct, heightSize.pct * ratio[0] / ratio[1]);
      } else if (aspect.property === "unparsed" || aspect.property === "custom") {
        widthSize.px = Math.max(widthSize.px, 9999);
        heightSize.px = Math.max(heightSize.px, 9999);
      }
    }
    // Box derivations (edge 7874940972 P1.3): padding+border+
    // outline SUM (both sides, axis-aware), not max — a
    // padding:40px;border:40px pseudo is a 160px box.
    const boxSum = (names: string[]): number => names.reduce((sum, name) =>
      sum + (agg.has(name) ? 2 * declDimPx(agg.get(name) as Decl) : 0), 0);
    widthSize.px += boxSum(["padding", "padding-inline", "border",
      "border-width", "outline", "outline-width", "flex-basis",
      "grid-template-columns"]);
    heightSize.px += boxSum(["padding", "padding-block", "border",
      "border-width", "outline", "outline-width", "grid-template-rows"]);
    // Offset-aware centre geometry: the rect [offset, offset+
    // size] must contain the centre (160,66 px / 50%); no offset
    // defaults to the near edge, var offset fails closed.
    const offsetOf = (names: string[], axis: number): number => {
      for (const name of names) {
        const d = agg.get(name);
        if (!d) continue;
        if (d.property === "unparsed" || d.property === "custom") return Number.NaN;
        const v = rec(d.value);
        if (v.type !== "length-percentage") continue;
        const inner = rec(v.value);
        if (inner.type === "percentage") return Number(inner.value) * axis * 2;
        const dim = rec(inner.value);
        const px = pxEq(Number(dim.value), str(dim.unit));
        return Number.isFinite(px) ? px : Number.NaN;
      }
      return 0;
    };
    // Full rect derivation (edge 7874940972 P1.3): interval
    // from start OR end offset (right/bottom/logical-end),
    // shifted by margin + translate; margin:auto centres.
    const shiftOf = (marginNames: string[], axis: "x" | "y",
      sizePx: number): number => {
      let shift = 0;
      for (const name of marginNames) {
        const d = agg.get(name);
        if (d) shift += declDimPx(d);
      }
      const tfDecl = agg.get("transform");
      if (tfDecl?.property === "transform") {
        for (const f of arr(tfDecl.value).map(rec)) {
          const t = str(f.type);
          if (t === "matrix" || t === "matrix3d") {
            // Matrix translation (edge 7875488066 P1.4):
            // matrix(...,80,33) shifts like translate(80px,33px).
            const m = rec(f.value);
            shift += Number(axis === "x" ? (m.e ?? m.m41) : (m.f ?? m.m42)) || 0;
            continue;
          }
          if (!/^translate/.test(t)) continue;
          const args = Array.isArray(f.value) ? f.value : [f.value];
          const arg = t === "translateY" ? (axis === "y" ? args[0] : undefined)
            : t === "translateX" ? (axis === "x" ? args[0] : undefined)
            : args[axis === "x" ? 0 : 1];
          const inner = rec(arg).type === "length-percentage"
            ? rec(rec(arg).value) : rec(arg);
          if (inner.type === "percentage") shift += Number(inner.value) * sizePx;
          else if (inner.type === "dimension") {
            const dim = rec(inner.value);
            const px = pxEq(Number(dim.value), str(dim.unit));
            if (Number.isFinite(px)) shift += px;
          }
        }
      }
      const op = agg.get("offset-path");
      if (op && !JSON.stringify(op.value).includes('"none"')) {
        // Offset-path centre shift (P1.4): path start point
        // displaces the pseudo; unknown path fails closed.
        const oj = JSON.stringify(op.value);
        // circle(0px at 80px 33px) (P1.3): the centre is the
        // point after `at`, not the radius.
        const atIdx = oj.indexOf('"value":"at"');
        const tail = atIdx >= 0 ? oj.slice(atIdx) : oj;
        const nums = [...tail.matchAll(/"unit":"px","value":(-?[\d.]+)/g),
          ...tail.matchAll(/(-?[\d.]+)px/g)].map((m) => Number(m[1]));
        shift += nums.length >= 2 ? nums[axis === "x" ? 0 : 1] : 9999;
      }
      const tr = agg.get("translate");
      if (tr?.property === "translate" && tr.value !== "none") {
        // Individual translate (P1.3): x/y are dimension
        // objects directly, not length-percentage wrappers.
        const arg = rec(rec(tr.value)[axis]);
        const inner = rec(arg.value);
        if (arg.type === "percentage") shift += Number(arg.value) * sizePx;
        else if (arg.type === "dimension") {
          const px = pxEq(Number(inner.value), str(inner.unit));
          if (Number.isFinite(px)) shift += px;
        } else if (inner.type === "percentage") shift += Number(inner.value) * sizePx;
        else if (inner.type === "dimension") {
          const dim = rec(inner.value);
          const px = pxEq(Number(dim.value), str(dim.unit));
          if (Number.isFinite(px)) shift += px;
        }
      }
      return shift;
    };
    const centreAxis = (startNames: string[], endNames: string[],
      marginNames: string[], axis: "x" | "y",
      size: { pct: number; px: number }, centre: number): boolean => {
      const px = Math.max(size.px, size.pct * centre * 2) * scaleFactor;
      if (px < centre / 2) return false;
      const start = offsetOf(startNames, centre);
      const end = offsetOf(endNames, centre);
      const shift = shiftOf(marginNames, axis, px);
      const marginAuto = marginNames.some((n) => agg.has(n)
        && JSON.stringify(agg.get(n)?.value).includes('"auto"'));
      let lo: number;
      if (Number.isNaN(start) || Number.isNaN(end)) return px >= centre;
      if (agg.has(startNames[0]) || agg.has(startNames[1])) lo = start + shift;
      else if (agg.has(endNames[0]) || agg.has(endNames[1])) {
        lo = centre * 2 - end - px + shift;
      } else if (marginAuto) lo = (centre * 2 - px) / 2;
      else lo = shift;
      return lo <= centre && lo + px >= centre;
    };
    const sizeCover = centreAxis(["left", "inset-inline-start"],
        ["right", "inset-inline-end"],
        ["margin-left", "margin-inline-start", "margin", "margin-inline"],
        "x", widthSize, 160)
      && centreAxis(["top", "inset-block-start"],
        ["bottom", "inset-block-end"],
        ["margin-top", "margin-block-start", "margin", "margin-block"],
        "y", heightSize, 66);
    const scaleBlowup = (tf !== undefined && tf.property === "unparsed")
      || scaleFactor >= 4
      || (sc !== undefined && (sc.property === "unparsed" || sc.property === "custom"));
    if (!insetCover && !sizeCover && !scaleBlowup) return null;
    const z = rec(agg.get("z-index")?.value);
    const pe = agg.get("pointer-events");
    const op = agg.get("opacity");
    const behind = ((z.type === "integer" && Number(z.value) < 0)
      || (op?.property === "opacity" && typeof op.value === "number" && op.value === 0))
      && pe?.property === "custom"
      && arr(rec(pe.value).value).some((t) =>
        str(rec(rec(t).value).value).toLowerCase() === "none");
    if (behind) return null;
    // Decor bound (edge 7873518988 P1.3): shipped decor is a
    // gradient/border shape; an opaque solid background or an
    // explicit pointer-events:auto is an overlay, not decor.
    // Decor paint bound (edge 7873965272 P1.2): shipped
    // decor paint is a gradient with a fully transparent
    // stop (or a <=5px ring shadow); any solid colour layer
    // (alpha > 0), gradient with no transparent stop, var()
    // paint with no transparent token, or huge shadow
    // spread is an opaque overlay, not decor.
    const paintOpaque = (d: Decl | undefined): boolean => {
      if (!d) return false;
      if (d.property === "unparsed" || d.property === "custom") {
        // var() resolves against definitions (edge 7874388522
        // P1.3): --x:#000 behind a transparent fallback is paint.
        const vars = varNames(d);
        if (vars.length > 0 && vars.every((n) => customProps.has(n))) {
          return vars.some((n) => {
            const def = varGraphJson(n);
            return !def.includes("transparent") && !def.includes('"alpha":0');
          });
        }
        const toks = JSON.stringify(d.value).toLowerCase();
        // Conic/repeating gradient token streams (P1.3): an
        // opaque stop beside a transparent one has unknown
        // proportion — fail closed as paint.
        if (toks.includes("gradient") && /"alpha":(0\.[5-9]|1)/.test(toks)) return true;
        return !toks.includes("transparent");
      }
      if (d.property === "box-shadow") {
        let huge = false;
        const walkShadow = (x: unknown): void => {
          const o = rec(x);
          if (typeof o.unit === "string" && typeof o.value === "number") {
            const px = pxEq(o.value, o.unit);
            if (!Number.isFinite(px) || Math.abs(px) > 16) huge = true;
          }
          for (const y of Object.values(o)) {
            if (Array.isArray(y)) y.forEach(walkShadow); else walkShadow(y);
          }
        };
        walkShadow(d.value);
        return huge;
      }
      if (d.property === "background-color") {
        const bc = rec(d.value);
        return typeof bc.alpha === "number" && bc.alpha > 0;
      }
      const layers = arr(d.value);
      return layers.some((layer) => {
        const l = rec(layer);
        const color = rec(l.color);
        if (typeof color.alpha === "number" && color.alpha > 0) return true;
        const image = d.property === "background" ? rec(l.image) : l;
        if (image.type === "none" || image.type === undefined) return false;
        if (image.type !== "gradient") return true;
        // Paint proportion (edge 7874388522 P1.3): a transparent
        // stop at 99% does not make an opaque gradient decor.
        const items = arr(rec(image.value).items).map(rec)
          .filter((it) => it.type === "color-stop");
        if (items.length === 0) return true;
        const posOf = (it: Record<string, unknown>): number => {
          const pos = rec(it.position);
          if (pos.type === "percentage") return Number(pos.value);
          if (pos.type === "dimension" || pos.type === "length") {
            const dim = pos.type === "dimension" ? rec(pos.value)
              : rec(rec(pos.value).value);
            const px = pxEq(Number(dim.value), str(dim.unit));
            return Number.isFinite(px) ? px / 390 : 0;
          }
          return Number.NaN;
        };
        const stops = items.map((it) => ({
          alpha: Number(rec(it.color).alpha ?? 1), pos: posOf(it) }));
        if (!stops.some((st) => st.alpha === 0)) return true;
        return stops.some((st, idx) => {
          if (st.alpha < 0.5) return false;
          const start = idx === 0 ? 0
            : Number.isNaN(st.pos) ? (stops[idx - 1].pos || 0) : st.pos;
          const next = stops[idx + 1];
          const end = next ? (Number.isNaN(next.pos) ? 1 : next.pos)
            : Math.max(1, start);
          return end - start > 0.25;
        });
      });
    };
    const opaqueBg = paintOpaque(agg.get("background"))
      || paintOpaque(agg.get("background-image"))
      || paintOpaque(agg.get("background-color"))
      || paintOpaque(agg.get("box-shadow"))
      // Border/outline/glyph paint (edge 7874388522 P1.3): a
      // 9999px border/outline or huge glyph is opaque paint.
      || ["border", "border-width", "outline", "outline-width"].some((name) =>
        agg.has(name) && maxDimPx(agg.get(name)?.value) > 16
        && !JSON.stringify(agg.get(name)?.value).includes('"alpha":0'))
      || (agg.has("font-size") && maxDimPx(agg.get("font-size")?.value) > 32
        && /"type":"string","value":"[^"]/.test(JSON.stringify(content.value)))
      // Paint coverage parity (edge 7874940972 P1.3): backdrop
      // blur/darken, border-image, content url, tiled gradient
      // (small background-size + repeat) paint the centre too.
      || (() => {
        const bd = agg.get("backdrop-filter") ?? agg.get("-webkit-backdrop-filter");
        if (bd && arr(rec(bd.value).value).some((f) => {
          const fn = rec(f);
          return (fn.type === "blur" && maxDimPx(fn.value) > 8)
            || ((fn.type === "brightness" || fn.type === "opacity")
              && Number(rec(fn.value).value) < 0.5);
        })) return true;
        const bi = agg.get("border-image") ?? agg.get("border-image-source");
        if (bi && /"alpha":(0\.[5-9]|1)/.test(JSON.stringify(bi.value))
          && !JSON.stringify(bi.value).toLowerCase().includes("transparent")) return true;
        if (/"type":"url"/.test(JSON.stringify(content.value))) return true;
        const bgSize = agg.get("background-size");
        const bg = agg.get("background") ?? agg.get("background-image");
        if (bgSize && bg && declDimPx(bgSize) > 0 && declDimPx(bgSize) < 160
          && /"alpha":(0\.[5-9]|1)/.test(JSON.stringify(bg.value))
          && !JSON.stringify(agg.get("background-repeat")?.value ?? "")
            .includes("no-repeat")) return true;
        return false;
      })();
    const peAuto = pe?.property === "custom"
      && arr(rec(pe.value).value).some((t) =>
        str(rec(rec(t).value).value).toLowerCase() === "auto");
    const decorBound = decorSelector && posType === "absolute"
      && (z.type === "auto" || z.type === undefined
        || (z.type === "integer" && Number(z.value) <= 2))
      && scaleFactor <= 1 && !opaqueBg && !peAuto;
    return decorBound ? null
      : `pseudo-element overlay covers the host/ring (${sel})`;
  };
  for (const [sel, agg] of pseudoAgg) {
    const kill = pseudoKill(sel, agg, shippedDecor.has(sel));
    if (kill) return kill;
  }
  const pseudoKeys = [...pseudoAgg.keys()];
  const parent = pseudoKeys.map((_, i) => i);
  const find = (i: number): number => parent[i] === i ? i : (parent[i] = find(parent[i]));
  const classesOf = (sel: string): string[] =>
    [...lastCompound(sel).matchAll(/\.([\w-]+)/g)].map((m) => m[1]);
  for (let i = 0; i < pseudoKeys.length; i++) {
    for (let j = i + 1; j < pseudoKeys.length; j++) {
      const a = pseudoKeys[i];
      const b = pseudoKeys[j];
      const pseudo = (sel: string) => /::(before|after)/i.exec(lastCompound(sel))?.[1].toLowerCase();
      if (pseudo(a) !== pseudo(b)) continue;
      const ca = classesOf(a);
      const cb = classesOf(b);
      if (ca.some((c) => cb.includes(c)) || (ca.length === 0 && cb.length === 0)) {
        parent[find(i)] = find(j);
      }
    }
  }
  const groups = new Map<number, string[]>();
  pseudoKeys.forEach((sel, i) => {
    const root = find(i);
    groups.set(root, [...(groups.get(root) ?? []), sel]);
  });
  for (const sels of groups.values()) {
    if (sels.length < 2) continue;
    const merged = new Map<string, Decl>();
    for (const sel of sels) {
      for (const [name, d] of pseudoAgg.get(sel) ?? []) {
        const prev = merged.get(name);
        if (!prev || d.important || !prev.important) merged.set(name, d);
      }
    }
    const kill = pseudoKill(sels.join(" + "), merged,
      sels.some((sel) => shippedDecor.has(sel)));
    if (kill) return kill;
  }
  // Halves aggregation (edge 7873965272 P1.2): a ::before
  // half + ::after half cover together in either axis, at
  // 39% as at 50%, split across spellings/bases, decor
  // selectors included. A full-cover decor shape (inset:0,
  // shipped atlas-bg) is not a half; a half geometry is.
  const halfCover = (agg: Map<string, Decl>): boolean => {
    if (!agg.has("content")) return false;
    const pos = agg.get("position");
    const posType = pos?.property === "position" ? str(rec(pos.value).type) : pos ? "fixed" : "";
    if (posType !== "fixed" && posType !== "absolute") return false;
    const z = rec(agg.get("z-index")?.value);
    const pe = agg.get("pointer-events");
    if (z.type === "integer" && Number(z.value) < 0
      && pe?.property === "custom"
      && arr(rec(pe.value).value).some((t) =>
        str(rec(rec(t).value).value).toLowerCase() === "none")) return false;
    // Halves derivations (edge 7874388522 P1.3): min/logical
    // sizes, logical inset sides, scale/zoom all enlarge a half.
    let halfScale = 1;
    const tfDecl = agg.get("transform");
    if (tfDecl?.property === "transform") {
      for (const f of arr(tfDecl.value)) {
        const fn = rec(f);
        if (/^scale/.test(str(fn.type))) {
          const axes = (Array.isArray(fn.value) ? fn.value : [fn.value])
            .filter((x) => rec(x).type === "number")
            .map((x) => Number(rec(x).value));
          if (axes.length) halfScale *= Math.max(...axes);
        } else if (fn.type === "matrix") {
          const m = rec(fn.value);
          halfScale *= Math.max(Math.hypot(Number(m.a), Number(m.b)),
            Math.hypot(Number(m.c), Number(m.d)));
        } else if (fn.type === "matrix3d") {
          const m = rec(fn.value);
          halfScale *= Math.max(Math.hypot(Number(m.m11), Number(m.m12)),
            Math.hypot(Number(m.m21), Number(m.m22)));
        }
      }
    }
    const scDecl = agg.get("scale");
    if (scDecl?.property === "scale") {
      const axes = [rec(scDecl.value).x, rec(scDecl.value).y]
        .filter((x) => rec(x).type === "number").map((x) => Number(rec(x).value));
      if (axes.length) halfScale *= Math.max(...axes);
    }
    const zmDecl = agg.get("zoom");
    if (zmDecl?.property === "custom") {
      const tok = rec(arr(rec(zmDecl.value).value)[0]);
      const num = rec(tok.value);
      if (tok.type === "token" && ["number", "percentage"].includes(str(num.type))) {
        halfScale *= Number(num.value);
      }
    }
    const dimOf = (name: string): { pct: number; px: number } => {
      const names: Record<string, string[]> = {
        width: ["width", "min-width", "inline-size", "min-inline-size"],
        height: ["height", "min-height", "block-size", "min-block-size"],
        left: ["left", "inset-inline-start"], right: ["right", "inset-inline-end"],
        top: ["top", "inset-block-start"], bottom: ["bottom", "inset-block-end"],
      };
      let pct = 0;
      let px = 0;
      const readSide = (side: unknown): void => {
        const v = rec(side);
        if (v.type === "stretch") { pct = 1; px = 9999; return; }
        if (v.type !== "length-percentage") return;
        const inner = rec(v.value);
        if (inner.type === "percentage") pct = Math.max(pct, Number(inner.value));
        else {
          const dim = rec(inner.value);
          const eq = pxEq(Number(dim.value), str(dim.unit));
          px = Math.max(px, Number.isFinite(eq) ? eq : 9999);
        }
      };
      for (const n of names[name] ?? [name]) {
        const d = agg.get(n);
        if (!d) continue;
        if (d.property === "unparsed" || d.property === "custom") return { pct: 1, px: 9999 };
        readSide(d.value);
      }
      const logical = name === "top" || name === "bottom"
        ? agg.get("inset-block") : name === "left" || name === "right"
          ? agg.get("inset-inline") : undefined;
      if (logical) {
        const v = rec(logical.value);
        readSide(v[name === "top" ? "blockStart" : name === "bottom" ? "blockEnd"
          : name === "left" ? "inlineStart" : "inlineEnd"]);
      }
      const insetDecl = agg.get("inset");
      if (insetDecl && ["top", "right", "bottom", "left"].includes(name)) {
        readSide(rec(insetDecl.value)[name]);
      }
      // Halves box derivation (P1.3): padding/border enlarge
      // the half like a declared size.
      const boxNames = name === "width"
        ? ["padding", "padding-inline", "border", "border-width"]
        : name === "height"
          ? ["padding", "padding-block", "border", "border-width"] : [];
      for (const n of boxNames) {
        const d = agg.get(n);
        if (d) px += 2 * declDimPx(d);
      }
      return { pct: pct * halfScale, px: px * halfScale };
    };
    // Inset shorthand sides, for full-cover detection.
    const inset = agg.get("inset");
    const insetVals = inset && inset.property === "inset"
      ? Object.values(rec(inset.value)) : [];
    const fullInset = insetVals.length === 4 && insetVals.every((x) => {
      const inner = rec(rec(x).value);
      return rec(x).type === "length-percentage"
        && (inner.type === "percentage" ? Number(inner.value) < 0.5
          : pxEq(Number(rec(inner.value).value), str(rec(inner.value).unit)) < 66);
    });
    if (fullInset) return false;
    const sideCover = (name: string, bound: number): boolean => {
      const present = [name, "inset", "inset-block", "inset-inline",
        `inset-${name === "top" || name === "bottom" ? "block" : "inline"}-${name === "top" || name === "left" ? "start" : "end"}`]
        .some((n) => agg.has(n));
      if (!present) return false;
      const d = dimOf(name);
      return d.pct > 0 ? d.pct < 0.5 : d.px < bound;
    };
    const widthCover = (sideCover("left", 160) && sideCover("right", 160))
      || dimOf("width").pct >= 0.5 || dimOf("width").px >= 160;
    const heightCover = (sideCover("top", 66) && sideCover("bottom", 66))
      || dimOf("height").pct >= 0.5 || dimOf("height").px >= 66;
    const heightHalf = dimOf("height").pct >= 0.25 || dimOf("height").px >= 44
      || (sideCover("top", 66) && dimOf("bottom").pct >= 0.25 && dimOf("bottom").pct < 0.9)
      || (sideCover("bottom", 66) && dimOf("top").pct >= 0.25 && dimOf("top").pct < 0.9);
    const widthHalf = dimOf("width").pct >= 0.25 || dimOf("width").px >= 80
      || (sideCover("left", 160) && dimOf("right").pct >= 0.25 && dimOf("right").pct < 0.9)
      || (sideCover("right", 160) && dimOf("left").pct >= 0.25 && dimOf("left").pct < 0.9);
    return (widthCover && heightHalf) || (heightCover && widthHalf);
  };
  const halves: { sel: string; kind: string }[] = [];
  for (const [sel, agg] of pseudoAgg) {
    const m = /::(before|after)\b/i.exec(lastCompound(sel));
    if (m && halfCover(agg)) halves.push({ sel, kind: m[1].toLowerCase() });
  }
  const beforeHalf = halves.find((h) => h.kind === "before");
  const afterHalf = halves.find((h) => h.kind === "after");
  if (beforeHalf && afterHalf) {
    return `pseudo-element halves cover the host/ring (${beforeHalf.sel} + ${afterHalf.sel})`;
  }
  // Two same-kind halves (edge 7875488066 P1.4): two opaque
  // ::before halves cover together like before+after.
  const opaqueHalves = halves.filter((h) => {
    const agg = pseudoAgg.get(h.sel);
    const bg = agg?.get("background") ?? agg?.get("background-color")
      ?? agg?.get("background-image");
    return bg !== undefined
      && (/"alpha":(0\.[5-9]|1)|"type":"hash"/.test(JSON.stringify(bg.value))
        || varNames(bg).some((n) =>
          /"alpha":(0\.[5-9]|1)|"type":"hash"/.test(varGraphJson(n))));
  });
  if (opaqueHalves.length >= 2) {
    return `pseudo-element halves cover the host/ring (${opaqueHalves[0].sel} + ${opaqueHalves[1].sel})`;
  }
  if (clipSel !== null && sizeSel !== null) {
    return `overflow + definite size clips the host/ring (overflow: ${clipSel}; size: ${sizeSel})`;
  }
  const focusRules = parseCssRules(cssText)
    .filter((r) => r.selectors.includes(".pair-host:focus") && !r.conditional);
  if (focusRules.length === 0) return "no unconditional .pair-host:focus rule";
  let style: string | null = null;
  let zero = false;
  let transparent = false;
  for (const important of [false, true]) {
    for (const rule of focusRules) {
      for (const d of rule.raw.filter((x) => x.important === important)) {
        const v = rec(d.value);
        if (d.property === "outline") {
          style = str(rec(v.style).value) || null;
          zero = widthTooThin(v.width);
          transparent = alphaZero(v.color);
        } else if (d.property === "outline-style") style = str(v.value) || null;
        else if (d.property === "outline-width") zero = widthTooThin(d.value);
        else if (d.property === "outline-color") transparent = alphaZero(d.value);
      }
    }
  }
  if (style === null || style === "none" || style === "hidden" || zero || transparent) {
    return `effective .pair-host:focus outline is not visible (style=${String(style)}, widthZero=${String(zero)}, transparent=${String(transparent)})`;
  }
  return null;
}
const timeS = (t: unknown): number => {
  const o = rec(t);
  const n = typeof o.value === "number" ? o.value : Number.NaN;
  return o.type === "milliseconds" ? n / 1000 : n;
};
const nameOf = (n: unknown): string => {
  const o = rec(n);
  return o.type === "none" ? "none" : str(o.value) || "none";
};
/** Effective spans for one merged selector. Declarations apply in
 * cascade order (all normal in source order, then all !important
 * in source order): a shorthand resets every longhand list, a
 * longhand replaces its own list — so longhand-before-shorthand
 * and !important-shorthand-vs-plain-longhand resolve as browsers
 * do. Any infinite count, scroll/view timeline, animation-range,
 * or unparsed (var/env/...) animation/transition declaration
 * fails wherever it appears, winner or not. */
function assertMergedFinite(sel: string, decls: Decl[]): number {
  let names: string[] | null = null;
  let durations: number[] = []; let delays: number[] = []; let counts: number[] = [];
  let tProps: string[] | null = null;
  let tDurations: number[] = []; let tDelays: number[] = [];
  const ordered = [...decls.filter((d) => !d.important), ...decls.filter((d) => d.important)];
  for (const d of ordered) {
    const prop = d.property;
    if (prop === "unparsed") {
      const id = str(rec(rec(d.value).propertyId).property);
      assert.ok(!/^(animation|transition|all\b)/.test(id),
        `unresolvable ${id} timing (var/env/global keyword): ${sel}`);
      continue;
    }
    if (prop === "all") {
      assert.ok(!/^(inherit|revert)/.test(str(d.value)), `all:${str(d.value)} could inherit motion: ${sel}`);
    } else if (prop === "animation") {
      const list = arr(d.value).map(rec);
      names = list.map((a) => nameOf(a.name));
      durations = list.map((a) => timeS(a.duration));
      delays = list.map((a) => timeS(a.delay));
      counts = list.map((a) => {
        const c = rec(a.iterationCount);
        assert.notEqual(c.type, "infinite", `infinite animation: ${sel}`);
        return typeof c.value === "number" ? c.value : 1;
      });
      for (const a of list) {
        const tl = str(rec(a.timeline).type);
        assert.ok(tl === "" || tl === "auto" || tl === "none",
          `scroll/view animation-timeline is time-unbounded: ${sel}`);
      }
    } else if (prop === "animation-name") names = arr(d.value).map(nameOf);
    else if (prop === "animation-duration") durations = arr(d.value).map(timeS);
    else if (prop === "animation-delay") delays = arr(d.value).map(timeS);
    else if (prop === "animation-iteration-count") {
      counts = arr(d.value).map((c) => {
        assert.notEqual(rec(c).type, "infinite", `infinite animation-iteration-count: ${sel}`);
        return typeof rec(c).value === "number" ? (rec(c).value as number) : Number.NaN;
      });
    } else if (prop === "animation-timeline") {
      for (const t of arr(d.value)) {
        const tl = str(rec(t).type);
        assert.ok(tl === "auto" || tl === "none", `scroll/view animation-timeline: ${sel}`);
      }
    } else if (/^animation-range/.test(prop)) {
      assert.fail(`animation-range is scroll-driven, time-unbounded: ${sel}`);
    } else if (prop === "transition") {
      const list = arr(d.value).map(rec);
      tProps = list.map((t) => str(rec(t.property).property) || "all");
      tDurations = list.map((t) => timeS(t.duration));
      tDelays = list.map((t) => timeS(t.delay));
    } else if (prop === "transition-property") {
      tProps = arr(d.value).map((t) => str(rec(t).property) || "all");
    } else if (prop === "transition-duration") tDurations = arr(d.value).map(timeS);
    else if (prop === "transition-delay") tDelays = arr(d.value).map(timeS);
  }
  let animated = 0;
  if (names === null) {
    assert.ok(durations.length === 0 && delays.length === 0 && counts.length === 0,
      `orphan animation longhand (no shorthand/name in same selector): ${sel}`);
  } else {
    names.forEach((name, k) => {
      if (name === "none") return;
      const duration = durations[k % Math.max(durations.length, 1)] ?? 0;
      const delay = delays[k % Math.max(delays.length, 1)] ?? 0;
      const count = counts[k % Math.max(counts.length, 1)] ?? 1;
      assert.ok(Number.isFinite(duration) && duration >= 0 && Number.isFinite(delay)
        && Number.isFinite(count) && count >= 0, `unparseable animation timing: ${sel}`);
      const span = Math.max(delay, 0) + duration * count;
      if (span > 0) animated += 1;
      assert.ok(span < 5, `${sel} animation ${name} spans ${span}s`);
    });
  }
  // transition-property defaults to all: an orphan duration/delay
  // longhand really applies, so it is bounded too.
  const props = tProps ?? (tDurations.length || tDelays.length ? ["all"] : []);
  props.forEach((property, k) => {
    if (property === "none") return;
    const duration = tDurations[k % Math.max(tDurations.length, 1)] ?? 0;
    const delay = tDelays[k % Math.max(tDelays.length, 1)] ?? 0;
    assert.ok(Number.isFinite(duration) && duration >= 0 && Number.isFinite(delay),
      `unparseable transition timing: ${sel}`);
    assert.ok(Math.max(delay, 0) + duration < 5,
      `${sel} transition ${property} spans ${Math.max(delay, 0) + duration}s`);
  });
  return animated;
}
/** Finite-motion guard over a stylesheet: rules merged per
 * selector in source order, then again with pseudo-classes/
 * elements stripped (`.x` and `.x:hover` co-match one element).
 * Returns the animated-span count so callers can prove the guard
 * actually saw animations. */
const pairSelector = /pair[-_]|detective-(pose|holmes|watson)|SubjectDetective/;
function assertFiniteCss(cssText: string, pairOnly = false): number {
  const all = parseCssRules(cssText);
  const rules = pairOnly
    ? all.filter((r) => r.selectors.some((sel) => pairSelector.test(sel)))
        .map((r) => ({ ...r, selectors: r.selectors.filter((sel) => pairSelector.test(sel)) }))
    : all;
  const merge = (key: (sel: string) => string): Map<string, Decl[]> => {
    const merged = new Map<string, Decl[]>();
    for (const rule of rules) {
      for (const sel of rule.selectors) {
        const k = key(sel);
        merged.set(k, [...(merged.get(k) ?? []), ...rule.raw]);
      }
    }
    return merged;
  };
  let animated = 0;
  for (const [sel, decls] of merge((s) => s)) animated += assertMergedFinite(sel, decls);
  for (const [sel, decls] of merge((s) => s.replace(/::?[\w-]+(\([^)]*\))?/g, ""))) {
    assertMergedFinite(sel, decls);
  }
  return animated;
}
const specificity = (sel: string): number =>
  (sel.match(/\.[\w-]+/g)?.length ?? 0) + (sel.match(/\[[^\]]+\]/g)?.length ?? 0)
  + (sel.match(/:(?!:)[\w-]+/g)?.length ?? 0);

/** Dark-payload import scan (edge P1.2): TypeScript AST (already a
 * direct dependency), not regex. Static, side-effect, re-export,
 * dynamic-import and require() specifiers are read from the AST,
 * so comments between tokens, template literals, string concat,
 * const-variable specifiers and ?query/#hash suffixes cannot hide
 * a pair import; `import type` / type-only specifiers / typeof
 * import() are type-only and correctly ignored (no runtime chunk).
 * Unresolvable dynamic/require specifiers fail closed (edge
 * addendum 7853517285): the whole-src scan has no text prefilter,
 * so a concat-split specifier in a file with no literal "pair"
 * is still parsed. The one provably-non-pair shape allowed is a
 * fixed directory prefix plus a fixed `.json` suffix only
 * (the legit `../data/${code}.json` glob imports: the
 * bundler glob cannot resolve them to a pair module). Residual,
 * ticketed TD-04.6 not claimed: indirect loaders (eval/Function/
 * blob URLs) and cross-selector co-match. */
const pairSpecifier = (spec: string): string | null => {
  const clean = spec.split(/[?#]/)[0];
  const base = clean.split("/").pop() ?? "";
  const m = base.match(/^(pair-host|SubjectDetectiveHost)(\.(ts|tsx|js|jsx|mjs|cjs|mts|cts))?$/);
  return m ? m[1] : null;
};
function pairImportScan(rel: string, src: string): { violations: string[]; lazy: number } {
  const violations: string[] = [];
  let lazy = 0;
  const kind = /\.tsx$/.test(rel) ? ts.ScriptKind.TSX
    : /\.jsx$/.test(rel) ? ts.ScriptKind.JSX
    : /\.js$|\.mjs$|\.cjs$/.test(rel) ? ts.ScriptKind.JS : ts.ScriptKind.TS;
  const file = ts.createSourceFile(rel, src, ts.ScriptTarget.Latest, true, kind);
  // Scope-sound env (edge P1.3 + P1.2): a name is trusted only
  // when bound exactly once in the whole file, as a const, and the
  // use sits inside that const's scope after its declaration.
  // Single-binding alone proved uniqueness, not scope: a
  // function/block/dead-block const was trusted at a free-variable
  // use outside its scope (top-level-only would over-bite legit
  // in-scope function consts, e.g. rate-limiter.server.ts). Any
  // second binding — let/var/param/destructure/for/catch/import/
  // function/class/enum/namespace shadow, or a second const —
  // evicts it, and a `with` anywhere distrusts the whole env (its
  // object can shadow any identifier), so a shadowed specifier is
  // unresolvable and fails closed instead of reading a stale value.
  const bindingCount = new Map<string, number>();
  let hasWith = false;
  const countBinding = (name: ts.BindingName): void => {
    if (ts.isIdentifier(name)) {
      bindingCount.set(name.text, (bindingCount.get(name.text) ?? 0) + 1);
    } else {
      for (const el of name.elements) {
        if (ts.isBindingElement(el)) countBinding(el.name);
      }
    }
  };
  const countBindings = (node: ts.Node): void => {
    if (ts.isVariableDeclaration(node) || ts.isParameter(node)) countBinding(node.name);
    else if (ts.isImportDeclaration(node) && node.importClause) {
      const clause = node.importClause;
      if (clause.name) countBinding(clause.name);
      if (clause.namedBindings) {
        if (ts.isNamespaceImport(clause.namedBindings)) countBinding(clause.namedBindings.name);
        else for (const el of clause.namedBindings.elements) countBinding(el.name);
      }
    } else if (ts.isCatchClause(node) && node.variableDeclaration) {
      countBinding(node.variableDeclaration.name);
    } else if ((ts.isFunctionDeclaration(node) || ts.isClassDeclaration(node)
      || ts.isFunctionExpression(node) || ts.isClassExpression(node)
      || ts.isImportEqualsDeclaration(node) || ts.isEnumDeclaration(node)) && node.name) {
      countBinding(node.name);
    } else if (ts.isModuleDeclaration(node) && ts.isIdentifier(node.name)) {
      countBinding(node.name);
    }
    if (ts.isWithStatement(node)) hasWith = true;
    ts.forEachChild(node, countBindings);
  };
  countBindings(file);
  const env = new Map<string, { value: string; scope: ts.Node; declPos: number }>();
  // ctx is the use site: an identifier resolves only when the use
  // is inside the const's scope and after its declaration.
  const evaluate = (node: ts.Node, ctx: ts.Node = node): string | null => {
    if (ts.isStringLiteral(node) || ts.isNoSubstitutionTemplateLiteral(node)) return node.text;
    if (ts.isIdentifier(node)) {
      const entry = env.get(node.text);
      return entry && entry.declPos < ctx.pos
        && entry.scope.pos <= ctx.pos && ctx.end <= entry.scope.end
        ? entry.value : null;
    }
    if (ts.isParenthesizedExpression(node) || ts.isAsExpression(node)
      || ts.isSatisfiesExpression(node)) return evaluate(node.expression, ctx);
    if (ts.isBinaryExpression(node) && node.operatorToken.kind === ts.SyntaxKind.PlusToken) {
      const l = evaluate(node.left, ctx); const r = evaluate(node.right, ctx);
      return l !== null && r !== null ? l + r : null;
    }
    if (ts.isTemplateExpression(node)) {
      let out = node.head.text;
      for (const span of node.templateSpans) {
        const v = evaluate(span.expression, ctx);
        if (v === null) return null;
        out += v + span.literal.text;
      }
      return out;
    }
    return null;
  };
  const allowed = new Map([
    ["components/play-loaded.tsx", "pair-host"],
    ["components/flags/pick-flag-screen.tsx", "pair-host"],
    ["subjects/shared/SubjectCase.tsx", "SubjectDetectiveHost"],
  ]);
  // Known prefix/suffix around the unknown parts of a specifier.
  const affixes = (node: ts.Node): { pre: string; post: string } => {
    const v = evaluate(node);
    if (v !== null) return { pre: v, post: v };
    if (ts.isParenthesizedExpression(node) || ts.isAsExpression(node)
      || ts.isSatisfiesExpression(node)) return affixes(node.expression);
    if (ts.isBinaryExpression(node) && node.operatorToken.kind === ts.SyntaxKind.PlusToken) {
      const l = affixes(node.left); const r = affixes(node.right);
      const lv = evaluate(node.left); const rv = evaluate(node.right);
      return { pre: lv !== null ? lv + r.pre : l.pre, post: rv !== null ? l.post + rv : r.post };
    }
    if (ts.isTemplateExpression(node)) {
      let pre = node.head.text; let post = "";
      let known = true;
      for (const span of node.templateSpans) {
        const v = evaluate(span.expression);
        if (known && v !== null) pre += v + span.literal.text;
        else { known = false; post = span.literal.text; }
      }
      return { pre, post: known ? pre : post };
    }
    return { pre: "", post: "" };
  };
  const provablyNonPair = (node: ts.Node): boolean => {
    const { pre, post } = affixes(node);
    // Relative ./ or ../ prefix only, no scheme colon: a
    // data:/https: .json glob is not a bundler data glob (edge P1.2).
    return /^\.\.?\//.test(pre) && !pre.includes(":") && !/[?#]/.test(pre) && post === ".json";
  };
  const check = (spec: string | null, dynamic: boolean, what: string, node?: ts.Node) => {
    if (spec === null) {
      if (node && !provablyNonPair(node)) {
        violations.push(`${rel}: unresolvable ${what} specifier (fail closed, dark guard)`);
      }
      return;
    }
    if (spec.includes("pair-film") && rel !== "components/ui/pair-host.tsx") {
      violations.push(`${rel}: pair-film ${what} "${spec}" outside pair-host (dark network)`);
    }
    const pair = pairSpecifier(spec);
    if (!pair) return;
    if (!dynamic) violations.push(`${rel}: static pair import "${spec}" (dark chunk)`);
    else if (allowed.get(rel) !== pair) violations.push(`${rel}: non-allowlisted pair import "${spec}"`);
    else lazy += 1;
  };
  const visit = (node: ts.Node): void => {
    if (ts.isVariableDeclaration(node) && ts.isIdentifier(node.name) && node.initializer
      && ts.isVariableDeclarationList(node.parent)
      && (node.parent.flags & ts.NodeFlags.Const) !== 0 && !hasWith) {
      const v = evaluate(node.initializer, node);
      // Scope of the declaration: the block/module/file holding
      // its statement, or the for-statement heading its list.
      const stmt = node.parent.parent;
      const scope = ts.isVariableStatement(stmt) ? stmt.parent : stmt;
      if (v !== null && bindingCount.get(node.name.text) === 1) {
        env.set(node.name.text, { value: v, scope, declPos: node.pos });
      }
    } else if (ts.isBinaryExpression(node) && ts.isIdentifier(node.left)
      && node.operatorToken.kind >= ts.SyntaxKind.FirstAssignment
      && node.operatorToken.kind <= ts.SyntaxKind.LastAssignment) {
      env.delete(node.left.text);
    } else if ((ts.isPrefixUnaryExpression(node) || ts.isPostfixUnaryExpression(node))
      && ts.isIdentifier(node.operand)
      && (node.operator === ts.SyntaxKind.PlusPlusToken
        || node.operator === ts.SyntaxKind.MinusMinusToken)) {
      env.delete(node.operand.text);
    } else if (ts.isImportDeclaration(node)) {
      const clause = node.importClause;
      const typeOnly = clause?.isTypeOnly
        || (clause?.namedBindings && ts.isNamedImports(clause.namedBindings)
          && clause.namedBindings.elements.length > 0
          && clause.namedBindings.elements.every((e) => e.isTypeOnly));
      if (!typeOnly && ts.isStringLiteral(node.moduleSpecifier)) {
        check(node.moduleSpecifier.text, false, "import");
      }
    } else if (ts.isExportDeclaration(node) && node.moduleSpecifier
      && ts.isStringLiteral(node.moduleSpecifier)) {
      const typeOnly = node.isTypeOnly
        || (node.exportClause && ts.isNamedExports(node.exportClause)
          && node.exportClause.elements.length > 0
          && node.exportClause.elements.every((e) => e.isTypeOnly));
      if (!typeOnly) check(node.moduleSpecifier.text, false, "re-export");
    } else if (ts.isCallExpression(node)) {
      const isImport = node.expression.kind === ts.SyntaxKind.ImportKeyword;
      const isRequire = ts.isIdentifier(node.expression) && node.expression.text === "require";
      if ((isImport || isRequire) && node.arguments.length > 0) {
        check(evaluate(node.arguments[0]), isImport, isImport ? "dynamic import" : "require", node.arguments[0]);
      }
    } else if (ts.isStringLiteral(node) || ts.isNoSubstitutionTemplateLiteral(node)) {
      if (node.text.includes("pair-film") && rel !== "components/ui/pair-host.tsx") {
        violations.push(`${rel}: pair-film string outside pair-host (dark network)`);
      }
    } else if (ts.isTemplateExpression(node) || ts.isBinaryExpression(node)) {
      const v = evaluate(node);
      if (v !== null && v.includes("pair-film") && rel !== "components/ui/pair-host.tsx") {
        violations.push(`${rel}: pair-film expression outside pair-host (dark network)`);
      }
    }
    ts.forEachChild(node, visit);
  };
  visit(file);
  return { violations, lazy };
}

describe("pair guards", () => {
  const css = read("../../game/loop/detective/detective.css");
  it("walk cycle bobs the painted figure, feet planted", () => {
    for (const k of ["detective-walk-bob", "pair-host-walk-in"]) {
      assert.ok(css.includes(k), k);
    }
    assert.ok(css.includes(".pair-motion-walk .pair-figure { animation: detective-walk-bob"), "walk actually bobs the figure");
    assert.ok(!css.includes("data-part"), "no flat-rig part selectors remain");
  });
  it("reduced motion stills pair and walk-in", () => {
    assert.match(css, /prefers-reduced-motion: reduce\) \{\s*\.pair-drawing \.pair-figure \{ animation: none !important; \}/);
    assert.ok(css.includes(".pair-host .pair-host-figures { animation: none !important; }"));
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
    // Floor 15 -> 14 (bench-behind cure, owner 2026-12-21): the
    // three deleted bench animations (detective-bench-watch,
    // detective-sip-holmes, detective-sip-watson) took the count
    // 17 -> 14; the floor tracks the shipped count exactly, so
    // the anti-vacuity bite is unchanged.
    assert.ok(animated >= 14, `guard actually saw animations (${animated})`);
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
    // Moment-flip inert leak (edge P1.2): overlay + Watch stay
    // mounted while filmOpen, so a flip to question cannot strand
    // the inert background or drop focus to body. Source pin only;
    // the executed keyboard journey stays third-party proof (P1.4).
    assert.ok(host.includes("{filmOpen ? ("), "overlay renders whenever filmOpen");
    assert.ok(!host.includes('filmOpen && displayMoment !== "question"'), "overlay never unmounts on moment flip");
    assert.ok(host.includes('displayMoment !== "question" || filmOpen'), "Watch (focus-return target) stays mounted while film open");
  });
  it("film close un-inerts before returning focus to Watch", () => {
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
      ["button margin kill", pinHost, pinCss + " button { margin: 9999px; }", []],
      ["button padding kill", pinHost, pinCss + " button { padding: 9999px; }", []],
      ["button max size zero kill", pinHost, pinCss + " button { max-width: 0; max-height: 0; }", []],
      ["button mask kill", pinHost, pinCss + " button { mask-image: linear-gradient(transparent, transparent); }", []],
      ["button font color kill", pinHost, pinCss + " button { font-size: 0; color: transparent; }", []],
      ["button z-index kill", pinHost, pinCss + " button { position: relative; z-index: -9999; }", []],
      ["button clip kill", pinHost, pinCss + " button { clip: rect(0 0 0 0); }", []],
      ["button flex-basis kill", pinHost, pinCss + " button { flex-basis: 0; min-width: 0; overflow: hidden; }", []],
      ["svg zero size kill", pinHost, pinCss + " svg { width: 0; height: 0; }", []],
      ["video zero size kill", pinHost, pinCss + " video { width: 0; height: 0; }", []],
      ["canvas opacity kill", pinHost, pinCss + " canvas { opacity: 0; }", []],
      ["canvas display kill", pinHost, pinCss + " canvas { display: none; }", []],
      // P1.2: animation subjects, keyframe parity, composition.
      ["classed ancestor animation fade kill", pinHost, pinCss + " .wrap { animation: x .1s forwards; } @keyframes x { to { opacity: 0; } }", []],
      ["div animation fade kill", pinHost, pinCss + " div { animation: x .1s forwards; } @keyframes x { to { opacity: 0; } }", []],
      ["universal animation fade kill", pinHost, pinCss + " * { animation: x .1s forwards; } @keyframes x { to { opacity: 0; } }", []],
      ["keyframe margin kill", pinHost, pinCss + " body { animation: x .1s forwards; } @keyframes x { to { margin-left: 9999px; } }", []],
      ["keyframe padding kill", pinHost, pinCss + " body { animation: x .1s forwards; } @keyframes x { to { padding: 9999px; } }", []],
      ["keyframe position inset kill", pinHost, pinCss + " body { animation: x .1s forwards; } @keyframes x { to { position: absolute; left: -9999px; } }", []],
      ["keyframe color kill", pinHost, pinCss + " .wrap { animation: x .1s forwards; } @keyframes x { to { color: transparent; } }", []],
      ["keyframe outline kill", pinHost, pinCss + " body { animation: x .1s forwards; } @keyframes x { to { outline: none; } }", []],
      ["keyframe mask kill", pinHost, pinCss + " body { animation: x .1s forwards; } @keyframes x { to { mask-image: linear-gradient(transparent, transparent); } }", []],
      ["keyframe font-size kill", pinHost, pinCss + " body { animation: x .1s forwards; } @keyframes x { to { font-size: 0; } }", []],
      ["keyframe z-index kill", pinHost, pinCss + " body { animation: x .1s forwards; } @keyframes x { to { z-index: -9999; } }", []],
      ["keyframe rotate origin kill", pinHost, pinCss + " body { animation: x .1s forwards; } @keyframes x { to { rotate: 15deg; transform-origin: -9999px 0; } }", []],
      ["keyframe unenumerated kill", pinHost, pinCss + " body { animation: x .1s forwards; } @keyframes x { to { text-indent: -9999px; } }", []],
      ["keyframe opacity static brightness kill", pinHost, pinCss + " body { filter: brightness(.51); animation: x .1s forwards; } @keyframes x { to { opacity: .51; } }", []],
      // P1.3: pseudo offset geometry, size derivations, decor paint.
      ["pseudo offset centre kill", pinHost, pinCss + ' .x::after { content: ""; position: absolute; top: 33px; left: 80px; width: 159px; height: 65px; }', []],
      ["pseudo padding size kill", pinHost, pinCss + ' .x::after { content: ""; position: absolute; top: 0; left: 0; width: 10px; height: 10px; padding: 999px; }', []],
      ["pseudo border size kill", pinHost, pinCss + ' .x::after { content: ""; position: absolute; top: 0; left: 0; width: 10px; height: 10px; border: 999px solid #000; }', []],
      ["pseudo outline size kill", pinHost, pinCss + ' .x::after { content: ""; position: absolute; top: 0; left: 0; width: 10px; height: 10px; outline: 999px solid #000; }', []],
      ["pseudo flex size kill", pinHost, pinCss + ' .x::after { content: ""; position: absolute; top: 0; left: 0; width: 10px; height: 999px; flex-basis: 999px; }', []],
      ["pseudo grid size kill", pinHost, pinCss + ' .x::after { content: ""; position: absolute; top: 0; left: 0; width: 10px; height: 999px; grid-template-columns: 999px; }', []],
      ["pseudo matrix3d kill", pinHost, pinCss + ' .x::after { content: ""; position: absolute; top: 0; left: 0; width: 100px; height: 100px; transform: matrix3d(9,0,0,0,0,9,0,0,0,0,1,0,0,0,0,1); }', []],
      ["pseudo matrix shear kill", pinHost, pinCss + ' .x::after { content: ""; position: absolute; top: 0; left: 0; width: 100px; height: 100px; transform: matrix(1, 9, 9, 1, 0, 0); }', []],
      ["pseudo halves min-height kill", pinHost, pinCss + ' .x::before { content: ""; position: absolute; top: 0; left: 0; right: 0; min-height: 39%; } .x::after { content: ""; position: absolute; bottom: 0; left: 0; right: 0; min-height: 39%; }', []],
      ["pseudo halves inset-block kill", pinHost, pinCss + ' .x::before { content: ""; position: absolute; inset-block: 0 61%; left: 0; right: 0; } .x::after { content: ""; position: absolute; inset-block: 61% 0; left: 0; right: 0; }', []],
      ["pseudo halves scaleY kill", pinHost, pinCss + ' .x::before { content: ""; position: absolute; top: 0; left: 0; right: 0; height: 20%; transform: scaleY(2); } .x::after { content: ""; position: absolute; bottom: 0; left: 0; right: 0; height: 20%; transform: scaleY(2); }', []],
      ["pseudo halves zoom kill", pinHost, pinCss + ' .x::before { content: ""; position: absolute; top: 0; left: 0; right: 0; height: 20%; zoom: 2; } .x::after { content: ""; position: absolute; bottom: 0; left: 0; right: 0; height: 20%; zoom: 2; }', []],
      ["decor gradient proportion kill", pinHost, pinCss + ' .atlas-bg::before { content: ""; position: absolute; inset: 0; z-index: 2; background: linear-gradient(#000 99%, transparent); }', []],
      ["decor border paint kill", pinHost, pinCss + ' .atlas-bg::before { content: ""; position: absolute; inset: 0; z-index: 2; border: 9999px solid #000; }', []],
      ["decor outline paint kill", pinHost, pinCss + ' .atlas-bg::before { content: ""; position: absolute; inset: 0; z-index: 2; outline: 9999px solid #000; }', []],
      ["decor var resolved kill", pinHost, pinCss + ' :root { --x: #000; } .atlas-bg::before { content: ""; position: absolute; inset: 0; z-index: 2; background: var(--x, transparent); }', []],
      ["decor glyph paint kill", pinHost, pinCss + ' .atlas-bg::before { content: "█"; position: absolute; inset: 0; z-index: 2; font-size: 999px; color: #000; }', []],
      ["root font rem pseudo kill", pinHost, pinCss + ' html { font-size: 100px; } .x::after { content: ""; position: absolute; top: 0; left: 0; width: 2rem; height: 1rem; }', []],
      // P1.4: classed chain composition, clip, var() box exemption.
      ["classed state margin chain kill", pinHost, pinCss + " .a:focus-within { margin-inline-start: 64px; } .b:focus-within { margin-inline-start: 64px; } .c:focus-within { margin-inline-start: 64px; } .d:focus-within { margin-inline-start: 64px; } .e:focus-within { margin-inline-start: 64px; } .f:focus-within { margin-inline-start: 64px; }", []],
      ["classed state padding chain kill", pinHost, pinCss + " .a:focus-within { padding: 32px; } .b:focus-within { padding: 32px; } .c:focus-within { padding: 32px; } .d:focus-within { padding: 32px; }", []],
      ["classed state border chain kill", pinHost, pinCss + " .a:focus-within { border: 16px solid red; } .b:focus-within { border: 16px solid red; } .c:focus-within { border: 16px solid red; }", []],
      ["classed state translate chain kill", pinHost, pinCss + " .a:focus-within { transform: translateX(8px); } .b:focus-within { transform: translateX(8px); }", []],
      ["classed state scale chain kill", pinHost, pinCss + " .a:focus-within { transform: scale(.9); } .b:focus-within { transform: scale(.9); }", []],
      ["classed state rotate chain kill", pinHost, pinCss + " .a:focus-within { rotate: 15deg; } .b:focus-within { rotate: 15deg; }", []],
      ["classed state scale zoom kill", pinHost, pinCss + " .wrap:focus-within { transform: scale(1.25); } body { zoom: 2; }", []],
      ["plain classed margin kill", pinHost, pinCss + " .wrap { margin-inline-start: 9999px; }", []],
      ["plain classed clip aspect kill", pinHost, pinCss + " .wrap { overflow: hidden; width: 132px; aspect-ratio: 4 / 1; }", []],
      ["classed state clip split kill", pinHost, pinCss + " .wrap:focus-within { overflow: hidden; } .wrap:focus-within { width: 100px; }", []],
      ["classed ancestor var padding kill", pinHost, pinCss + " :root { --p: 9999px; } .x > div { padding: var(--p); }", []],
      // Edge 7874940972 P1.1: subject parity — pair-owned/
      // component, bare element, plain classed, ::cue subjects.
      ["pair caption opacity kill", pinHost, pinCss + " .pair-host-caption { opacity: 0; }", []],
      ["pair figures opacity kill", pinHost, pinCss + " .pair-host-figures { opacity: 0; }", []],
      ["pair drawing opacity kill", pinHost, pinCss + " .pair-drawing { opacity: 0; }", []],
      ["pair film overlay opacity kill", pinHost, pinCss + " .pair-film-overlay { opacity: 0; }", []],
      ["pair hear display kill", pinHost, pinCss + " .pair-host-hear { display: none; }", []],
      ["pair transcript display kill", pinHost, pinCss + " .pair-film-transcript { display: none; }", []],
      ["element p opacity kill", pinHost, pinCss + " p { opacity: 0; }", []],
      ["element strong display kill", pinHost, pinCss + " strong { display: none; }", []],
      ["element span opacity kill", pinHost, pinCss + " span { opacity: 0; }", []],
      ["element summary display kill", pinHost, pinCss + " summary { display: none; }", []],
      ["element details opacity kill", pinHost, pinCss + " details { opacity: 0; }", []],
      ["svg path fill kill", pinHost, pinCss + " path { fill: transparent; }", []],
      ["svg g display kill", pinHost, pinCss + " g { display: none; }", []],
      ["svg circle fill-opacity kill", pinHost, pinCss + " circle { fill-opacity: 0; }", []],
      ["svg ellipse stroke kill", pinHost, pinCss + " ellipse { stroke: transparent; }", []],
      ["plain wrap opacity kill", pinHost, pinCss + " .wrap { opacity: 0; }", []],
      ["plain wrap display kill", pinHost, pinCss + " .wrap { display: none; }", []],
      ["plain wrap scale kill", pinHost, pinCss + " .wrap { scale: 0; }", []],
      ["plain wrap clip kill", pinHost, pinCss + " .wrap { clip-path: inset(50%); }", []],
      ["plain wrap positioned kill", pinHost, pinCss + " .wrap { position: absolute; left: 9999px; }", []],
      ["plain wrap translate kill", pinHost, pinCss + " .wrap { translate: 9999px 0; }", []],
      ["cue color kill", pinHost, pinCss + " video::cue { color: transparent; }", []],
      // P1.2: animation resting state, not end-frame only.
      ["animation reverse forwards kill", pinHost, pinCss + " .wrap { animation: kf .1s reverse forwards; } @keyframes kf { from { opacity: 0; } to { opacity: 1; } }", []],
      ["animation alternate-reverse forwards kill", pinHost, pinCss + " .wrap { animation: kf .1s alternate-reverse forwards; } @keyframes kf { from { opacity: 0; } to { opacity: 1; } }", []],
      ["animation paused kill", pinHost, pinCss + " .wrap { animation: kf .1s paused; } @keyframes kf { from { opacity: 0; } to { opacity: 1; } }", []],
      ["animation backwards delay kill", pinHost, pinCss + " .wrap { animation: kf .1s backwards; animation-delay: 99s; } @keyframes kf { from { opacity: 0; } to { opacity: 1; } }", []],
      ["animation split longhand kill", pinHost, pinCss + " .wrap { animation-name: kf; animation-duration: .1s; animation-direction: reverse; animation-fill-mode: forwards; } @keyframes kf { from { opacity: 0; } to { opacity: 1; } }", []],
      ["animation var name kill", pinHost, pinCss + " .wrap { animation: var(--a) .1s forwards; } @keyframes kf { to { opacity: 0; } }", []],
      ["animation keyframe custom-prop kill", pinHost, pinCss + " .wrap { opacity: var(--o); animation: kfo .1s forwards; } @keyframes kfo { to { --o: 0; } }", []],
      ["animation keyframe offset-path kill", pinHost, pinCss + ' .wrap { animation: kfp .1s forwards; } @keyframes kfp { to { offset-path: path("M9999px 0"); offset-distance: 100%; } }', []],
      ["animation keyframe fill kill", pinHost, pinCss + " .wrap { animation: kff .1s forwards; } @keyframes kff { to { fill: transparent; } }", []],
      ["animation end translate percent kill", pinHost, pinCss + " .wrap { animation: kft .1s forwards; } @keyframes kft { to { transform: translateX(999%); } }", []],
      ["other-sheet div fade kill", pinHost, pinCss, ["div { animation: kf .1s forwards; } @keyframes kf { to { opacity: 0; } }"]],
      ["other-sheet classed fade kill", pinHost, pinCss, [".wrap { animation: kf .1s forwards; } @keyframes kf { to { opacity: 0; } }"]],
      ["animation split delay rule kill", pinHost, pinCss + " .wrap { animation: kf .1s backwards; } .wrap { animation-delay: 99s; } @keyframes kf { from { opacity: 0; } to { opacity: 1; } }", []],
      // P1.3: pseudo/decor geometry + paint.
      ["pseudo right bottom centre kill", pinHost, pinCss + ' .x::after { content: ""; position: absolute; right: 80px; bottom: 33px; width: 159px; height: 65px; }', []],
      ["pseudo logical-end centre kill", pinHost, pinCss + ' .x::after { content: ""; position: absolute; inset-inline-end: 80px; inset-block-end: 33px; width: 159px; height: 65px; }', []],
      ["pseudo translate centre kill", pinHost, pinCss + ' .x::after { content: ""; position: absolute; left: 0; top: 0; width: 159px; height: 65px; transform: translate(80px, 33px); }', []],
      ["pseudo margin centre kill", pinHost, pinCss + ' .x::after { content: ""; position: absolute; left: 0; top: 0; margin-left: 80px; margin-top: 33px; width: 159px; height: 65px; }', []],
      ["pseudo box-sum centre kill", pinHost, pinCss + ' .x::after { content: ""; position: absolute; left: 80px; top: 33px; width: 79px; height: 25px; padding: 20px; border: 20px solid #000; }', []],
      ["pseudo halves padding kill", pinHost, pinCss + ' .x::before { content: ""; position: absolute; top: 0; left: 0; right: 0; height: 20%; padding-block: 40px; } .x::after { content: ""; position: absolute; bottom: 0; left: 0; right: 0; height: 20%; padding-block: 40px; }', []],
      ["decor backdrop blur kill", pinHost, pinCss + ' .atlas-bg::before { content: ""; position: absolute; inset: 0; z-index: 2; backdrop-filter: blur(99px); }', []],
      ["decor shadow spread kill", pinHost, pinCss + ' .atlas-bg::before { content: ""; position: absolute; inset: 0; z-index: 2; box-shadow: 0 0 0 9999px #000; }', []],
      ["decor conic paint kill", pinHost, pinCss + ' .atlas-bg::before { content: ""; position: absolute; inset: 0; z-index: 2; background: repeating-conic-gradient(#000 0 10deg, transparent 10deg 20deg); }', []],
      ["decor border-image kill", pinHost, pinCss + ' .atlas-bg::before { content: ""; position: absolute; inset: 0; z-index: 2; border-image: linear-gradient(#000, #000) 30 fill; }', []],
      ["decor tiled gradient kill", pinHost, pinCss + ' .atlas-bg::before { content: ""; position: absolute; inset: 0; z-index: 2; background: linear-gradient(#000 10%, transparent 10%); background-size: 4px 4px; }', []],
      ["decor content url kill", pinHost, pinCss + ' .atlas-bg::before { content: url(x.png); position: absolute; inset: 0; z-index: 2; }', []],
      // P1.4: var/cascade/root-font.
      ["var chain plain margin kill", pinHost, pinCss + " :root { --p: var(--q); --q: 9999px; } .wrap { margin: var(--p); }", []],
      ["plain margin calc kill", pinHost, pinCss + " .wrap { margin: calc(100% + 9999px); }", []],
      ["plain border var kill", pinHost, pinCss + " :root { --b: 9999px; } .wrap { border: var(--b) solid #000; }", []],
      ["plain margin chain kill", pinHost, pinCss + " .wrap { margin-left: 60px; } .wrap { margin-right: 60px; } .wrap { margin-top: 60px; }", []],
      ["var specificity scoped kill", pinHost, pinCss + " .wrap { --p: 9999px; } :root { --p: 12px; } .wrap { margin: var(--p); }", []],
      ["root font percent kill", pinHost, pinCss + " html { font-size: 300%; }", []],
      ["root font var kill", pinHost, pinCss + " :root { --f: 100px; } html { font-size: var(--f); }", []],
      ["root font shorthand kill", pinHost, pinCss + " html { font: 100px serif; }", []],
      // P1.5: control parity.
      ["button flex collapse kill", pinHost, pinCss + " button { flex: 0 0 0; }", []],
      ["button aspect kill", pinHost, pinCss + " button { aspect-ratio: 1000 / 1; }", []],
      ["button letter-spacing kill", pinHost, pinCss + " button { letter-spacing: -999px; }", []],
      ["button text-indent kill", pinHost, pinCss + " button { text-indent: -9999px; }", []],
      ["button mask-size kill", pinHost, pinCss + " button { mask-image: linear-gradient(#000, #000); mask-size: 0 0; }", []],
      ["button centre offset kill", pinHost, pinCss + " button { position: absolute; left: 50%; top: 50%; }", []],
      ["button displacement sum kill", pinHost, pinCss + " button { position: absolute; left: 60px; margin-left: 60px; padding-left: 60px; }", []],
      ["svg fill kill", pinHost, pinCss + " svg { fill: transparent; }", []],
      ["svg stroke kill", pinHost, pinCss + " svg { stroke: transparent; }", []],
      ["svg fill-opacity kill", pinHost, pinCss + " svg { fill-opacity: 0; }", []],
      ["host offset-path kill", pinHost, pinCss + ' .pair-host { offset-path: path("M9999px 0"); }', []],
      ["button offset-path kill", pinHost, pinCss + ' button { offset-path: path("M9999px 0"); }', []],
      // Edge 7875488066 P1.1: animation var()/fractional/paused
      // negative-delay resting state is any frame, not end/start.
      ["animation var direction kill", pinHost, pinCss + " :root { --d: reverse; } .wrap { animation: kf .1s var(--d) forwards; } @keyframes kf { from { opacity: 0; } to { opacity: 1; } }", []],
      ["animation var fill kill", pinHost, pinCss + " :root { --f: forwards; } .wrap { animation: kf .1s var(--f); } @keyframes kf { from { opacity: 1; } to { opacity: 0; } }", []],
      ["animation var play-state kill", pinHost, pinCss + " :root { --s: paused; } .wrap { animation: kf .1s var(--s); } @keyframes kf { from { opacity: 0; } to { opacity: 1; } }", []],
      ["animation var delay kill", pinHost, pinCss + " :root { --t: 99s; } .wrap { animation: kf .1s backwards var(--t); } @keyframes kf { from { opacity: 0; } to { opacity: 1; } }", []],
      ["animation var count kill", pinHost, pinCss + " :root { --n: 1.5; } .wrap { animation: kf .1s var(--n) forwards; } @keyframes kf { from { opacity: 1; } 50% { opacity: 0; } to { opacity: 1; } }", []],
      ["animation longhand var direction kill", pinHost, pinCss + " :root { --d: reverse; } .wrap { animation-name: kf; animation-duration: .1s; animation-direction: var(--d); animation-fill-mode: forwards; } @keyframes kf { from { opacity: 0; } to { opacity: 1; } }", []],
      ["animation longhand var fill kill", pinHost, pinCss + " :root { --f: forwards; } .wrap { animation-name: kf; animation-duration: .1s; animation-fill-mode: var(--f); } @keyframes kf { to { opacity: 0; } }", []],
      ["animation longhand var play kill", pinHost, pinCss + " :root { --s: paused; } .wrap { animation-name: kf; animation-duration: .1s; animation-play-state: var(--s); } @keyframes kf { from { opacity: 0; } to { opacity: 1; } }", []],
      ["animation longhand var delay kill", pinHost, pinCss + " :root { --t: 99s; } .wrap { animation-name: kf; animation-duration: .1s; animation-fill-mode: backwards; animation-delay: var(--t); } @keyframes kf { from { opacity: 0; } to { opacity: 1; } }", []],
      ["animation longhand var count kill", pinHost, pinCss + " :root { --n: 1.5; } .wrap { animation-name: kf; animation-duration: .1s; animation-iteration-count: var(--n); animation-fill-mode: forwards; } @keyframes kf { 50% { opacity: 0; } to { opacity: 1; } }", []],
      ["animation fractional 1.5 kill", pinHost, pinCss + " .wrap { animation: kf .1s 1.5 forwards; } @keyframes kf { from { opacity: 1; } 50% { opacity: 0; } to { opacity: 1; } }", []],
      ["animation fractional .5 kill", pinHost, pinCss + " .wrap { animation: kf .1s .5 forwards; } @keyframes kf { from { opacity: 1; } 50% { opacity: 0; } to { opacity: 1; } }", []],
      ["animation paused negative delay kill", pinHost, pinCss + " .wrap { animation: kf 1s paused; animation-delay: -.5s; } @keyframes kf { from { opacity: 1; } 50% { opacity: 0; } to { opacity: 1; } }", []],
      // P1.2: @property registry, universal root font, var chains.
      ["property initial margin kill", pinHost, pinCss + ' @property --p { syntax: "<length>"; inherits: false; initial-value: 9999px; } .wrap { margin: var(--p); }', []],
      ["property initial color kill", pinHost, pinCss + ' @property --c { syntax: "<color>"; inherits: false; initial-value: transparent; } .wrap { color: var(--c); }', []],
      ["universal font-size kill", pinHost, pinCss + " * { font-size: 100px; }", []],
      ["plain wrap var color kill", pinHost, pinCss + " :root { --c: transparent; } .wrap { color: var(--c); }", []],
      ["other-sheet margin chain kill", pinHost, pinCss, [".wrap { margin-left: 60px; } .wrap { margin-right: 60px; } .wrap { margin-top: 60px; }"]],
      ["other-sheet padding chain kill", pinHost, pinCss, [".wrap { padding-left: 60px; } .wrap { padding-right: 60px; } .wrap { padding-top: 60px; }"]],
      ["compound margin chain kill", pinHost, pinCss + " .wrap.inner { margin-left: 60px; margin-right: 60px; margin-top: 60px; }", []],
      ["id margin chain kill", pinHost, pinCss + " #wrap { margin-left: 60px; margin-right: 60px; margin-top: 60px; }", []],
      ["inline displacement chain kill", pinHost, pinCss + " .wrap { margin-inline-start: 60px; margin-inline-end: 60px; padding-inline-start: 60px; }", []],
      // P1.3: subject/control parity.
      ["other-sheet wrap opacity kill", pinHost, pinCss, [".wrap { opacity: 0; }"]],
      ["other-sheet wrap display kill", pinHost, pinCss, [".wrap { display: none; }"]],
      ["compound wrap opacity kill", pinHost, pinCss + " .wrap.inner { opacity: 0; }", []],
      ["id wrap opacity kill", pinHost, pinCss + " #wrap { opacity: 0; }", []],
      ["button text-fill kill", pinHost, pinCss + " button { -webkit-text-fill-color: transparent; }", []],
      ["caption text-fill kill", pinHost, pinCss + " .pair-host-caption { -webkit-text-fill-color: transparent; }", []],
      ["hear text-fill kill", pinHost, pinCss + " .pair-host-hear { -webkit-text-fill-color: transparent; }", []],
      ["cue text-fill kill", pinHost, pinCss + " video::cue { -webkit-text-fill-color: transparent; }", []],
      ["circle r zero kill", pinHost, pinCss + " circle { r: 0; }", []],
      ["ellipse rx zero kill", pinHost, pinCss + " ellipse { rx: 0; }", []],
      ["circle cx offscreen kill", pinHost, pinCss + " circle { cx: -9999px; }", []],
      ["path d empty kill", pinHost, pinCss + " path { d: path('M0 0'); }", []],
      ["caption max-height clip kill", pinHost, pinCss + " .pair-host-caption { max-height: 0; overflow: hidden; }", []],
      ["figures height zero kill", pinHost, pinCss + " .pair-host-figures { height: 0; overflow: hidden; }", []],
      ["details content display kill", pinHost, pinCss + " details::details-content { display: none; }", []],
      // P1.4: pseudo/decor/keyframe parity.
      ["pseudo matrix centre kill", pinHost, pinCss + ' .x::after { content: ""; position: absolute; left: 0; top: 0; width: 159px; height: 65px; transform: matrix(1, 0, 0, 1, 80, 33); }', []],
      ["pseudo offset-path centre kill", pinHost, pinCss + ' .x::after { content: ""; position: absolute; left: 0; top: 0; width: 159px; height: 65px; offset-path: path("M80px 33px"); offset-distance: 100%; }', []],
      ["plain overlay element kill", pinHost, pinCss + " .overlay { position: fixed; inset: 0; background: #000; }", []],
      ["two before halves kill", pinHost, pinCss + ' .a::before { content: ""; position: absolute; top: 0; left: 0; right: 0; height: 50%; background: #000; } .b::before { content: ""; position: absolute; bottom: 0; left: 0; right: 0; height: 50%; background: #000; }', []],
      ["keyframe r zero kill", pinHost, pinCss + " .wrap { animation: kf .1s forwards; } @keyframes kf { to { r: 0; } }", []],
      ["keyframe cx offscreen kill", pinHost, pinCss + " .wrap { animation: kf .1s forwards; } @keyframes kf { to { cx: -9999px; } }", []],
      ["keyframe dasharray kill", pinHost, pinCss + " .wrap { animation: kf .1s forwards; } @keyframes kf { to { stroke-dasharray: 0 9999; } }", []],
      ["keyframe inset shadow kill", pinHost, pinCss + " .wrap { animation: kf .1s forwards; } @keyframes kf { to { box-shadow: inset 0 0 0 9999px #000; } }", []],
      ["keyframe var color kill", pinHost, pinCss + " :root { --c: rgba(0,0,0,0); } .wrap { animation: kf .1s forwards; } @keyframes kf { to { color: var(--c); } }", []],
      // Edge 7876067976 P1.1: var() chains (transitive resolution).
      ["var chain direction kill", pinHost, pinCss + " :root { --e: reverse; --d: var(--e); } .wrap { animation: kf .1s var(--d) forwards; } @keyframes kf { from { opacity: 0; } to { opacity: 1; } }", []],
      ["var chain fill kill", pinHost, pinCss + " :root { --e: forwards; --f: var(--e); } .wrap { animation: kf .1s var(--f); } @keyframes kf { to { opacity: 0; } }", []],
      ["var chain play kill", pinHost, pinCss + " :root { --e: paused; --s: var(--e); } .wrap { animation: kf .1s var(--s); } @keyframes kf { from { opacity: 0; } to { opacity: 1; } }", []],
      ["var chain delay kill", pinHost, pinCss + " :root { --e: 99s; --t: var(--e); } .wrap { animation: kf .1s backwards var(--t); } @keyframes kf { from { opacity: 0; } to { opacity: 1; } }", []],
      ["var chain count kill", pinHost, pinCss + " :root { --e: 1.5; --n: var(--e); } .wrap { animation: kf .1s var(--n) forwards; } @keyframes kf { 50% { opacity: 0; } to { opacity: 1; } }", []],
      ["var chain paused negative delay kill", pinHost, pinCss + " :root { --e: -.5s; --t: var(--e); } .wrap { animation: kf 1s paused; animation-delay: var(--t); } @keyframes kf { 50% { opacity: 0; } to { opacity: 1; } }", []],
      ["property chain direction kill", pinHost, pinCss + ' @property --e { syntax: "*"; inherits: false; initial-value: reverse; } :root { --d: var(--e); } .wrap { animation: kf .1s var(--d) forwards; } @keyframes kf { from { opacity: 0; } to { opacity: 1; } }', []],
      ["var chain text-fill kill", pinHost, pinCss + " :root { --e: transparent; --c: var(--e); } .wrap { -webkit-text-fill-color: var(--c); }", []],
      ["var chain cx kill", pinHost, pinCss + " :root { --e: 9999px; --x: var(--e); } circle { cx: var(--x); }", []],
      ["var chain box kill", pinHost, pinCss + " :root { --e: 9999px; --p: var(--e); } .wrap { padding: var(--p); }", []],
      ["var chain dash kill", pinHost, pinCss + " :root { --e: 9999; --g: var(--e); } path { stroke-dasharray: 0 var(--g); }", []],
      ["var chain shadow kill", pinHost, pinCss + " :root { --e: 9999px; --s: var(--e); } .wrap { box-shadow: inset 0 0 0 var(--s) #000; }", []],
      ["defined var geometry kill", pinHost, pinCss + " :root { --r: 0; } circle { r: var(--r); }", []],
      ["longhand fallback delay kill", pinHost, pinCss + " .wrap { animation: kf 1s paused; animation-delay: var(--t, -.5s); } @keyframes kf { 50% { opacity: 0; } to { opacity: 1; } }", []],
      // P1.2: cross-sheet/conditional/selector parity.
      ["other-sheet transform kill", pinHost, pinCss, [".wrap { transform: translateX(9999px); }"]],
      ["other-sheet scale kill", pinHost, pinCss, [".wrap { scale: 0; }"]],
      ["other-sheet zero size kill", pinHost, pinCss, [".wrap { width: 0; height: 0; }"]],
      ["other-sheet font-size kill", pinHost, pinCss, [".wrap { font-size: 0; }"]],
      ["conditional media opacity kill", pinHost, pinCss, ["@media (max-width: 9999px) { .wrap { opacity: 0; } }"]],
      ["not spelling opacity kill", pinHost, pinCss + " .wrap:not(.x) { opacity: 0; }", []],
      ["universal class spelling opacity kill", pinHost, pinCss + " *.wrap { opacity: 0; }", []],
      ["is spelling opacity kill", pinHost, pinCss + " .wrap:is(.inner) { opacity: 0; }", []],
      ["class attr opacity kill", pinHost, pinCss + " [class] { opacity: 0; }", []],
      ["is universal root font kill", pinHost, pinCss + " :is(*) { font-size: 100px; }", []],
      ["where html root font kill", pinHost, pinCss + " :where(html) { font-size: 100px; }", []],
      // P1.3: overlay/pseudo aggregation.
      ["overlay longhand kill", pinHost, pinCss + " .overlay { position: fixed; top: 0; left: 0; right: 0; bottom: 0; background: #000; }", []],
      ["overlay viewport size kill", pinHost, pinCss + " .overlay { position: fixed; top: 0; left: 0; width: 100vw; height: 100vh; background: #000; }", []],
      ["overlay inset 17 kill", pinHost, pinCss + " .overlay { position: fixed; inset: 17px; background: #000; }", []],
      ["overlay split rule kill", pinHost, pinCss + " .overlay { position: fixed; } .overlay { inset: 0; background: #000; }", []],
      ["other-sheet overlay kill", pinHost, pinCss, [".overlay { position: fixed; inset: 0; background: #000; }"]],
      ["overlay gradient image kill", pinHost, pinCss + " .overlay { position: fixed; inset: 0; background-image: linear-gradient(#000, #000); }", []],
      ["gradient halves kill", pinHost, pinCss + ' .a::before { content: ""; position: absolute; top: 0; left: 0; right: 0; height: 50%; background-image: linear-gradient(#000, #000); } .b::before { content: ""; position: absolute; bottom: 0; left: 0; right: 0; height: 50%; background-image: linear-gradient(#000, #000); }', []],
      ["overlay var paint kill", pinHost, pinCss + " :root { --e: #000; --c: var(--e); } .overlay { position: fixed; inset: 0; background: var(--c); }", []],
      ["pseudo translate centre kill", pinHost, pinCss + ' .x::after { content: ""; position: absolute; left: 0; top: 0; width: 159px; height: 65px; translate: 80px 33px; background: #000; }', []],
      ["pseudo offset circle centre kill", pinHost, pinCss + ' .x::after { content: ""; position: absolute; left: 0; top: 0; width: 159px; height: 65px; offset-path: circle(0px at 80px 33px); background: #000; }', []],
      // P1.4: subject parity leftovers.
      ["text-fill rgba zero kill", pinHost, pinCss + " .wrap { -webkit-text-fill-color: rgba(0,0,0,0); }", []],
      ["text-fill color-mix kill", pinHost, pinCss + " .wrap { -webkit-text-fill-color: color-mix(in srgb, #000, transparent 100%); }", []],
      ["path d micro kill", pinHost, pinCss + ' path { d: path("M0 0 L0.1 0"); }', []],
      ["stroke-width huge kill", pinHost, pinCss + " path { stroke-width: 9999; }", []],
      // P2: exemption scope (shipped sheet/property only).
      ["bench collapsing other prop kill", pinHost, pinCss + " .detective-bench-collapsing { opacity: 0; }", []],
      ["cheers spark pair-sheet kill", pinHost, pinCss + " .cheers-spark { opacity: 0; }", []],
      ["site-header other-sheet margin chain kill", pinHost, pinCss, [".site-header { margin-left: 60px; margin-right: 60px; margin-top: 60px; }"]],
    ] as [string, string, string, string[]][]) {
      if (focusLandingPin(h, c, o) === null) evading.push(name);
    }
    assert.deepEqual(evading, [], "every sabotage fixture reds the pin");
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
    assert.ok(hostCode.includes("if (!pairOn || filmOpen)"),
      "auto-speak beat gated by filmOpen, dedup not burned unheard");
  });
  it("film captions cover the whole film with no gap", () => {
    const vtt = read("../../../public/assets/detective/pair-film.vtt");
    const cues = [...vtt.matchAll(/(\d+):(\d+\.\d+) --> (\d+):(\d+\.\d+)/g)]
      .map((m) => [Number(m[1]) * 60 + Number(m[2]), Number(m[3]) * 60 + Number(m[4])] as const);
    assert.ok(cues.length >= 5);
    for (let i = 1; i < cues.length; i++) {
      assert.ok(cues[i][0] - cues[i - 1][1] <= 0.4 + 1e-9, `caption gap before cue ${i}`);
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
    // Whole-src AST scan (edge P1.2 + addendum 7853517285): EVERY
    // non-test module is parsed — no text prefilter, so a
    // concat-split specifier in a file with no literal "pair"
    // cannot hide. Pair imports must be the three allowlisted
    // lazy dynamic imports; unresolvable specifiers fail closed
    // except provably-non-pair fixed-dir + .json glob shapes.
    // Non-TS surfaces (css/html) are text-scanned for film assets
    // and pair @import/url pulls, and every stylesheet's pair
    // selectors are finite-motion checked (addendum item 2).
    const srcRoot = join(here, "../..");
    let lazySeen = 0;
    for (const rel of readdirSync(srcRoot, { recursive: true }) as string[]) {
      if (/\.(css|html|htm)$/.test(rel)) {
        const src = readFileSync(join(srcRoot, rel), "utf8");
        assert.ok(!/pair-film\.(mp4|vtt)/.test(src), `${rel}: pair film asset on non-TS surface`);
        assert.ok(!/@import[^;]*pair|url\([^)]*pair/.test(src), `${rel}: pair @import/url pull`);
        continue;
      }
      if (!/\.(ts|tsx|js|jsx|mjs|cjs|mts|cts)$/.test(rel) || /\.test\.(ts|tsx|js|jsx)$/.test(rel)) continue;
      const src = readFileSync(join(srcRoot, rel), "utf8");
      const scan = pairImportScan(rel, src);
      assert.deepEqual(scan.violations, [], scan.violations.join("; "));
      lazySeen += scan.lazy;
    }
    assert.equal(lazySeen, 3, "exactly the three allowlisted lazy pair imports");
    // Finite-motion scope (addendum item 2): detective.css is
    // checked whole above; every other stylesheet is checked for
    // pair selectors, so pair animation cannot hide in another
    // sheet. Tailwind animate-*/arbitrary animation utilities are
    // banned in pair components and their mount files (infinite
    // utilities animate-spin/pulse/bounce/ping included).
    let cssSeen = 0;
    for (const rel of readdirSync(srcRoot, { recursive: true }) as string[]) {
      if (!/\.css$/.test(rel)) continue;
      cssSeen += 1;
      assertFiniteCss(readFileSync(join(srcRoot, rel), "utf8"), true);
    }
    assert.ok(cssSeen >= 24, `all stylesheets scanned (${cssSeen})`);
    assert.throws(() => assertFiniteCss(".pair-host { animation: a 1s infinite; }", true),
      "pair rule in another sheet bites");
    assert.equal(assertFiniteCss(".other { animation: a 1s infinite; }", true), 0,
      "non-pair rules in other sheets are not this guard's scope");
    const tailwindAnimate = /\banimate-(spin|pulse|bounce|ping|\[)|\[animation:/;
    for (const f of ["./pair-host.tsx", "./DetectivePair.tsx",
      "../../subjects/shared/SubjectDetectiveHost.tsx",
      "../play-loaded.tsx", "../flags/pick-flag-screen.tsx",
      "../../subjects/shared/SubjectCase.tsx"]) {
      assert.ok(!tailwindAnimate.test(read(f)), `${f}: no Tailwind animate-* on pair surface`);
    }
    assert.ok(tailwindAnimate.test('className="pair-host animate-spin"'), "animate-spin sabotage shape bites");
    // WAAPI / inline-style motion scope: pair components declare no
    // element.animate() and no inline animation/transition style;
    // all pair motion lives in the guarded stylesheet.
    for (const f of ["./pair-host.tsx", "./DetectivePair.tsx", "../../subjects/shared/SubjectDetectiveHost.tsx"]) {
      const src = read(f);
      assert.ok(!/\.animate\s*\(/.test(src), `${f}: no WAAPI animate()`);
      assert.ok(!/\b(animation|transition)\s*:/.test(src), `${f}: no inline animation/transition style`);
    }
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
