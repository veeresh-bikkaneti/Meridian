import { arr, pxEq, rec, str, type Decl } from "./pair-guards-css.test.ts";
import type { FocusCtx } from "./pair-guards-focus-ctx.test.ts";

export function makeSubject(ctx: FocusCtx) {
  const { killProps, declName, alphaZero, boundedKill, lastCompound } = ctx;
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
    const { varNames, varDimPx, customProps, maxDimPx, alphaLtHalf, varGraphJson, alphaNearZero, varGraphNums, declDimPx } = ctx;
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
  return { subjectKillProps, subjectKill, controlSubject };
}
