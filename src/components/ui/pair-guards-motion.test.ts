import assert from "node:assert/strict";
import { arr, parseCssRules, rec, str, type Decl } from "./pair-guards-css.test.ts";

const timeS = (t: unknown): number => {
  const o = rec(t);
  const n = typeof o.value === "number" ? o.value : Number.NaN;
  return o.type === "milliseconds" ? n / 1000 : n;
};
const nameOf = (n: unknown): string => {
  const o = rec(n);
  return o.type === "none" ? "none" : str(o.value) || "none";
};
/** Effective spans for one merged selector. Declarations apply in
 * cascade order (all normal in source order, then all !important
 * in source order): a shorthand resets every longhand list, a
 * longhand replaces its own list — so longhand-before-shorthand
 * and !important-shorthand-vs-plain-longhand resolve as browsers
 * do. Any infinite count, scroll/view timeline, animation-range,
 * or unparsed (var/env/...) animation/transition declaration
 * fails wherever it appears, winner or not. */
function assertMergedFinite(sel: string, decls: Decl[]): number {
  let names: string[] | null = null;
  let durations: number[] = []; let delays: number[] = []; let counts: number[] = [];
  let tProps: string[] | null = null;
  let tDurations: number[] = []; let tDelays: number[] = [];
  const ordered = [...decls.filter((d) => !d.important), ...decls.filter((d) => d.important)];
  for (const d of ordered) {
    const prop = d.property;
    if (prop === "unparsed") {
      const id = str(rec(rec(d.value).propertyId).property);
      assert.ok(!/^(animation|transition|all\b)/.test(id),
        `unresolvable ${id} timing (var/env/global keyword): ${sel}`);
      continue;
    }
    if (prop === "all") {
      assert.ok(!/^(inherit|revert)/.test(str(d.value)), `all:${str(d.value)} could inherit motion: ${sel}`);
    } else if (prop === "animation") {
      const list = arr(d.value).map(rec);
      names = list.map((a) => nameOf(a.name));
      durations = list.map((a) => timeS(a.duration));
      delays = list.map((a) => timeS(a.delay));
      counts = list.map((a) => {
        const c = rec(a.iterationCount);
        assert.notEqual(c.type, "infinite", `infinite animation: ${sel}`);
        return typeof c.value === "number" ? c.value : 1;
      });
      for (const a of list) {
        const tl = str(rec(a.timeline).type);
        assert.ok(tl === "" || tl === "auto" || tl === "none",
          `scroll/view animation-timeline is time-unbounded: ${sel}`);
      }
    } else if (prop === "animation-name") names = arr(d.value).map(nameOf);
    else if (prop === "animation-duration") durations = arr(d.value).map(timeS);
    else if (prop === "animation-delay") delays = arr(d.value).map(timeS);
    else if (prop === "animation-iteration-count") {
      counts = arr(d.value).map((c) => {
        assert.notEqual(rec(c).type, "infinite", `infinite animation-iteration-count: ${sel}`);
        return typeof rec(c).value === "number" ? (rec(c).value as number) : Number.NaN;
      });
    } else if (prop === "animation-timeline") {
      for (const t of arr(d.value)) {
        const tl = str(rec(t).type);
        assert.ok(tl === "auto" || tl === "none", `scroll/view animation-timeline: ${sel}`);
      }
    } else if (/^animation-range/.test(prop)) {
      assert.fail(`animation-range is scroll-driven, time-unbounded: ${sel}`);
    } else if (prop === "transition") {
      const list = arr(d.value).map(rec);
      tProps = list.map((t) => str(rec(t.property).property) || "all");
      tDurations = list.map((t) => timeS(t.duration));
      tDelays = list.map((t) => timeS(t.delay));
    } else if (prop === "transition-property") {
      tProps = arr(d.value).map((t) => str(rec(t).property) || "all");
    } else if (prop === "transition-duration") tDurations = arr(d.value).map(timeS);
    else if (prop === "transition-delay") tDelays = arr(d.value).map(timeS);
  }
  let animated = 0;
  if (names === null) {
    assert.ok(durations.length === 0 && delays.length === 0 && counts.length === 0,
      `orphan animation longhand (no shorthand/name in same selector): ${sel}`);
  } else {
    names.forEach((name, k) => {
      if (name === "none") return;
      const duration = durations[k % Math.max(durations.length, 1)] ?? 0;
      const delay = delays[k % Math.max(delays.length, 1)] ?? 0;
      const count = counts[k % Math.max(counts.length, 1)] ?? 1;
      assert.ok(Number.isFinite(duration) && duration >= 0 && Number.isFinite(delay)
        && Number.isFinite(count) && count >= 0, `unparseable animation timing: ${sel}`);
      const span = Math.max(delay, 0) + duration * count;
      if (span > 0) animated += 1;
      assert.ok(span <= 4.8 + 1e-6, `${sel} animation ${name} spans ${span}s`);
    });
  }
  // transition-property defaults to all: an orphan duration/delay
  // longhand really applies, so it is bounded too.
  const props = tProps ?? (tDurations.length || tDelays.length ? ["all"] : []);
  props.forEach((property, k) => {
    if (property === "none") return;
    const duration = tDurations[k % Math.max(tDurations.length, 1)] ?? 0;
    const delay = tDelays[k % Math.max(tDelays.length, 1)] ?? 0;
    assert.ok(Number.isFinite(duration) && duration >= 0 && Number.isFinite(delay),
      `unparseable transition timing: ${sel}`);
    assert.ok(Math.max(delay, 0) + duration <= 4.8 + 1e-6,
      `${sel} transition ${property} spans ${Math.max(delay, 0) + duration}s`);
  });
  return animated;
}
/** Finite-motion guard over a stylesheet: rules merged per
 * selector in source order, then again with pseudo-classes/
 * elements stripped (`.x` and `.x:hover` co-match one element).
 * Returns the animated-span count so callers can prove the guard
 * actually saw animations. */
