# Branch status — refactor/TD-06.4-router-owns-shell-main

## Branch

`refactor/TD-06.4-router-owns-shell-main`

## Base

`origin/main` at `b3324e747ec94799e8cc63b19057f4f6d1a2d63c`
(verified exact 2026-11-28; includes #636; it was origin/main HEAD
at setup). No merge from origin/main was needed during the build.

## PR

Draft PR, to be opened after commit 5, title:
`refactor(routes): router owns the single shell <main>; composer moves to src/routes (TD-06.4, TD-05.2)`.
Never merge, never mark ready; a separate clean-context Reviewer
checks the PR. Workers Builds does not run on PR heads; only main
deploys.

## Goal

TD-06.4 + TD-05.2: the router renders the shell once — exactly one
`<main>` — screens no longer wrap themselves; the composer moves from
`src/components/game-app.tsx` to `src/routes/-game-app.tsx` (the `-`
prefix keeps it out of the TanStack route tree); imports point down
only, plus a lint ban on re-exports in screens. Ship G1–G5 in one
draft PR. Owner rulings applied: Q3 delete the SubjectPicker /
SubjectCase `pageLocalMain` entries; Q4 the router renders the shell
once; Q5 down-only imports + re-export ban under TD-06.4. Every
commit, the branch and the PR title use TD-06.4; TD-05.2 appears on
commit 1 only.

Worktree: `~/workspace/td-064-work` (home disk, not the brief's /tmp
clone: the 441M checkout does not fit the 512M tmpfs — deviation,
recorded in the PR body).

## Done

G1 — `be45b18a` `refactor(subjects): picker and case render sections under the shell main (TD-06.4, TD-05.2)`.
SubjectPicker / SubjectCase `<main>` → `<section>` (classes, testids,
data attrs kept per site); the composer wraps SubjectsHost in a bare
`<main inert>`; shell-ban 3 → 1. Gates: unit 3563/0, entry 320,596 B,
size 2277/2277, narrow e2e 9/9 (identical set to base).

G2 — `f5940265` `refactor(routes): collapse the composer's eight <main> sites into one shell <main> (TD-06.4)`.
One return renders the single `<main>` via `shellMainPropsForScreen`
(`src/components/use-play-main-props.ts`); the boot early return stays
main-less; SessionLoadingFallback `<main>` → `<section>` (the
transient loading state loses its `<main>` in GeoDetective/ColdTrail;
steady states unchanged). DOM serialisation check: 10/10 states
identical G1-vs-G2 (`<main>` count, open tag, ancestor chain). Gates:
unit 4856/0, entry 320,801 B, size 2261/2261, narrow e2e 9/9.

G3 — `08fa6459` `feat(lint): ban re-exports in screens and cure the seven component sites (TD-06.4)`.
`layer/no-reexport` (ExportAll + ExportNamed-with-source, no
baseline) scoped to `src/components/**`, `src/routes/**`,
`src/subjects/shared/**`. TEN statements cured, not seven — the rule
caught multiline `export {…} from` blocks the per-line grep missed;
all importers retargeted (including test files). noUpwardImport rows
103 → 102 (one count-neutral key swap + one stale entry removed).
Planted-failure proof: `export type { CardFilmMedia } from
"@/lib/card-film-media"` in play.tsx → `lint:arch` exit 1 with exactly
one `layer/no-reexport` error → revert → exit 0. Gates: unit 4863/0,
entry 320,902 B, size 2259/2259, narrow e2e 9/9.

G4 — `1cb4cfe4` `refactor(routes): move the composer to src/routes (TD-06.4)`.
`git mv` + 35 relative specifiers rewritten to `@/` aliases
(`./X` → `@/components/X`, `../platform/…` → `@/platform/…`);
`src/routes/index.tsx` retargeted; `check-game-app-size.mjs` path
only; shell-registry `file:`/`footerFile` fields retargeted;
shell-ban entry renamed; 10 `layer-baseline.json` rows deleted (shell
imports down only, so the cross-area edges no longer exist); LIMITS
lowered to measured counts (noUpwardImport 104 → 92, shellBan 3 → 1);
docs map dated header note. `routeTree.gen.ts` diff EMPTY after move +
build. Planted-failure proof: `import { GameApp } from
"@/routes/-game-app"` in play.tsx → `lint:arch` exit 1, upward
feature → shell → revert → exit 0. Fix round: the first full unit run
was 32 failures — 27 test files reading the composer source at the
old path, the `__meridian_ready` seam allowlist entry, the sitemap
enumerator (now skips `-`-prefixed non-routes, matching TanStack's
`routeFileIgnorePrefix`), and `navVerdict` pins — all retargeted;
second run green. Gates: tsc/arch/nav 0, unit 4863/0, provenance PASS,
lint-cards GATE PASSED, entry 320,913 B, size 2259/2259, narrow e2e
9/9.

Defaults honoured, no main added: no SiteHeader/SiteFooter hoist into
the router; PageShell and the board, kanban, contact, privacy and
credits routes, GeoDetective, ColdTrail and the age/info pages have no
`<main>` today and none was added.

## Open questions

1. Re-export ban scope (owner question, carried in the PR body): 39
   re-export statements remain OUT of the G3 rule's scope (barrels and
   content indexes: age-profile, app-data, map, subjects items/scenes,
   multiplayer, preview-host-bridge, loop). Whole-tree ban, or keep
   the ban screens-only and shrink the baseline? The AST recount (49
   pre-cure, 10 cured, 39 remaining) supersedes the brief's 25/18 and
   the earlier 28/21 per-line-grep counts.
2. Nothing else is open on this branch. The ledger-unlock / new-TD-IDs
   ruling and the 500-PR deep cap belong to the TD-08.7 track, not
   this PR.

## Next step

Reviewer (separate clean-context chat) checks the draft PR head. The
owner merges per-PR, on his word only. TD-06.12 stays unstarted until
he gives the go; it is not part of this PR.

## Graph

Nodes added/changed for the integrator (branch never edits
`docs/knowledge/graph.json`):

- Node `refactor/TD-06.4-router-owns-shell-main` (branch): documents
  this status file; supersedes the `src/components/game-app.tsx`
  composer location.
- Node `src/routes/-game-app.tsx` (file): documents this status file;
  supersedes `src/components/game-app.tsx` as the composer location.
- Edge `src/routes/-game-app.tsx` depends-on `src/components/use-play-main-props.ts`
  (the single-`<main>` props derivation, G2).
- Edge `src/routes/-game-app.tsx` depends-on `eslint/layer-rule.mjs`
  (`layer/no-reexport`, G3).
- Decision node: owner rulings Q3/Q4/Q5, 2026-11-28 (owner's words in
  the task brief): router renders the shell once; SubjectPicker /
  SubjectCase entries deleted; down-only imports + re-export ban under
  TD-06.4.
