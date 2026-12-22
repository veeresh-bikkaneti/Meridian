import { arr, pxEq, rec, str, type Decl } from "./pair-guards-css.test.ts";
import type { FocusCtx } from "./pair-guards-focus-ctx.test.ts";

export function makePair(ctx: FocusCtx) {
  const { declName, subjectKill, varNames, customProps, varGraphJson, alphaNearZero, alphaZero, maxDimPx, contribOf, degOf } = ctx;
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
  return { subjectExempt, pairKill };
}
