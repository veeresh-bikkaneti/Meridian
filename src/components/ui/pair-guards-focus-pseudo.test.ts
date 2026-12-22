import { arr, pxEq, rec, str, type Decl } from "./pair-guards-css.test.ts";
import type { FocusCtx } from "./pair-guards-focus-ctx.test.ts";

export function makePseudo(ctx: FocusCtx) {
  const { declDimPx, varNames, customProps, varGraphJson, maxDimPx } = ctx;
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
  return { shippedDecor, pseudoKill, halfCover };
}
