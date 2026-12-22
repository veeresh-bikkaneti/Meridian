import { parseCssRules, propertyInitials, pxEq, rec, str, type Decl } from "./pair-guards-css.test.ts";
import type { FocusCtx } from "./pair-guards-focus-ctx.test.ts";

export function makeVar(ctx: FocusCtx) {
  const { sheets, declName } = ctx;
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
  return { customProps, varDimPx, declDimPx, varNames, varGraphJson, varGraphNums, alphaLtHalf, alphaNearZero, maxDimPx };
}
