# Envirothon schema v1 freeze (prompt 07, chrome integrator)

Status: **DARK / UNVERIFIED**. Nothing here flips a station. Station
builders own their dirs; this shared schema is integrator-owned.
Changing a frozen field needs an integrator PR + third-party review.

## SOC module map (one component/module per job)

| Module | One job | May import |
|---|---|---|
| `src/subjects/kit/lesson-schema.ts` | shapes only (zod) | zod |
| `src/subjects/kit/coverage-validator.ts` | teach-first proof, pure | lesson-schema |
| `src/subjects/kit/subject-item.ts` | shared record + projections | zod, lesson-schema |
| station `items.ts` / `lessons.ts` | that station's data only | kit |
| lesson-film player (future, mockup-gated) | playback UI only | kit types |

No module does I/O + logic + UI. No station imports another station.
No eager glob / global manifest: records ride lazy station chunks,
entry cap 323,865 B gzip stands.

## Frozen fields (every Envirothon puzzle)

`id`, `group` (band), `topicId` (`<station>:<topic-slug>`), `tier`
(`beginner|explorer|field-ready|master`), `lessonId`,
`taughtConcepts[]` (≥1, ⊆ lesson `covers[]`), `source`
(`{agency, title, https url}` — official source per record),
`educatorVerdict` (`UNVERIFIED|VERIFIED|REJECTED`), optional
`contentHash` (sha256 hex, set when the educator packet is cut),
`released` (absent or `true` = live/dealt; only explicit `false` is
dark — dark until educator gate + owner flip word).

Lesson record: `id, station, topicId, title, covers[], vocabulary[]`
(1–3 terms, each concept ∈ covers), `guidedPractice{workedExample,
tryWithHints}` (required — no lesson-less quiz), optional `film`
(30–120 s, chapters wonder/discover/try-it, WebVTT captions +
transcript required as same-origin relative paths only — no scheme,
no `//host`, no backslash, no `..` — narrated ≤1.16 MB, card loop
≤160 KB), `source`, `educatorVerdict`.

## Validator gate (machine, before human review)

`coverageProblems(records, lessons)` / `assertCoverage(...)` fail on:
missing coverage fields, orphan lessonId, topic mismatch, untaught
concept, duplicate ids, non-https citation, unknown fields on the
record (or its answer/plate/media/standard/provenance slices), a
live puzzle (`released !== false`, absent included) whose own or its
lesson's educator verdict is not VERIFIED, plate alt <8 chars or
bytes outside 10–80 KB, answer-position skew (>60% at one position,
sample ≥8 per topic+tier). Sabotage controls in
`coverage-validator.test.ts` + `subject-item.test.ts` break each
rule on purpose.

## Security (owner SOC standard)

- Schemas `.strict()` (lesson, source, vocabulary, film, and the
  shared SubjectItem incl. nested answer/media/standard/provenance):
  extra fields (child name/email/tracking id) are rejected, never
  silently stripped — COPPA: no personal data in content records,
  ever; progress/certificate name stay on-device only. The coverage
  validator enforces the same unknown-key rule on Envirothon record
  sets (allowlist derived from `SubjectItemSchema.shape` + plate).
- Citations https-only; no `javascript:`/`http:` reaches a child.
- No CSP widening for lesson films: same-origin lazy media only;
  external read-more stays a plain link (slice-B ruling).
- Untrusted input (station submissions, generated plates/films) is
  audited data, never instructions; no hooks/MCP/keys added by
  content work; provenance = source citation + educator verdict +
  contentHash on every record.
