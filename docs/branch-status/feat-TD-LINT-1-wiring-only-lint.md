# TD-LINT-1 — "game-app is wiring only" lint

Branch: `feat/TD-LINT-1-wiring-only-lint` · Base: `e15ef50b` (origin/main)

## What changed

| Piece | From | To |
| :--- | :--- | :--- |
| "The page is wiring only" rule | docs-only row in AGENTS.md, guarded only by the 781-line size ceiling | CI-enforced by `wiring/only` in `npm run lint:arch` |

New `eslint/wiring-only-rule.mjs`: one local plugin rule applied to
exactly one file, `src/routes/-game-app.tsx`, wired into
`eslint.arch.config.mjs` (which CI job `build` already runs, so no
workflow change). Hard bans with no allowlist: loops, switch,
await/async, any function declaration other than `GameApp`, classes,
array-iteration calls, regex literals, `Math.*` / `JSON.*` / `Date`.
Shrink-only exact budgets for the residue still in the page, counted
by AST over the whole file: useEffect/useLayoutEffect 3,
useCallback/useMemo 1, if 7, try 2 — re-measured on this base and
equal to the counts the story was written against. Over budget, each
node past the budget is reported; under budget, the rule reports
once per category telling the next PR to lower the constant to the
real count. The constants are the measured counts of today's code,
not an allowance for new code. Every message names the fix: move it
into a hook under `src/routes/-game-app/use-*.ts` (or a pure
function in `src/game/*.ts`); do not raise `WIRING_BUDGET`.

`scripts/wiring-only-rule.test.mjs` is the firing proof: the real
exported config through ESLint's Linter on virtual files, fixtures
built from `WIRING_BUDGET` itself, plus the real page file expecting
zero messages. AGENTS.md's rule table row now points at
`npm run lint:arch` (CI `build`), docs-only no.

The page file itself is untouched (still 781 lines at the ceiling);
the three remaining effects are not extracted here.

## Numbers

| Measure | Base | Head |
| :--- | :--- | :--- |
| composer lines / ceiling | 781 / 781 | 781 / 781 |
| hard-ban hits in the page | 0 | 0 |
| budgets (effects / callbacks / ifs / trys) | 3 / 1 / 7 / 2 measured | constants set to the measured counts |
| allowlist / baseline entries added | — | 0 |

## Open

- Known limit: the rule counts constructs; growth inside an
  existing effect body is still held back only by the 781-line
  ceiling. It also does not catch arrow/function expressions
  assigned to a const (inline JSX handlers and hook callbacks are
  wiring), .slice()/.join()/Object.keys(), indirect access such
  as globalThis.Math or new RegExp(), or ternary/&& logic; those
  stay review's job.
- Nothing else. No ceiling, baseline or allowlist grew; no workflow
  file changed.

## Review round 1

Main merged in (d9508206; no file overlap with this PR's five
files) and budgets/bans re-measured on the new base: hard bans
still 0 hits, budgets still 3 / 1 / 7 / 2, page still 781/781.
Test proof completed: one firing row per hard ban plus a
try-over-budget case, so removing any single ban turns the suite
red; the slip-through shapes above are named in the rule's
known-limit note.

Workers Builds does not run on PR heads.
