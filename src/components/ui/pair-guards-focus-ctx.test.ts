import type { Decl, CssRule } from "./pair-guards-css.test.ts";

/** Aggregate contribution of bounded exemptions (see contribOf). */
export type Contrib = { trans: number; rot: number; scaleX: number; scaleY: number; bright: number; opacity: number; zoom: number; pad: number; border: number; margin: number; origin: number };

/** Shared closure state for the focus-landing pin factories.
 * The orchestrator supplies getters, so a factory destructuring
 * per call observes exactly the bindings the original single
 * closure would (including late-bound ones). */
export interface FocusCtx {
  moments: string[];
  hostClasses: Set<string>;
  sheets: string[];
  killProps: Set<string>;
  alphaZero: (v: unknown) => boolean;
  widthTooThin: (w: unknown) => boolean;
  killReason: (d: Decl) => string | null;
  declName: (d: Decl) => string;
  lastCompound: (sel: string) => string;
  smallPx: (x: unknown) => boolean;
  smallAngle: (x: unknown) => boolean;
  boundedScale: (x: unknown) => boolean;
  boundedKill: (d: Decl, namedState: boolean, named?: boolean) => string | null;
  pxOf: (x: unknown) => number;
  degOf: (x: unknown) => number;
  contribOf: (decls: Decl[]) => Contrib;
  aggKill: (c: Contrib, where: string) => string | null;
  subjectKillProps: Set<string>;
  subjectKill: (d: Decl) => string | null;
  keyframes: Map<string, { all: Decl[]; end: Decl[]; start: Decl[] }>;
  customProps: Map<string, Decl[]>;
  varNames: (d: Decl) => string[];
  varDimPx: (name: string, seen?: Set<string>) => number;
  declDimPx: (d: Decl) => number;
  varGraphJson: (name: string, seen?: Set<string>) => string;
  varGraphNums: (name: string) => number[];
  alphaLtHalf: (j: string) => boolean;
  alphaNearZero: (j: string) => boolean;
  maxDimPx: (x: unknown) => number;
  find: (i: number) => number;
}
