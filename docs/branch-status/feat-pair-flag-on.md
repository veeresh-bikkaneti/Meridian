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
- Owner art reversal (Liz 2026-12-20 13:03 CST strip art rejected vs
  approved pair; 13:05 CST tapped Option 2 transparent painted poses):
  PairHost strip now renders transparent whole-figure painted poses
  (`public/assets/detective/pair-holmes.webp` 35KB,
  `pair-watson.webp` 29KB, composited static from paintedA parts;
  slice animation stays stopped) at Holmes 104px / Watson 78px
  (0.75x), whole-figure bob on correct/finished/wrong/unsolved,
  reduced-motion + still class stop it. Flat SVG rig remains in
  detective-host/celebration surfaces, untouched. Dark gating
  unchanged: flag-off mounts nothing and fetches no pair assets.
