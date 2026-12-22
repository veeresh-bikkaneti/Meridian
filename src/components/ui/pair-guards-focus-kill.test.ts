import { arr, pxEq, rec, str, type Decl } from "./pair-guards-css.test.ts";
import type { FocusCtx } from "./pair-guards-focus-ctx.test.ts";

export function makeKill(ctx: FocusCtx) {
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
  return { killProps, alphaZero, widthTooThin, killReason };
}
