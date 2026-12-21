# feat/pair-painted-everywhere

Owner art ruling 2026-12-20: the flat pair still showed on the
GeoDetective case map page after #775 (which swapped only the
PairHost strip). This branch replaces the flat rig everywhere
player-facing with the approved transparent painted poses
(`pair-holmes.webp` / `pair-watson.webp`, Option 2).

- `DetectivePair.tsx`: `HolmesRig`/`WatsonRig` keep their API
  (pose/facing/speaking/halo/motion, `data-pose`, `data-pair-rig`,
  pose/motion/speaking classes, facing flip; halo prop kept for
  API compatibility, renders no backdrop) and render the
  painted `<img>` in the shipped layout box (104px tall, Watson
  figure 0.75x, feet at the box bottom; bench 128px, Watson host
  box 100px). Flat SVG shape code deleted.
- `detective.css`: limb/head/mouth part animation deleted;
  whole-figure bob per motion (walk/talk/jump/clap/high-five/
  handshake/cheer/idle), finite, reduced-motion and
  `.pair-host-still` still it. No halo/backdrop: the background
  is invisible (owner call 2026-12-20).
- `CELEBRATE_LAYOUT`: Watson offset y 0 (feet level; the flat
  palm-contact lift is gone with the raised palm). Spark anchor
  unchanged. `RIG_GEOMETRY`/`HANDSHAKE_LAYOUT`/`HIGH_FIVE_CONTACT`
  deleted with the rig (no consumers).
- Surfaces covered: DetectiveHost station/map/bench/celebrate,
  summary + loop celebrations, SubjectDetectiveHost. PairHost
  strip already painted (#775). Flag-off mounts nothing.
- Pins updated for the painted art (detective-rig observable
  img behaviour; pair-guards walk/speaking/reduced-motion/clap/
  finite-motion floor) — same strength, no assert weakened.
- Cure (detective CI red): e2e helpers/specs still selected the
  deleted flat rig `svg` for figure geometry/pose/speaking and
  the zero-overlap audit sampled 0 figure/text pairs. Selectors
  now target the painted figure (`.pair-figure` for artwork /
  audit, `.pair-drawing` for the layout box / `data-pose`,
  `.detective-speaking`); assertions unchanged.
- Cure (opera REQUEST CHANGES/blackbox FAIL on 1025c96e): board
  claim card TD-24.3 (firefox, In progress, PR #913 linked) +
  pr-number-map row + curation record 913 + board regen; home Map
  Games collage middle cell now shows the painted Holmes & Watson
  over the GeoDetective still with a visible label, matching the
  collage aria-label. Live in-game painted-pair proof owed after
  merge/deploy.
