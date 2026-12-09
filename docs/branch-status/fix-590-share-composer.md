# Issue #590 — share-link composer + builder-enumeration guard

- **Branch:** `fix/590-share-composer`
- **Base:** `main` @ `641533faaf80dc2fd495ef1bc6dd32582cd385c2`
- **Goal:** Close the remaining #590 hole: exactly-once was pinned per
  builder, never enumerated, and every text builder embedded its own
  link — so a future builder could reintroduce the duplicated link
  inside a text where `nativeShareData`'s substring guard cannot see
  it. One composer now owns link attachment, and an enumeration test
  holds every builder to the contract.

## Owner ruling applied (2026-12-09)

The link goes last on **every** share text. Session texts used to carry
the site URL on line 2 (inside `shareText`), with the difficulty/region
breakdown appended after it; the link now rides alone on the last line,
after the breakdown. This is an approved copy-layout change for session
texts; the challenge texts are unchanged byte-for-byte (their link was
already last).

## Done

- `withShareLink(text, url)` added in `src/game/share-action.ts` — the
  one composer; it shares `nativeShareData`'s exact predicate, so the
  two can never disagree and composing twice is a no-op.
- `shareScore` composes once: the sheet path passes the composed text
  through `nativeShareData` (payload is exactly `{title, text}`), and
  the clipboard fallback writes the composed text (it used to write the
  raw input text).
- Builders are link-free: `buildFreshChallengeShareText`
  (`src/game/challenge.ts`) and `exactRouteTargetShareText`
  (`src/game/challenge-verdict.ts`) drop their `url` input and trailing
  link line; `shareText` and `shareLoopText` (`src/game/share.ts`) drop
  their embedded line-2 origin.
- Every call site composes at construction, so surfaces that display a
  share text (the run-summary and challenge failure-fallback `<pre>`
  blocks, the result-card preview, the GeoDetective fallback) show the
  exact bytes the sheet and clipboard carry: `run-summary.tsx`,
  `result-card.tsx`, `challenge-menu.tsx`, `play-loaded.tsx`,
  `challenge-complete.tsx`, `src/game/loop/LoopScreen.tsx`.
- New enumeration guard `src/game/share-texts.test.ts`: imports all 5
  exported share-text builders (pinned count + name list), asserts each
  raw output is link-free, each composed output carries the URL exactly
  once on the last line, and each payload deep-equals `{title, text}`;
  a `shareScore` payload test plus a plant case (a stub builder that
  embeds the link twice — the #590 report's shape) that the contract
  must reject.
- Test pins updated deliberately: challenge composed texts stay
  byte-exact (`challenge.test.ts`, `challenge-verdict.test.ts`,
  `share-action.test.ts` #590 block — expected strings unchanged);
  session pins moved to the link-last layout (`share-action.test.ts`,
  `share.test.ts`, `rules.test.ts`, and the e2e mirrors in
  `tests/e2e/endgame-share.spec.ts` and `tests/e2e/session-score.spec.ts`).

## Out of scope (owner decisions pending)

- AC2 short link (no worker route, no KV, no slug).
- AC3 fresh-route score hook (builders gained no score input).

## CI follow-up

- First CI run on `f4002e30`: build (22.x), syntax, changes,
  e2e-friend-challenge green; e2e failed on one stale spot assertion in
  `endgame-share.spec.ts` (it expected the URL mid-text, `\n<url>\n`;
  the app output already matched the new mirror byte-for-byte).
  Fixed to assert the link last and exactly once.

## Open

- Reviewer pass, then the owner's merge word. Draft only; the builder
  never merges or marks ready.
