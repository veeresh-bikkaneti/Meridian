import { arr, pxEq, rec, str, type Decl } from "./pair-guards-css.test.ts";
import type { Contrib, FocusCtx } from "./pair-guards-focus-ctx.test.ts";

export function makeSuspect(ctx: FocusCtx) {
  const { hostClasses, killReason } = ctx;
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
  return { stateRe, namedAncestorRe, suspect, declName, lastCompound, plainAncestor, namedStateAncestor, smallPx, smallAngle, boundedScale, pxOf, degOf, contribOf, aggKill, boundedKill };
}