export const pairSelector = /pair[-_]|detective-(pose|holmes|watson)|SubjectDetective/;
export function assertFiniteCss(cssText: string, pairOnly = false): number {
  const all = parseCssRules(cssText);
  const rules = pairOnly
    ? all.filter((r) => r.selectors.some((sel) => pairSelector.test(sel)))
        .map((r) => ({ ...r, selectors: r.selectors.filter((sel) => pairSelector.test(sel)) }))
    : all;
  const merge = (key: (sel: string) => string): Map<string, Decl[]> => {
    const merged = new Map<string, Decl[]>();
    for (const rule of rules) {
      for (const sel of rule.selectors) {
        const k = key(sel);
        merged.set(k, [...(merged.get(k) ?? []), ...rule.raw]);
      }
    }
    return merged;
  };
  let animated = 0;
  for (const [sel, decls] of merge((s) => s)) animated += assertMergedFinite(sel, decls);
  for (const [sel, decls] of merge((s) => s.replace(/::?[\w-]+(\([^)]*\))?/g, ""))) {
    assertMergedFinite(sel, decls);
  }
  return animated;
}
export const specificity = (sel: string): number =>
  (sel.match(/\.[\w-]+/g)?.length ?? 0) + (sel.match(/\[[^\]]+\]/g)?.length ?? 0)
  + (sel.match(/:(?!:)[\w-]+/g)?.length ?? 0);

/** Cross-selector co-match (TD-04.6 item a / AC-5): per-selector
 * spans cannot see two selectors matching ONE element compounding
 * duration x iteration-count (2s on .pair-host + count 3 on
 * [class*=pair-host] = 6s). For each pair class, collect every
 * selector whose last compound could match an element carrying
 * that class (the class itself, :is/:where lists naming it,
 * [class*=..]/[class~=..]/[class^=..] substring forms, and
 * classless type/universal/pseudo-only compounds), then bound
 * max-duration x max-count across the co-matching set by the
 * 4.8s motion budget. Infinite count anywhere co-matching fails.
 * Scope, honestly: canonical single-class elements; multi-class
 * compounds beyond the shipped host set and real-DOM cascade
 * winners stay browser proof (Open). */
