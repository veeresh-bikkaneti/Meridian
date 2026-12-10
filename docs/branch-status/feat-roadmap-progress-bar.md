# BRANCH STATUS — feat/roadmap-progress-bar

**Branch:** `feat/roadmap-progress-bar` · **Base:** `origin/main` `bf324237` (fetched and verified before branching)
**Task:** Build the owner-approved game-style roadmap progress bar for the
Why Learn dashboard. Spec: the mock record
(`~/workspace/game-progress-bar/report.md`, owner ruling 2026-12-09,
❤️-approved after the captures and motion clip).

## What ships

- `src/subjects/shared/ProgressDashboard.tsx` — each dashboard block's
  plain bar is replaced by a `RoadmapBar`: a chunky parchment road with
  a dotted trail and segment ticks, a glossy life-bar-green fill at the
  exact percent (shine sweep + energy pulse), a chequered finish flag
  at 100%, and an inline-SVG line-craft runner riding the fill's
  leading edge (ready pose at 0%, excited run mid-road, arms-up cheer
  at 100%). The block header keeps the "N of M solved" fact (same
  testid) and gains the bold "% of the roadmap covered" label. The
  ARIA progressbar contract is unchanged (valuenow = solved,
  valuemax = total, same label); runner and flag SVGs are aria-hidden.
- `src/subjects/shared/progress-dashboard.css` — NEW: the `.roadmap*`
  styles, imported by ProgressDashboard so they ship inside the lazy
  subjects chunk (verified in the build output: the rules land in the
  SubjectPicker CSS asset), never the entry bundle. Global
  `src/styles.css` is untouched. Under `prefers-reduced-motion` every
  animation is off: static fill at the true %, runner standing, no
  shine sweep, no speed lines or dust.

## Notes

- Bundle gate: entry JS gzip measured 322,819 B on the base and
  322,836 B on this branch (+17 B, build-level noise; the component
  and its CSS ride the lazy chunk). Cap is 323,865 B.
- The runner is the mock's placeholder line-craft art (kid explorer).
  Final character art — who the runner is — is a separate owner call,
  exactly like the pair art; the road, green fill, flag, and motion
  are the design that ships.
- Scope is dashboard rows only. Picker cards keep their text-only
  progress; whether they gain a mini roadmap bar is the owner's open
  follow-up question, deliberately untouched here.
- The bar is a self-contained block per row, so the Family Shelves
  dashboard grouping (per-track blocks under a family header) renders
  it unchanged.
- One production-ization delta from the staged mock: the mock set a
  `--pf` custom property that no CSS rule consumed; it is dropped
  (zero visual effect — the grow/ride animations key off the inline
  width and left, not the var).
