/**
 * scoring-version.ts — the scoring version stamp, on its own leaf.
 *
 * Why a leaf: the shell's boot restore compares a stored session's
 * scoring version against this constant (a mismatch retires the
 * session instead of recomputing its scores). That check lives in the
 * entry graph, while `scoring.ts` reads the lazy territory data
 * (territory.ts, F2b) — importing the constant from scoring.ts dragged
 * the whole territory chunk into the first-load set (TD-06.17b, issue
 * #621). scoring.ts imports the constant from here and re-exports it,
 * so every existing scoring importer keeps working.
 */

/** Scoring v3 (see scoring.ts for the engine). Stored results carry
 * this stamp; a session stamped with any other version is retired at
 * boot, never recomputed. */
export const SCORING_VERSION = 3 as const;
