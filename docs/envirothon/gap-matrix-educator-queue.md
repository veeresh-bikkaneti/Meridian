# Envirothon gap matrix + educator queue index (prompt 07, Slice A)

Status: **dark, UNVERIFIED, no flip.** Integrator-owned index; station
dirs stay read-only here. Measured at main
`311d942b532590f3cba32a1ffb01884be144f19a` (2026-12-24, Water 70
merged dark in #970; Forest Cruiser #971 merged after it —
Forest still 14 records, still `released: false`; plate rebuild
#960 merged after that — 26 plates repainted, counts unchanged,
still dark/UNVERIFIED). Counts below
are [measured] from the audit at that base unless marked [inferred]. Refresh this index (new SHA
stamp) whenever a station PR merges; never edit counts from memory.

## Gap matrix

| Station | Seat | Records | Lessons | Educator packet | Films | Plates | Top blocker |
|---|---|---|---|---|---|---|---|
| Soil | chrome | 70 | 7 sidecar, not schema-v1 shape | present, UNVERIFIED | pilot keyframe+VTT, no motion; external video unverified | 14 wired, ~40 owed | educator sign-off, schema migration, 7 films |
| Water | firefox | 70 merged dark (#970) | 7, UI wiring integrator-owed | present/cut for 56 of 70, UNVERIFIED, sign-off owed | 6 scripts, script-only; external video unverified | 40 | educator sign-off, films |
| Forest | opera | 14 | none | none | external video unverified | present | 14→70, measurement ×2 sign |
| Wildlife | edge | 14 | none | none | external video unverified | present | 14→70, ID ×2 sign |
| Field Maps | — | 14 | none | none | none | present | relabel Field Skills; no schema-v1 identity |
| Current Issue | duckduck | 10 | none | none | — | present | packet + yearly re-verify |
| Field Plan | duckduck | 8 | none | none | — | present | thinnest set; oral-substitute label |
| Range | range seat | 0, no dir | 0 | none | none | none | whole station owed |

Depth is uneven (70/70/14/14/14/10/8/0). Lesson films owed: 42
(7 topics × 6 stations), zero motion clips landed [measured];
stations leaning on unverified external video do not pass the
integration video gate (true motion, exact captions, lazy sizes,
reduced-motion, cast rules) until audited per film.

## Educator queue index

Queue rule (educator-packet-template.md): a station flips only when
its queue is zero — 100% of records signed, ID/measurement items
signed by 2 reviewers (station expert + HS teacher). Every record
below is UNVERIFIED today, so the 100% queue equals the record
count; the ×2 subset is tagged per item inside each station packet
when cut — not estimated here [inferred: ID/measurement share is
station-specific].

| Station | 100% queue | ×2 queue | Packet state | Flip gate |
|---|---|---|---|---|
| Soil | 70 | tagged in packet | cut, UNVERIFIED | queue zero + plates/films + schema migration |
| Water | 70 | tagged in packet | cut, UNVERIFIED | queue zero + films |
| Forest | 14 now, 70 target | measurement items | none | 14→70 first |
| Wildlife | 14 now, 70 target | ID items | none | 14→70 first |
| Field Maps | 14 | tagged in packet | none | Field Skills relabel + schema identity |
| Current Issue | 10 | tagged in packet | none | packet + yearly re-verify date |
| Field Plan | 8 | tagged in packet | none | packet; oral-substitute label |
| Range | 0 now, 70 target | ID/measurement items | none | station build first |

## Flip gate checklist (one station, owner word)

- [ ] Educator queue zero: 100% signed, ID/measurement ×2, packet
      hash matches shipped records.
- [ ] Coverage validator + sabotage green on exact head; no
      UNVERIFIED record or lesson in the flipped station.
- [ ] Lesson films for its 7 topics pass video gate, or owner
      explicitly waives film-before-flip for that station.
- [ ] Plates answer-blind, painted, alt text present.
- [ ] Entry ≤323,865 B gzip measured; lazy chunks only.
- [ ] Third-party review + blackbox/visual 390/768/1280 exact head.
- [ ] Owner picks ONE station and gives the flip word; flip PR sets
      only that station `released:true`; rollback = revert PR.
- [ ] Live verify + owner-config playthrough + soak metrics
      (on-device aggregates only, COPPA).

## Known integration risks (audit, 2026-12-24)

1. Soil coverage sidecar fails kit schema v1 as-is (`field` vs
   `field-ready`, bare topicIds, no per-record fields) — migration
   or adapter owed before Soil templates other stations. [learn]
   tier naming diverged from the freeze; encoding owed via the
   Slice B migration, not prose.
2. Field Maps / Field Plan have no schema-v1 station identity —
   amend schema or scope out formally.
3. Flip safety rests on one boolean; station validators do not all
   call the kit coverage validator; kit registry header wording
   must match the educator-before-flip gate.
4. Field Journal stamps/spaced revisit must not parallel passport
   badges or the review-deck schedule — one progression source.
5. [learn] Validator-first caught answer-leaks in Soil/Water —
   encoded in validators; keep negative + sabotage controls.

## Slice plan (Advisor architecture gate dispositions)

- Slice A (this doc): gap matrix + educator queue index + board
  claim. Docs only, dark.
- Slice B (deferred): one pure progression module in
  `src/game/envirothon/` — needs fence amendment (`src/game/**` +
  storage key/reset) and same-PR soil progress migration, else two
  sources of truth for tier unlock.
- Circuit: deferred until mockup settles flow (mockup-before-code).
- Flip: after educator queue zero for one station + owner word.
