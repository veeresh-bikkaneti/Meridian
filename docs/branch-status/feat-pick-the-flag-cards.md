# feat/pick-the-flag-cards — branch status

Task: issue #680 Phase-2 "pick the flag" card surface (owner design
#344 Q2/Q7/Q8), scheduled by the owner 2026-12-12. Draft PR only;
merge is the owner's per-PR word.

## Scope

- `/flags` route, lazy screen: prompt names a land, four flag cards
  answer it (target + three same-kind distractors).
- Keys-only consumer of the verified registry; flagless lands never
  deal; no new flags, caps and budget untouched.
- Own tiny store (`meridian.pick-flag.v1`); out of session score
  and challenges (Q8). Entry from the in-mode pack shelf; no Home
  surface (2026-11-05 ruling stands).
- Storybook story as the mockup of record.

## Done

- Domain dealing + validation (`src/game/flags/pick-flag.ts`) with
  unit tests pinned to the pack sidecar's verified flagKeys.
- Screen, route, shelf link, storage key, story, docs (§8).
- Draft PR #725 opened; independent review REQUIRED FIXES on head
  `4eecd530`, all addressed in the fix commit: `/flags` added to
  `public/sitemap.xml`; focus effect moved above the early returns;
  stored-state parse rejects a finished count beyond the set size
  and mixed-kind stored options (plant red→green); `aria-pressed`
  removed from the non-toggle cards; PR body gate record corrected.
- Gates (fix seat, first-hand): `npm test` both suites exit 0
  (1386 pass / 0 fail / 9 skipped of 1395; 4002 pass / 0 fail);
  typecheck, lint:arch, lint:nav clean; entry 318,334/323,865 B;
  build + build:pages green; narrow e2e pick-flag + capitals-flags
  mobile + pack-shelf mobile 4 passed on the built artifact.
  Pack-shelf desktop failures are pre-existing stale specs on main,
  not this diff. The pick-flag spec is not in the CI e2e allowlist;
  adding it is the owner's call.

## Pending

- CI green on the fix head, re-review, owner merge word.

## Open questions

- None blocking. Entry-point placement (pack shelf link) is the
  narrow reversible reading of the doorless-on-Home ruling; the
  owner can move it without touching the surface.

## Ruled out

- Adding flags or raising caps/budget (budget call is the owner's).
- A Home or Map Games shelf card (doorless ruling, 2026-11-05).
- Score, streaks, challenges on this surface (Q8).

## Graph

- Nodes: issue #680 Phase-2 surface (`/flags`).
- Edges: implements #344 Q2; constrained by Q7/Q8; entered from
  the pack shelf (story-packs §7/§8).
