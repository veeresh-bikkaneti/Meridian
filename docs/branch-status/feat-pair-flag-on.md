# feat/pair-flag-on

Owner-gated flag flip (Liz tap 2026-12-20 12:45 CST: "[firefox] Flip pair
ON in prod — prepare flag PR"). #741 merged 2026-12-20 11:53 CST
(head 23d26297, merge 5f9f85e1) shipping dark; this branch turns the pair on.

- `public/flags.json`: `detectivePair` false → true. Only flag changed.
- No `pair3d` flag exists in the catalog (`src/lib/flags.ts`); bench A flat
  art is what ships. `hostsStaging`/`watsonWalk` already true in flags.json,
  `detectiveFlank` stays false — untouched.
- Baked default `detectivePair: false` in `src/lib/flags.ts` unchanged:
  fail-closed fallback if flags.json is unreachable (same pattern as
  hostsStaging/watsonWalk).
- Rollback: flip `detectivePair` back to false in flags.json and redeploy.
- Draft PR, ready for review only; merge on Veeresh's explicit word.
