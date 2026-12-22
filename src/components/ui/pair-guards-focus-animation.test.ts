import { arr, rec, str, type CssRule, type Decl } from "./pair-guards-css.test.ts";
import type { FocusCtx } from "./pair-guards-focus-ctx.test.ts";

export function makeAnimation(ctx: FocusCtx) {
  const { declName, keyframes, contribOf, subjectKill, subjectKillProps, aggKill } = ctx;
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
    const { varNames, customProps, varGraphJson, find } = ctx;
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
  return { animationKill };
}
