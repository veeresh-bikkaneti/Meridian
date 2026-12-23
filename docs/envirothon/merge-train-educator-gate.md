# Merge train + educator gate (prompt 07, chrome integrator)

Status: **dark, no flip, no merge without owner word / ship-when-ready
on a READY verdict.** Own PRs are "ready for review", never mergeable.

## Seat split (owner, 2026-12-22) + file fences

| Prompt | Seat | Owns (only) |
|---|---|---|
| 01 Soil | chrome | `src/subjects/soil-lab/` |
| 02 Water | firefox | `src/subjects/water-watershed/` |
| 03 Forest | opera | `src/subjects/forest-cruiser/` |
| 04 Wildlife | edge | `src/subjects/wildlife/` |
| 05 Range | range seat | `src/subjects/range/` (new) |
| 06 Current+Oral | duckduck | `src/subjects/current-issue/`, `field-plan/` |
| 07 Integration | chrome | shared: kit schema/validator, registry, board (`src/build-board/kanban.json`), flags, card-media, journal/circuit shell, docs/envirothon |

Board cards: story FW-11, one card per prompt, owner = seat,
title `[<seat>] Envirothon prompt NN …`. GitHub labels `C:Chrome`,
seat labels all exist (checked 2026-12-22); each seat labels its
own PR. Repo files name the range seat by role only (provenance:
never a tool name in added lines); its label carries identity.

## Merge train (sequential, one lane at a time on the machine)

1. Station PR draft (dark `released:false`, UNVERIFIED) + educator packet.
2. Machine gate: coverage validator + narrow tests + typecheck +
   `lint:arch` + provenance + entry-size ≤323,865 B gzip.
3. Third-party review (never the builder) + clean-context blackbox /
   visual 390/768/1280 on the exact head; council triage; cure loop.
4. Merge one station PR (owner word), sync the rest merge-in
   (never rebase, never stash, never `git add -A`), repeat.
5. Integrator shared-file PR last per wave; board cards updated as
   work completes; merged head branch deleted, tip SHA recorded.

## Educator gate → flip (one station only)

Packet 100% signed (ID/measurement ×2 reviewers) → educator cure PR →
owner picks ONE station (Soil 2027 overlap, or Wildlife lowest
scrutiny) → flip PR sets that station `released:true` only → live
verify + owner-config playthrough → soak metrics (completion, tier
unlocks, revisit rate; on-device aggregates only, COPPA) → next
station. Rollback = flag/`released:false` revert PR, no data loss
(progress is on-device). Any UNVERIFIED record in a flipped station
is a stop-the-line defect (validator enforces it).

## Security / SOC standing checks (every PR)

Separation of concerns, SOLID/OOD/clean, one component per job,
integrator owns shared files. Untrusted submissions audited as data;
no new hooks/MCP/keys; provenance on every record; COPPA (no child
PII, no uploads, certificate name on-device only); CSP never widened
(same-origin lazy media, external links stay links).
