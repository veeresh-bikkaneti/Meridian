import ts from "typescript";
import { arr, cssImports, parseCssRules, parseKeyframes, pxEq, rec, str, type CssRule, type Decl } from "./pair-guards-css.test.ts";
import type { Contrib, FocusCtx } from "./pair-guards-focus-ctx.test.ts";
import { makeBind } from "./pair-guards-focus-bind.test.ts";
import { makeKill } from "./pair-guards-focus-kill.test.ts";
import { makeSuspect } from "./pair-guards-focus-suspect.test.ts";
import { makeSize } from "./pair-guards-focus-size.test.ts";
import { makeSubject } from "./pair-guards-focus-subject.test.ts";
import { makeAnimation } from "./pair-guards-focus-animation.test.ts";
import { makeVar } from "./pair-guards-focus-var.test.ts";
import { makePair } from "./pair-guards-focus-pair.test.ts";
import { makePseudo } from "./pair-guards-focus-pseudo.test.ts";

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
export function focusLandingPin(hostSrc: string, cssText: string, otherCssTexts: string[] = [],
  sheetPaths: string[] = []): string | null {
  // Single shared host-class set (edge 7859812400 P1.1): binding
  // and suspect() must never drift. The displayMoment template
  // fragment "pair-host-" is NOT a host class and NOT a bound
  // token; it is allowed only glued to ${displayMoment} below.
  const moments = ["open", "question", "correct", "wrong", "finished", "unsolved"];
  const hostClasses = new Set(["pair-host", "pair-host-still",
    ...moments.map((m) => `pair-host-${m}`)]);
  const file = ts.createSourceFile("pair-host.tsx", hostSrc, ts.ScriptTarget.Latest, true, ts.ScriptKind.TSX);
  // Shared factory context: getters preserve the original
  // closure bindings (late-bound names resolve at call time).
  const ctx: FocusCtx = {
    get moments() { return moments; },
    get hostClasses() { return hostClasses; },
    get sheets() { return sheets; },
    get killProps() { return killProps; },
    get alphaZero() { return alphaZero; },
    get widthTooThin() { return widthTooThin; },
    get killReason() { return killReason; },
    get declName() { return declName; },
    get lastCompound() { return lastCompound; },
    get smallPx() { return smallPx; },
    get smallAngle() { return smallAngle; },
    get boundedScale() { return boundedScale; },
    get boundedKill() { return boundedKill; },
    get pxOf() { return pxOf; },
    get degOf() { return degOf; },
    get contribOf() { return contribOf; },
    get aggKill() { return aggKill; },
    get subjectKillProps() { return subjectKillProps; },
    get subjectKill() { return subjectKill; },
    get keyframes() { return keyframes; },
    get customProps() { return customProps; },
    get varNames() { return varNames; },
    get varDimPx() { return varDimPx; },
    get declDimPx() { return declDimPx; },
    get varGraphJson() { return varGraphJson; },
    get varGraphNums() { return varGraphNums; },
    get alphaLtHalf() { return alphaLtHalf; },
    get alphaNearZero() { return alphaNearZero; },
    get maxDimPx() { return maxDimPx; },
    // find is declared near the end; forward lazily so an
    // early animationKill call keeps original semantics.
    find: (i: number) => find(i),
  };
  const bound = makeBind(ctx)(file);
  if (bound !== 1) return `expected exactly one returned JSX div binding ref/role/label/tabIndex/pair-host, found ${bound}`;
  const { killProps, alphaZero, widthTooThin, killReason } = makeKill(ctx);
  const { stateRe, namedAncestorRe, suspect, declName, lastCompound, plainAncestor, namedStateAncestor,
    smallPx, smallAngle, boundedScale, pxOf, degOf, contribOf, aggKill,
    boundedKill } = makeSuspect(ctx);
  const { overflowClip, definiteSize, smallSize, sizePx } = makeSize();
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
  const { subjectKillProps, subjectKill, controlSubject } = makeSubject(ctx);
  const { animationKill } = makeAnimation(ctx);
  // Custom-property definitions across sheets (edge 7874388522
  // P1.3/P1.4): var() paint/box exemptions resolve against them;
  // a var defined huge/opaque cannot hide behind a transparent
  // fallback or a dimension-free token stream.
  // All definitions per name (edge 7874940972 P1.4): last-wins
  // hid a scoped huge def behind a later :root small def
  // (.wrap{--p:9999px}:root{--p:12px}); resolution is worst-case
  // over every definition, recursively through var() chains.
  const varHelpers = makeVar(ctx);
  if (typeof varHelpers === "string") return varHelpers;
  const { customProps, varDimPx, declDimPx, varNames, varGraphJson,
    varGraphNums, alphaLtHalf, alphaNearZero, maxDimPx } = varHelpers;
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
  const { subjectExempt, pairKill } = makePair(ctx);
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
  const { shippedDecor, pseudoKill, halfCover } = makePseudo(ctx);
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
