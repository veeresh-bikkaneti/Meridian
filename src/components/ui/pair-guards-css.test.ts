import { readFileSync, readdirSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { transform } from "lightningcss";
import ts from "typescript";
export const here = dirname(fileURLToPath(import.meta.url));
export const read = (f: string) => readFileSync(join(here, f), "utf8");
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
export type Decl = { property: string; value: unknown; important: boolean };
export type CssRule = { selectors: string[]; decls: Map<string, string>; raw: Decl[]; order: number; conditional: boolean };
export const rec = (v: unknown): Record<string, unknown> =>
  (typeof v === "object" && v !== null ? v : {}) as Record<string, unknown>;
export const arr = (v: unknown): unknown[] => (Array.isArray(v) ? v : []);
export const str = (v: unknown): string => (typeof v === "string" ? v : "");
// Re-emission must escape decoded values (edge 7870894202
// P1.1): lightningcss hands back decoded attr values and
// idents, so a value containing " or an ident containing )
// re-emitted raw desyncs suspect()'s quote-aware strip and
// exposes a fake sibling class/id. Escape every delimiter;
// suspect() scanners treat \x as one inert char.
export const escIdent = (s: string): string => s.replace(/[^\w-]/g, (c) =>
  c.charCodeAt(0) >= 0x80 ? c
  : c.charCodeAt(0) < 0x20 || c.charCodeAt(0) === 0x7f
    ? `\\${c.charCodeAt(0).toString(16).padStart(6, "0")}` : `\\${c}`);
export const escString = (s: string): string => [...s].map((c) =>
  c === '"' || c === "\\" ? `\\${c}`
  : c.charCodeAt(0) < 0x20 || c.charCodeAt(0) === 0x7f
    ? `\\${c.charCodeAt(0).toString(16).padStart(6, "0")}` : c).join("");
export function selectorText(sel: unknown): string {
  return arr(sel).map((c) => {
    const o = rec(c);
    switch (o.type) {
      case "class": return `.${escIdent(str(o.name))}`;
      case "id": return `#${escIdent(str(o.name))}`;
      case "type": return escIdent(str(o.name));
      case "universal": return "*";
      case "nesting": return "&";
      case "attribute": {
        // Operator + value are load-bearing (TD-04.6 item g):
        // [class*=pair-host] must stay visible to pairSelector
        // and suspect(), not collapse to a bare [class].
        const op = rec(o.operation);
        const sym = { equal: "=", substring: "*=", includes: "~=",
          "dash-match": "|=", prefix: "^=", suffix: "$=" }[str(op.operator)];
        return sym
          ? `[${escIdent(str(o.name))}${sym}"${escString(str(op.value))}"]`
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
export function parseCssRules(cssText: string): CssRule[] {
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
export function cssImports(cssText: string): string[] {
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
export function propertyInitials(cssText: string): Map<string, Decl[]> {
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
export const pxEq = (n: number, unit: string): number => {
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
export function parseKeyframes(cssText: string): Map<string, { all: Decl[]; end: Decl[]; start: Decl[] }> {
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