export function assertCoMatchFinite(cssText: string, budgetMs = 4800): number {
  const rules = parseCssRules(cssText);
  const merged = new Map<string, Decl[]>();
  for (const rule of rules) {
    for (const sel of rule.selectors) {
      merged.set(sel, [...(merged.get(sel) ?? []), ...rule.raw]);
    }
  }
  // Shorthand vs longhand compounding: two shorthands never
  // compound (one cascade winner, already span-bounded per
  // selector); a longhand from another selector overrides one
  // component of a shorthand, and longhand+longhand compound.
  const timing = (decls: Decl[]): {
    shortDur: number; shortCount: number; longDur: number; longCount: number;
  } => {
    let shortDur = 0; let shortCount = 1; let longDur = 0; let longCount = 0;
    const ordered = [...decls.filter((d) => !d.important), ...decls.filter((d) => d.important)];
    for (const d of ordered) {
      if (d.property === "animation") {
        for (const a of arr(d.value)) {
          const o = rec(a);
          shortDur = Math.max(shortDur, timeS(o.duration));
          const c = rec(o.iterationCount);
          shortCount = c.type === "infinite" ? Number.POSITIVE_INFINITY
            : Math.max(shortCount, Number(c.value) || 1);
        }
      } else if (d.property === "animation-duration") {
        for (const t of arr(d.value)) longDur = Math.max(longDur, timeS(t));
      } else if (d.property === "animation-iteration-count") {
        for (const c of arr(d.value)) {
          const o = rec(c);
          longCount = o.type === "infinite" ? Number.POSITIVE_INFINITY
            : Math.max(longCount, Number(o.value) || 1);
        }
      } else if (d.property === "unparsed" || d.property === "custom") {
        const name = str(rec(rec(d.value).propertyId).property) || str(rec(d.value).name);
        if (/^animation/.test(name)) {
          assert.fail(`unparsed/var() animation declaration fails closed (co-match): ${name}`);
        }
      }
    }
    return { shortDur, shortCount, longDur, longCount };
  };
  const lastCompound = (sel: string): string => {
    let cur = ""; let depth = 0; let quote = "";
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
  const pairClasses = new Set<string>();
  for (const sel of merged.keys()) {
    for (const m of sel.matchAll(/\.((?:pair|detective)-[\w-]+)/g)) pairClasses.add(m[1]);
  }
  const couldMatch = (sel: string, cls: string): boolean => {
    const last = lastCompound(sel);
    if (new RegExp(`\\.${cls}(?![\\w-])`).test(last)) return true;
    const attr = /\[class([*~^$|]?=)"([^"]*)"\]/g;
    for (const m of last.matchAll(attr)) {
      const [, op, val] = m;
      if (op === "*=" && cls.includes(val)) return true;
      if (op === "~=" && val === cls) return true;
      if (op === "^=" && cls.startsWith(val)) return true;
      if (op === "$=" && cls.endsWith(val)) return true;
      if (op === "|=" && (cls === val || cls.startsWith(`${val}-`))) return true;
      if (op === "=" && val.split(/\s+/).includes(cls)) return true;
    }
    // Classless compound (type/universal/pseudo-only/attr-only
    // without a class key) can match any pair element.
    return !/\.[\w-]/.test(last) && !/\[class[*~^$|]?=/.test(last);
  };
  let checked = 0;
  for (const cls of pairClasses) {
    let shortDur = 0; let shortCount = 1; let longDur = 0; let longCount = 0;
    let span = 0;
    for (const [sel, decls] of merged) {
      if (!couldMatch(sel, cls)) continue;
      const t = timing(decls);
      span = Math.max(span, t.shortDur * t.shortCount);
      shortDur = Math.max(shortDur, t.shortDur);
      shortCount = Math.max(shortCount, t.shortCount);
      longDur = Math.max(longDur, t.longDur);
      longCount = Math.max(longCount, t.longCount);
    }
    if (longCount > 0 && shortDur > 0) span = Math.max(span, shortDur * longCount);
    if (longCount > 0 && longDur > 0) span = Math.max(span, longDur * longCount);
    if (longDur > 0) span = Math.max(span, longDur * shortCount);
    if (span > 0) {
      checked += 1;
      assert.ok(span * 1000 <= budgetMs + 0.01,
        `.${cls} co-matching selectors compound to ${span}s > ${budgetMs}ms budget`);
    }
  }
  return checked;
}
