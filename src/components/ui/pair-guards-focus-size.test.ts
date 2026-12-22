import { arr, pxEq, rec, str, type Decl } from "./pair-guards-css.test.ts";

export function makeSize() {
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
  return { overflowClip, definiteSize, smallSize, sizePx };
}
