# fix/465-surface-dwell — status

Base: `b4553c652d3d5603a06b7879b2fdaa532e90f8f6` (main).

## Capsule

TASK / requested outcome: Close #465. The capture's stand-down is the ratified handler rule; the unfixed defect is the announcement-dwell text probe matching only "Couldn’t load the map."

Interpretations considered and selected reading: (1) Amend the stand-down so the handler reloads over the Refresh card — rejected, owner-reviewed UX and the 2026-10-25 manifest. (2) Treat the issue as already done because #532 added `attemptGuardedChunkReload` — incomplete: the side observation is still true for the text probe, and the self-reload was only source-pinned. Selected: one shared heading prefix, plus a behavior test of the captured error.

Tier and rationale: 1. One bug, one clear repro. Not a council: no new module, no schema, no locked copy change (the words on the card do not change).

Done condition / scenarios / evidence that will prove it:
- 465-U fails on the pre-fix probe for "Couldn’t load GeoDetective." (measured: reload 1, expected 0) and passes after.
- ASCII "Couldn't load places." does not dwell, before and after.
- A GeoDetective boundary given `TypeError: Failed to fetch dynamically imported module…` and a stale probe reloads once with no tap, surface companion `GeoDetective`.

Files and interfaces in scope: `src/lib/chunk-recovery.ts`, `src/lib/chunk-recovery.test.ts`, `src/components/map-error-boundary.tsx`, `src/components/map-error-boundary.test.ts`, `src/components/map-error-boundary.behavior.test.ts`, this status file.

Protected, out of scope: the stand-down when `staleOfferVisible()` is true; `STALE_OFFER_COPY`; AGENTS.md (eval discipline, §E — the enforcer is the unit test, not a new row).

## Done
- `MAP_ERROR_CARD_PREFIX` (`Couldn’t load `, U+2019) is the one heading prefix. The boundary title is `${MAP_ERROR_CARD_PREFIX}${surface}.` The text dwell probe matches that prefix. `MAP_ERROR_CARD_COPY` is still the default-surface sentence, composed from the prefix (11-U0 unchanged).
- Attribute probe (`data-map-error-card`) stays the primary signal. The text probe is the fallback for a document without `querySelector`.
- Behavior test drives `componentDidCatch` with the capture's error string. Reload count 1, no Refresh tap.

## Verification
- Pre-fix: `465-U` (surface headings) FAIL — GeoDetective reloaded at the decision (`1 !== 0`). ASCII cousin PASS.
- Post-fix: `src/lib/chunk-recovery.test.ts` 105/105. `map-error-boundary.test.ts` + `map-error-boundary.behavior.test.ts` 16/16.
- `npx tsc --noEmit`, `npm test`, `lint-cards`, `build:pages`, Playwright: NOT RUN here (narrow local run per §4). CI carries them.

## Correct rule table (this slice)

| Class | Evidence | Level | Why not higher | Enforcer |
| :--- | :--- | :--- | :--- | :--- |
| Dwell copy pinned to one surface while the boundary names several | #465 side observation; branch status `fix-chunk-skew-guarded-reload` left the same gap; 465-U failed on main before this change | Architecture: one prefix, both the heading and the probe read it | A second hardcoded list of surfaces would drift the same way. Types cannot see rendered text. | `465-U` in `src/lib/chunk-recovery.test.ts`; source pin forbids `Couldn’t load ${surface}.` handwritten in the boundary |
| Self-reload of a confirmed-stale chunk failure existed only as a source grep | `map-error-boundary.test.ts` grepped for the call; the capture's error string was never passed to `componentDidCatch` | Test the behavior. Architecture already has one reload function (`attemptGuardedChunkReload`) | A lint cannot see that the captured `TypeError` reaches it | behavior test "issue 465: a confirmed-stale chunk failure reloads without a Refresh tap" |

## Next step
- Owner review. CI runs the full suite.

## Open questions
- None. The handler still stands down when the Refresh card is already on screen. The boundary's own probe is what reloads a confirmed chunk skew (#532). This branch does not change that.

## Ruled out
- Reloading from `decide()` over an on-screen stale offer. That amends the manifest and the approved Refresh UX.
- Matching every "Couldn't load" string. Place-list, mystery, and places cards use an ASCII apostrophe on purpose and must not take the announcement dwell.

## Graph
- No nodes. Issue #465 is the tracker; no new spec.
