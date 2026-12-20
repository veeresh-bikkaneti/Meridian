# feat/pair-drawings-and-endings

[firefox] FW-09.10 building, owner firefox; review owed chrome
(FW-09.12, chrome: review #741). Draft PR #741 only — ready for
review, never merge/mark ready without owner word. No self-approval.

Review cure (chrome REQUEST CHANGES 7819046781 + owner pushback
7819140536 + correction 7819193818):
- detectivePair dark kill-switch gates every PairHost mount and the
  expedition strip; flag-off zero behaviour change, sabotage-pinned.
- Cold Trail / maps-start pair wiring removed (v1 ruling, no owner
  waiver on record). Conflict recorded: Liz earlier said all
  detective cases; newest owner/review ruling wins.
- Home greeting beat mounted (lazy, gated).
- Bench: Holmes left / Watson right, cups at hands, no bench figure
  mid-case; win-dock celebrate order Holmes left.
- Strip tap-through (pointer-events none, buttons auto) — swallowed
  Next/reveal/Zoom taps cured; flag-off strip gone (e2e timeout root).
- Verdict leak masked done&&!revealDone.
- Read-aloud pref sometimes/never honoured, muted start, dedup,
  2-beat auto cap, Save-Data/slow-2g no auto-speech.
- One-voice cleanup stops only a held claim. Tap Holmes mute,
  Watson replay. Summary one pair.
- Dead payload removed: traced SVGs to docs reference + NOTICE,
  GLBs + pair3d renderer deleted.
- Art: NOT Pixar-close. Side-by-side fidelity evidence +
  FIDELITY-CEILING.md for owner keep/tweak/scrap/reassign call.
  Mockup approval gate before any art ready-for-review claim.

Tweak mockup (Liz tapped tweak): docs/pair-drawings/tweak-mockup.html
zero-build, real prod captures (Home/bench/flags/summary/unsolved),
4 variations A Painted 2.5D / B Shaded SVG / C Toy clay / D Movie film,
switcher + Play/Pause/Replay + celebrate/cheer + summary cards.
Independent reviewer NEEDS WORK: A look closest but whole-body motion,
B/C articulated but flatter; captions must not overclaim contact.
Nothing wired. BLOCKED awaiting Liz variation pick + chrome re-review.
Detective CI on 3784eef4: detective + detective-gate failed, other
checks green; 2-attempt BLOCKED stands, no silent third attempt.

Current state (2026-12-18, supersedes stale lines above):
- Home greeting beat NOT mounted (removed; clues-only, Cold Trail
  unwired). detectivePair dark (false) on this branch; main has
  detectivePair:true + pair3d:true, so merging as-is turns the live
  pair off — owner-accepted 2026-12-18 ([build] 7843562276: keep flat dark-shipped, live pair off OK).
- Edge P0/P1 cures landed; all 8 checks green on 95cb6262 before
  syncing main 60526dde in. Film caption gap 18.8-25.8s cured
  (descriptive music/motion cue; segment has no speech).
- Ticketed residuals (opera [review] 7844614431, owner decision owed):
  (a) Film outcome contradiction: celebrate "Brilliant work!" and
  cheer "Good try" are both truly in the film audio, so captions
  must not falsify either. Owner call: re-cut film to one outcome,
  or accept as a both-endings showcase.
  (b) Layer cycle: src/components/ui/pair-host.tsx imports game
  domain (pair-scripts, voice-channel, sfx, read-aloud-pref) while
  game screens import PairHost. Cure is a layer move (PairHost to
  the game screen layer or scripts/voice down), not a drive-by in
  this PR; ticketed here for a named follow-up slice.
- NOT merge-ready. Owner art call settled (above). Owed:
  edge/chrome re-review on exact head,
  clean-context blackbox E2E+visual on exact head, Veeresh merge word.
- Opera cure round (review 7849463213): synced main aaf7b95a (#751)
  in, kanban union, own FW-09.10 card In progress/firefox/#741 ref.
  Grown-strip cover PROVEN at 320 flag-on reveal: strip 199px normal
  / 257px text-spacing vs fixed 176px lift covered ResultCard bottom
  (Next itself clear); cured by measured strip height (ResizeObserver)
  driving map reserve + card/dismissed-pill lift, class lift as
  first-paint fallback.
- Ticketed, NOT this slice: expedition docOverflowX 106px at 320 is
  identical dark (flag off) and flag-on, question phase — pre-existing
  on main, not pair-caused. Widest element is the top-right HUD column
  (flex flex-col items-end, right edge 425px at 320 viewport). Needs
  its own HUD-at-320 slice; do not fix inside FW-09.10.
- Edge addendum 7850323543 P1 cures: challenge chip + aim dock lift
  by measured pairStripH (class fallback first paint); pair motion
  cycles finite <5s total (WCAG 2.2.2), figures remount on
  moment/speaking change to replay. Board FW-09.10 stays
  In progress/firefox/#741, never Done before merge.
- Opera cure round (review 7850713391/blackbox 7850713866): synced
  main 72af1b01 (#762) in (merge, never rebase); board union keeps
  #762 resumed-case card + own FW-09.10 In progress/firefox/#741;
  detective-staging berth keeps #762 live-geometry helper with
  Holmes-left fractions. P2 remount focus loss cured: replay key
  moved from figures wrapper onto the rigs inside the figure
  buttons, so mute/repeat buttons survive speaking/moment remount
  and keyboard focus is retained; guard red parent/green cure.
- Edge addendum 7851597434 cure round: (P1.1) every animation in
  detective.css finite <5s incl. delay — legacy breath/walk/clap
  bob+arms/speaking/spark/replay-cue bounded, bench watch/head
  4.6s x1, coffee cups 4.6s/3.2s+1.2s x1, glass-polish delay
  2.2s; clap arm animation:none specificity raised over legacy
  Watson rule; PairHost 4.8s continuous-motion window covers
  greeting->question chain + speaking remounts, mute/film-open
  still motion at once (pair-host-still), fresh window only on
  result beat/new speakKey/user tap. (P1.2) strip reflows to one
  column <=360px (caption/controls full width), overflow-hidden
  removed, caption class conflict + disabled styling cured;
  built-artifact probe 320 + WCAG 1.4.12 text-spacing: caption
  296px no clip, Watch button 296px, strip 277px, motion still
  after budget, zero running animations. (P1.3) finite-motion
  guard now parses CSS rules (multiline/longhand/specificity,
  red on parent/green on cure); dark guard asserts lazy()-only
  pair-host imports in every mount file. (P1.4) layer-cycle
  follow-up carded TD-04.5 Backlog/owner firefox/#741 ref;
  FW-09.10 stays In progress/firefox/#741, never Done.
  Proof holds still owed: CI exact head, chrome+opera re-review,
  third-party executed visual/audible. Dark detectivePair=false.
- Edge [review] 7852828676/[blackbox] 7852831349 P1.2 cure round:
  finite-motion + dark guards rebuilt on real parsers already in
  the dependency tree (lightningcss for CSS, TypeScript AST for
  imports; no new dependency). Cascade order (shorthand/longhand,
  !important), case/whitespace/function timing forms (var/env/
  clamp/max/calc fail closed or resolve), -webkit-, exponent
  times/counts, escaped identifiers, nested @media/style rules,
  braces-in-strings, pseudo co-match merge, animation-timeline/
  range and transition bounds all sabotage-pinned; dark scan
  catches template/concat/comment/query/variable/require
  specifiers and non-TS surfaces, ignores type-only imports.
  P2 over-bite cured (@keyframes infinite name, import type).
  Ticketed residuals, NOT claimed closed (owner decision owed):
  (a) cross-selector co-match duration x count across different
  selectors matching one DOM element — static guard proves
  per-selector spans only; closing it needs a DOM-aware check.
  (b) import specifiers built at runtime with no literal pair
  text in the file (char codes/decoding). (c) WAAPI/inline-style
  motion asserted absent in pair components only, not app-wide.
  Proof holds still owed: CI terminal green exact head incl.
  detective-gate, chrome+opera+edge re-review, third-party
  executed visual/audible, Veeresh merge word. Ready for review
  only, NOT merge-ready.
- Edge addendum 7853517285 cure round: (1) dark scan prefilter
  dropped — every non-test module AST-parsed, unresolvable
  dynamic/require specifiers fail closed except provably-non-pair
  fixed-dir + fixed non-module-extension (.json glob) shapes;
  const-only specifier env, reassignment evicts. (2) finite-motion
  pair selectors checked in ALL stylesheets (detective.css whole),
  Tailwind animate-*/arbitrary animation banned in pair components
  + mount files. (3) residuals (a)-(c) carded TD-04.6
  Backlog/owner firefox/#741 ref (arch-imports story, next free
  TD-04.6; (b) narrowed to indirect loaders). Proof P1s unchanged:
  CI detective+gate terminal, third-party visual/audible,
  chrome+opera+edge re-review, Veeresh merge word. Ready for
  review only, NOT merge-ready. Dark detectivePair=false.
- Edge review 7854128361 / blackbox 7854128821 cure round:
  (P1.2) film overlay + Watch stay mounted while filmOpen, so a
  moment flip to question cannot strand the inert background or
  drop focus (source-pinned; executed keyboard journey remains
  third-party proof). (P1.3) guard specifier env trusts only
  singly-bound consts; any shadow binding evicts, fail closed,
  sabotage shapes for let/var/param/destructure/for/catch/import/
  inner-const/function-name. P2 cheap: glob exception .json only,
  caption-gap guard at spec 0.4s; remaining P2 residuals named in
  TD-04.6 evidence (d)-(i), owner-accept or close before flag flip.
  Proof P1s unchanged: CI terminal incl. detective-gate,
  third-party visual/audible/keyboard/SR, chrome+opera verdicts,
  Veeresh merge word. Ready for review only, NOT merge-ready.
- Edge review 7854541329 / blackbox 7854541838 cure round:
  (P1.1) close-after-flip focus lands on the surviving host region
  (tabIndex -1) at the question moment instead of Watch, which
  unmounts on the close re-render and dropped focus to body;
  source-pinned, executed keyboard journey remains third-party
  proof. (P1.2) guard env is scope-aware (use inside the const's scope,
after its declaration; top-level-only over-bit legit in-scope
function consts),
  `with` distrusts the env, enum/namespace bindings counted,
  glob exception requires ./ or ../ prefix with no scheme colon;
  sabotage shapes per class. P2 cheap: auto-speak gated by
  filmOpen; remaining P2 residuals named in TD-04.6 evidence (j),
  owner-accept or close before flag flip. Proof P1s unchanged:
  CI terminal incl. detective-gate, third-party
  visual/audible/keyboard/SR, chrome+opera verdicts, Veeresh
  merge word. Ready for review only, NOT merge-ready.
- Edge review 7858414936 / blackbox 7858415425 cure round:
  (P1.2) named focus-landing pin hardened: TS AST binds
  ref/role/aria-label/tabIndex/pair-host class to one JSX element
  (no spread override), parsed CSS asserts the cascade-effective
  .pair-host:focus outline is visible from an unconditional rule
  and no conditional rule kills it; unparsed/var() outline fails
  closed. Mutation-checked: comment-string label, outline:none,
  and never-matching @media each turn the pin red. Proof P1s
  unchanged: CI terminal incl. detective-gate on the new head,
  third-party visual/audible/keyboard/SR, chrome+opera verdicts,
  Veeresh merge word. Ready for review only, NOT merge-ready.
  Dark detectivePair=false.
- Edge review 7858702006 / blackbox 7858702368 cure round:
  (P1.2) focus-landing pin re-scoped honestly to a SMOKE pin
  (claim wording in pair-guards.test.ts names exactly what it
  proves; cascade-effective visible NOT claimed). Cheap evasion
  classes cured fail-closed with 26 committed sabotage fixtures:
  transparent/alpha-0 outline, outline-color and color, huge
  outline-offset, visibility/opacity/display/content-visibility
  kills, all:*, nested @media and & kills, :focus-visible and
  related/broad-selector kills, kill rules in every other src
  stylesheet, dead (non-returned) bound element, hidden/
  aria-hidden/inert/inline-style/id attrs, custom-component tag,
  className template token-boundary and evil class tokens.
  Adjacent close-film includes() pins now run on comment-stripped
  printed source (P2). Residuals carded TD-04.6 evidence (k):
  generated CSS, keyframe/WAAPI outline animation, conditional
  false branches, mount wrappers, shadow DOM, forced-colors,
  var() colour, future PairMoment class; executed
  computed-outline/activeElement/SR proof owed third-party.
  Proof P1s unchanged: CI terminal incl. detective-gate on the
  new head, third-party visual/audible/keyboard/SR, chrome+opera
  verdicts, Veeresh merge word. Ready for review only, NOT
  merge-ready. Dark detectivePair=false. Board FW-09.10 stays
  In progress/firefox/#741, never Done before merge.
- Edge review 7859127509 / blackbox 7859130064 cure round:
  (P1.2) focus-landing smoke pin suspect() is case-insensitive
  for HTML element/attribute/pseudo names (DIV, DATA-TESTID,
  CLASS~=, ARIA-LABEL, ROLE kills now red; last-compound split
  respects quoted attr values). P2 cured cheaply fail-closed:
  clip-path/transform/filter/translate/scale/mask kills, zoom
  <0.5, zero width/height/max-*, opacity <=5%, external @import,
  className `||` left operand checked; assert wording narrowed
  to "enumerated kill rule". 20 new sabotage fixtures, each
  measured passing (i.e. evading) on the parent pin, all red
  after the cure. Remaining residuals stay TD-04.6 evidence
  (k): escaped-identifier selectors, position/offscreen kills,
  label-in-name, aria-haspopup, pair-guards split (i), plus the
  prior (k) list; owner-accept or close before flag flip.
  Proof P1s unchanged: CI terminal incl. detective-gate on the
  new head, third-party visual/audible/keyboard/SR, opera/edge/
  chrome verdicts exact head, Veeresh merge word. Ready for
  review only, NOT merge-ready. Dark detectivePair=false.
  Board FW-09.10 stays In progress/firefox/#741, never Done
  before merge.
- Edge review 7859365437 / blackbox 7859367890 cure round:
  (P1.1) build (22.x) kanban rollup failure cured: FW-09 stored
  rollup recomputed mechanically with storyRollup over every
  story (only FW-09 total 19->20 changed; FW-09.10 + FW-09.21
  union), publish-kanban + check-board-fresh pass, kanban-data
  tests green. No hand-edited total. (P1.2) @import gate now
  parser-based (lightningcss) fail-closed: only a relative
  import resolving to a sheet in the scan passes; no-space,
  comment-separated, data:, absolute, bare, protocol-relative
  and ../-escaping imports all red; sole named exception
  tailwindcss in styles.css (generated CSS, TD-04.6 (k)).
  Host class tokens bound to the shipped set, so pair-host-foo
  is red. P2 cured cheaply fail-closed: rotate, legacy clip,
  contain (size/paint/strict/content), mask-border, opacity
  <50%, zoom <1, outline width <1px; QA families
  ([class~="PAIR-HOST" i], :has/:not focus, attr operators,
  escaped class) pinned as fixtures (already red on parent).
  16 new fixtures measured evading the parent pin, all red
  after. Residuals stay TD-04.6 evidence (k): generated/
  Tailwind CSS, position/offscreen kills, label-in-name,
  aria-haspopup, pair-guards split (i), suspect blast radius
  on global div rules, opacity 50-99%/1px ring quality, prior
  (k) list; owner-accept or close before flag flip. Proof P1s
  unchanged: CI terminal incl. detective-gate exact head,
  third-party executed visual/audible/keyboard/SR, opera/edge/
  chrome verdicts exact head, Veeresh merge word. Ready for
  review only, NOT merge-ready. Dark detectivePair=false.
  Board FW-09.10 In progress/firefox/#741, FW-09.21 chrome
  kept, never Done before merge.

- Edge review 7859812400 / blackbox 7859814015 cure round:
  (P1.1) host-token fragment hole cured: "pair-host-" is no
  longer a bound token — allowed only as template head glued to
  displayMoment (consumed by the substitution); binding and
  suspect() share one host-class const, and .pair-host- rules
  are kill-scanned anyway. P2 cured cheaply fail-closed:
  outline/color alpha <50%, non-px outline width/offset (em/rem
  16px assumption + font-size shrink), width/height/max-* <=1px
  or <=1%, host-naming overflow hidden/clip/scroll/auto;
  escaped-@import fixture pinned (already red on parent); pin
  doc thresholds refreshed. 11 new fixtures measured evading
  the parent pin, all red after. Residuals stay TD-04.6
  evidence (k): Tailwind @utility/@apply generated CSS,
  label-in-name, aria-haspopup, pair-guards split (i),
  broad-selector overflow, prior (k) list; owner-accept or
  close before flag flip. Proof P1s unchanged: CI terminal
  incl. detective-gate exact head, third-party executed
  visual/audible/keyboard/SR, opera/edge/chrome verdicts exact
  head, Veeresh merge word. Ready for review only, NOT
  merge-ready. Dark detectivePair=false. Board FW-09.10 In
  progress/firefox/#741, FW-09.21 chrome kept, never Done
  before merge.

- Edge review 7860212971 / blackbox 7860213241 cure round:
  (P1.1) fragment boundary evasion cured: displayMoment
  substitution now requires whitespace/start before the
  pair-host- fragment and whitespace/end after it; glued
  prefix (pair-hostpair-host-${displayMoment}) and suffix
  (pair-host-${displayMoment}pair-host) fixtures measured
  evading parent aa584670, red after. (P1.2) unparsed-outline
  width bypass cured: var() outline exception now applies
  the px>=1 width floor to every length token; 0.01px and
  0.1em var() fixtures evaded parent, red after. Test/doc
  only, no shipped code, detectivePair=false unchanged.
  P2 before flag flip, named not cured this round (TD-04.6
  evidence (k)): tiny non-px/logical box (width:0.01em,
  inline-size/block-size/max-inline-size 1px, flex basis),
  overflow naming-set drift ([role="group"] overflow), alpha
  var() residual, label-in-name, aria-haspopup, pair-guards
  split, Tailwind @utility/@apply residual; owner-accept or
  close before flag flip. Proof P1s unchanged, never waived:
  CI terminal incl. detective + detective-gate exact head,
  third-party executed visual/audible/keyboard/SR proof,
  chrome + opera verdicts exact head, Veeresh merge word.
  Ready for review only, NOT merge-ready. Board FW-09.10 In
  progress/firefox/#741, never Done before merge.

- Edge review 7860461820 / blackbox 7860465419 cure round:
  (P1.1) composition-adjacency boundary evasion cured:
  classValueOk fragment-flattening replaced by whole-value
  enumeration (finite displayMoment, 64-combination cap
  fail-closed, unknown values fail closed); every enumerated
  class string tokenized on HTML ASCII whitespace only
  ([\t\n\f\r ]), so nested/conditional/paren/||/&&-wrapped
  template glued outside its substitution and NBSP/VT/U+2028
  pseudo-boundaries stay one glued unbound token. 10 new
  fixtures measured evading parent 18e635c6, red after;
  spaced nested/conditional composition still pins. Test/doc
  only, no shipped code, detectivePair=false unchanged.
  P1.2-P1.4 proof holds owed, never waived/self-certified: CI
  terminal incl. detective + detective-gate exact head,
  third-party executed visual/audible/keyboard/SR proof,
  chrome + opera verdicts exact head, Veeresh merge word.
  P2 before flag flip, named not cured (TD-04.6 (k)): tiny
  non-px/logical box, overflow naming-set drift, alpha var(),
  label-in-name, aria-haspopup, pair-guards split, Tailwind
  @utility/@apply, a11y toggle label/aria-pressed conflict,
  summary/video UA ring, redundant svg role; owner-accept or
  close before flag flip. Ready for review only, NOT
  merge-ready. Board FW-09.10 In progress/firefox/#741,
  TD-04.6 Backlog, never Done before merge.

- Edge review 7860717351 / blackbox 7860717598 cure round:
  (P1.1) && falsy-stringification evasion cured: classValues
  enumerated only "" + right for `a && b`, but a falsy left
  stringifies inside a template ("pair-hostfalse" glued, or a
  spaced "false" token with an unscanned .false kill). The &&
  branch now enumerates the closed falsy-string set
  (""/false/null/undefined/0/NaN, plus document.all's
  "[object HTMLAllCollection]") alongside right, skipping it
  only for a provably-truthy literal left, and cap-checks the
  && return (64 leaves + falsy set > 64 fails closed). 6 new
  fixtures measured evading parent 2cb4c136, red after
  (bool-var/unknown-call/!flag/null/0, glued + spaced, .false
  kill), plus document.all + cap fixtures; provably-truthy
  `true &&` still pins. P2 cheap: duplicated moment list
  deduped to one shared const. Test/doc only, no shipped
  code, detectivePair=false unchanged.
  P1.2-P1.4 proof holds owed, never waived/self-certified: CI
  terminal incl. detective + detective-gate exact head,
  third-party executed visual/audible/keyboard/SR proof,
  chrome + opera verdicts exact head, Veeresh merge word.
  P2 before flag flip, named not cured (TD-04.6 (k)):
  displayMoment trusted by name only (shadow/param), tiny
  non-px/logical box, overflow naming-set drift, alpha var(),
  label-in-name, aria-haspopup, pair-guards split, Tailwind
  @utility/@apply, a11y toggle label/aria-pressed conflict,
  summary/video UA ring, redundant svg role; owner-accept or
  close before flag flip. Ready for review only, NOT
  merge-ready. Board FW-09.10 In progress/firefox/#741,
  TD-04.6 Backlog, never Done before merge.
- 2026-12-19 sync cure (opera [review] 7868644298/[blackbox]
  7868644542, proof-only RC, no firefox code cure owed): merged
  main 51774ea1 ([chrome] #763) in, never rebase; conflicts only
  generated board-status files, regenerated via publish-status
  (all seats' claims preserved). FW-09.10 In progress/firefox/
  #741 ref, never Done; detectivePair=false unchanged. Owed:
  chrome verdict + third-party executed visual/audible/keyboard/
  SR proof exact head, opera re-review, Veeresh merge word.
  Ready for review only, NOT merge-ready.
- 2026-12-19 pin cure (edge [review] 7869428066 P1.3 +
  [blackbox] 7869430523): focus-landing pin fail-closed on the
  offscreen family — position other than static/relative, any
  nonzero left/right/top/bottom/inset(-inline/-block)* offset,
  negative/>64px/non-px margin(-inline/-block)* (shipped
  margin-top 16px/4px, margin auto pass), negative z-index,
  var()/unparsed forms; non-div element rules cannot match the
  host div. 21 new sabotage fixtures + positive controls;
  pair-guards 13/13, typecheck + eslint clean. P1.1 chrome+opera
  exact-head verdicts and P1.2 third-party executed visual/
  audible/keyboard/SR proof owed, not firefox code.
  detectivePair=false unchanged. Ready for review only, NOT
  merge-ready; FW-09.10 In progress/firefox/#741, never Done.
- 2026-12-19 pin cure (edge [review] 7869739172 +
  [blackbox] 7869739491): (P1.1) cure-introduced non-div
  exemption ran before the :is/:where/:has/:not suspect check,
  so body:has(.pair-host)/main:has(.pair-host)/
  article:has(.pair-host) ancestor kills evaded — pseudo check
  now before the element exemption (class/id exemption first,
  as pre-cure); shipped article[aria-label^="Clue"] margin
  control still passes. (P1.2) logical sizes inline-size/
  block-size/max-inline-size/max-block-size added to killProps
  with the same <=1px/<=1% value logic as width/height/max-*,
  auto/none pass, var() fails closed. 8 new sabotage fixtures
  measured evading parent a3cd8cb9, red after; pair-guards
  13/13. P2 residuals appended TD-04.6 (k): offset-path,
  grid/flex placement, keyframe end-states; padding/border/
  text-indent/font-size displacement explicitly out of scope
  in the pin header, capped not scanned; owner-accept or
  close before flag flip. P1.3 CI terminal incl. detective +
  detective-gate, P1.4 chrome+opera exact-head verdicts, P1.5
  third-party executed proof owed, not firefox code.
  detectivePair=false unchanged. Ready for review only, NOT
  merge-ready; FW-09.10 In progress/firefox/#741, never Done.
- 2026-12-19 pin cure (edge [review] 7870028597 +
  [blackbox] 7870031842): (P1.1) class/id exemption ran before
  the pseudo check, so body.foo:has(.pair-host)/.wrapper:has/
  #app:has/main#app:has/.foo:where(:has(.pair-host)) ancestor
  kills evaded — :has (only) now suspect before every
  exemption, selectorText recurses into pseudo arguments so
  nested :has is visible, pseudo arguments stripped before
  class/id/element checks (div:not(.foo) earns no exemption);
  :is/:where/:not stay after class/id (shipped
  .site-header-nav:not(.site-header-panel) display:none and
  classed :has non-kill controls pass). (P1.2) :has in a
  non-last compound (body:has(.pair-host) article/> main,
  main:has section) ignored — whole-selector :has check
  covers every compound. 8 new sabotage fixtures measured
  evading parent a07ced0a, red after; pair-guards 13/13.
  P1.3 CI terminal incl. detective + detective-gate, P1.4
  chrome+opera exact-head verdicts, P1.5 third-party executed
  proof owed, not firefox code. detectivePair=false
  unchanged. Ready for review only, NOT merge-ready; FW-09.10
  In progress/firefox/#741, never Done.
- 2026-12-19 pin cure (edge [review] 7870272726 +
  [blackbox] 7870275244): (P1.1) cure-introduced depth->=2
  pseudo-strip evasion — single-pass strip left a sibling
  class/id (div:is(:where(div), .foo),
  :is(:where(.pair-host), .foo),
  article:is(:where(.pair-host), .foo),
  div:is(.foo, :not(.bar))) to earn the exemption; strip now
  runs to fixed point. (P1.2) nesting/@scope split evaded —
  parser never composed parent selectors
  (body:has(.pair-host){ article{...} },
  @scope (body:has(.pair-host)){ article{...} }); parseCssRules
  now registers composed ancestor context by child location
  (parents visit first), propagates through conditional
  groups, composes & / :scope / descendant on push. Nested/
  @scope other-class controls pass. 6 new sabotage fixtures
  measured evading parent 5ba45f47, red after; pair-guards
  13/13. P1.3 CI terminal incl. detective + detective-gate,
  P1.4 chrome+opera exact-head verdicts, P1.5 third-party
  executed proof owed, not firefox code. detectivePair=false
  unchanged. Ready for review only, NOT merge-ready; FW-09.10
  In progress/firefox/#741, never Done.
- 2026-12-19 pin cure (edge [review] 7870560831 +
  [blackbox] 7870561189): (P1.1) fixed-point pseudo-strip was
  quote-blind — div:not([data-x=") .foo ("]),
  div:is(div,[aria-label=") .foo ("]),
  div:is(.foo,[aria-label="("],div) (+ id/where/single-quote
  variants, quoted class in attr value) hid a sibling class/id
  inside the strip span and earned the exemption; strip is now
  quote/nesting-aware and class/id extraction sees only
  outside brackets+quotes. Control
  .foo:is([aria-label="("]) passes. (P1.2) implicit @scope
  (empty scopeStart) composed to zero selectors, dropping the
  subtree (body:has(.pair-host){@scope{article{...}}},
  @scope to (main){div{...}}, .pair-host{@scope{div{...}}});
  empty own now inherits ancestor ctx (top-level root ctx),
  which also un-blinds the finite-motion guard sharing
  parseCssRules. Control .wrapper{@scope{.other{...}}} passes.
  11 new sabotage fixtures measured evading parent 884499b3
  (+2 finite-motion implicit-@scope fixtures), red after;
  pair-guards 13/13. P1.3 CI terminal incl. detective +
  detective-gate, P1.4 chrome+opera exact-head verdicts,
  P1.5 third-party executed proof owed, not firefox code.
  detectivePair=false unchanged. Ready for review only, NOT
  merge-ready; FW-09.10 In progress/firefox/#741, never Done.
- 2026-12-19 pin cure (edge [review] 7870894202 +
  [blackbox] 7870896606): (P1.1) selectorText re-emitted
  decoded attr values / class-id idents unescaped —
  div:not([data-x='a" ) .foo ( b']) (+ escaped/hex-quote,
  :is/:where, sibling class/id, @scope, nested, @media) and
  div:is(div,.foo\)bar) (+ :not/:where, sibling id,
  article:is(.pair-host,...), nested, @scope) desynced the
  quote-aware strip and earned the exemption; selectorText
  now escapes attr values and class/id/type/attr/pseudo
  idents, suspect() compound/strip scanners treat \x as
  inert. Controls .foo:is([aria-label="("]),
  .foo:is([aria-label='a" (']) and implicit-@scope
  other-class pass. (P2) alias pseudos article:-webkit-any/
  -moz-any/:matches(.pair-host) named in selectorText
  (kind any / custom-function name) and suspect;
  direct-declaration implicit @scope
  .pair-host{@scope{opacity:0}} and comment-embedded
  div/*x*/:not(.foo) pinned (already red). TD-04.6 (k)
  residuals stand. 20 new sabotage fixtures measured
  evading parent 67831e80, red after; pair-guards 13/13.
  P1.2 CI terminal incl. detective + detective-gate,
  P1.3 chrome+opera exact-head verdicts, P1.4 third-party
  executed proof owed, not firefox code. detectivePair=false
  unchanged. Ready for review only, NOT merge-ready;
  FW-09.10 In progress/firefox/#741, never Done.
- 2026-12-19 pin cure (edge [review] 7871440920 +
  [blackbox] 7871443803): (P1.1) :nth-child(of S) list lives
  in `of`, not `selectors` — article/body/.wrapper/#root
  :nth-child(1 of :has(.pair-host)) and :nth-last-child
  dropped the :has ancestor key; selectorText now recurses
  o.of. Control article:nth-child(1 of .foo) passes.
  (P1.2) interactivity:inert kill-checked (auto passes,
  var() fails closed). (P1.3) vendor logical margins
  -webkit-/-moz-margin-start/end/before/after kill-checked
  at the margin floor (small positive/0/auto pass).
  (P1.4) overflow+small-size combo on a suspect rule fails
  closed (<=16px/<=5%/<2 non-px, incl. logical
  overflow-block/inline and -webkit-(max-)logical-width/
  height aliases, var() size); overflow alone (shipped
  body:has(.home-v5) scroll-lock) and classed bench
  overflow+132px pass. (P2) container-type:size
  kill-checked (inline-size passes). TD-04.6 (k) residuals
  stand. 28 new sabotage fixtures measured evading parent
  fe0b90ab, red after; pair-guards 13/13. P1.5 CI terminal
  incl. detective + detective-gate, P1.6 chrome+opera
  exact-head verdicts, P1.7 third-party executed proof
  owed, not firefox code. detectivePair=false unchanged.
  Ready for review only, NOT merge-ready; FW-09.10 In
  progress/firefox/#741, never Done.
- 2026-12-19 pin cure (edge [review] 7871761183 +
  [blackbox] 7871761529): (P1.1) overflow+size combo was
  same-rule only — split cascade (either order, mixed
  selectors, nested, @media, cross-sheet) evaded; overflow
  and definite size now aggregate across all suspect
  rules/sheets. Named exact-selector exemption only for the
  shipped body:has(.home-v5)/body:has(.why-learn-screen)
  scroll-locks (pair never mounts there); host-keyed
  body:has(.pair-host) overflow + split size reds.
  (P1.2) custom-form property names/keyword values matched
  ASCII case-insensitively (INTERACTIVITY:INERT,
  -WEBKIT-MARGIN-START, OVERFLOW-BLOCK, -WEBKIT-LOGICAL-
  HEIGHT, ZOOM/CONTAIN/CONTENT-VISIBILITY/CLIP).
  (P1.3) vendor logical size non-token forms (calc/var/min)
  fail closed; auto/none/plain length pass alone.
  (P1.4) container shorthand size + -webkit-opacity <50%
  kill-checked (container:foo / inline-size, -webkit-
  opacity:1 pass). (P1.5) <=16px threshold dropped: any
  definite size + clipping overflow fails closed (17px/
  32px/2rem/5vh/width/max-height/block-size/vendor-logical/
  calc, aspect-ratio and definite grid-track derivations,
  flex-basis); overflow alone (scroll-lock), classed bench
  overflow+132px, overflow+height:auto pass. TD-04.6 (k)
  residuals stand. 37 new sabotage fixtures measured
  evading parent 471423e2, red after; pair-guards 13/13.
  P1.6 CI terminal incl. detective + detective-gate,
  P1.7 chrome+opera exact-head verdicts, P1.8 third-party
  executed proof owed, not firefox code. detectivePair=false
  unchanged. Ready for review only, NOT merge-ready;
  FW-09.10 In progress/firefox/#741, never Done.

Cure (owner-approved 2026-12-20, Escape + detective, one head):
- Film dialog Escape: native-controls shadow DOM swallows keydown
  (not composed), so Tabbing into controls stranded Escape
  (edge P1.1). Video tabIndex -1 (controls pointer/touch only),
  light-DOM Play/Pause film button for keyboard, trap cycle
  Close/Play/transcript. Executed parent-fail/cure-pass on built
  artifact; Cold Trail flag-on pair absent (Case #001, host 0).
- Detective red: no detective product/spec change in this PR
  since last green; staging fails under load (FPS auto-kill
  latch, berth 60 s) and passes clean (3/3 widths). No assertion
  weakened, no timeout raised, no threshold retuned. CI rerun
  on this head is the evidence; unresolved until CI says green.
- Pin-guard frozen (owner ruling); detectivePair=false unchanged.
  Ready for review only, NOT merge-ready; FW-09.10 In progress.

Cure13 (council/architect decision under owner fallback rule
2026-12-20, A-bounded; opera [review] 7885315213 + edge [review]
7885302063 on abb12005):
- Native video controls removed; light-DOM Play film / Seek /
  Film sound + Close + transcript, captions always-on. Accepted
  residual: no fullscreen/PiP/rate/captions-off.
- Escape closes from every pointer/keyboard entry (trap pulls
  outside focus in); initial focus Play; aria-pressed honest;
  filmPlaying reset on close/open, position kept; play()
  rejection + media error handled; film-local sound snapshot,
  explicit unmute works despite app/pair mute, one-voice claim
  held iff playing AND audible.
- Committed regression spec tests/e2e/detective-pair-film.spec.ts
  (project detective-pair-film): parent abb12005 content 5 failed,
  cure 5 passed on built artifact. Entry gzip 320,946 -> 320,947 B;
  dark pair-host chunk gzip 3.12 -> 3.75 kB.
- Detective CI green on abb12005 (all checks success); new head
  supersedes it, CI rerun is the evidence. Ear-check NOT-RUN
  (human). detectivePair=false unchanged; pin-guard untouched.
  Ready for review only, NOT merge-ready; FW-09.10 In
  progress/firefox/#741, never Done.

Cure14 (red required check build (22.x) on 941c479d, npm test
4296/4298; edge [review] 7886189014 Family A):
- Lazy-load law restored in product, guard untouched:
  preload="metadata" -> preload="none" (no video fetch on dialog
  open; seek/duration populate after Play tap). No owner ruling
  taken to load on Watch tap; pair-guards.test.ts not edited
  (pin-guard frozen, TD-04.6 residuals stand).
- Muted-on-play branch back to e.currentTarget.muted = true
  (same element/behaviour as v.muted) so the shipped string
  matches the frozen guard; no test weakened/skipped/deleted.
- Board FW-09.10 In progress/firefox/#741 unchanged, never Done.
  Ear-check NOT-RUN. Ready for review only, NOT merge-ready.

Cure15 (ear-check FAIL + edge [review] 7886343729 Families B/C):
- Ear-check FAIL: Liz 2026-12-20 "There was no audio" — human
  FAIL stands, retest owed after this cure. Probe executed:
  default Play audible (analyser RMS 0.309, muted=false vol=1);
  app-sound-off and pair-muted starts play silent (RMS 0) with
  only an icon signalling it. Council/architect C + label:
  pair-muted first Play unmutes film-locally (claim-gated, no
  global flip, explicit in-dialog mute never overridden); app
  sound off respected by Play; label now "Film sound: on/off".
- B1 Escape parametrized per focused control + backdrop-direct
  + Shift+Tab pull-to-last. B2 pause-then-jump seek delta, 404
  asserts mp4 requested, absolute initial transcript/sound/seek
  states, every click outcome asserted; media-error pauses the
  element. B3 detective-gate patterns add pair-host* +
  public/assets/detective/** with relevance unit cases.
- C4 residual acceptor: fullscreen/captions-off/PiP/rate loss
  accepted under Liz 2026-12-20 council/architect fallback rule
  ("convince a council and suggest a best path forward or go
  with architects decision"), cure13 council 5/5, architect
  bounded decision; Liz may override.
- Spec parent-red 7 failed/1 passed, cure-green 8/8. Pin-guard
  untouched, detectivePair=false. Ready for review only.
- Detective red on 196f81e7 (gate follows detective; other 9
  checks green; CI logs/artifact redirect-blocked, failing spec
  unidentified from CI). Council 4-1 A, architect binding A
  (Liz 2026-12-20 fallback). Local exact-head diagnosis: FPS
  auto-kill latch class — staging C12 remote-first-entry failed
  (companion killed; Holmes docked in screenshot), isolated
  re-run failed the instantaneous companionMode sample; berth
  mouse once companion=killed. No cure13-15 regression
  implicated (staging/berth/companion untouched since green
  abb12005). Cure: C12 precondition polls expectCompanionFull
  like sibling berth tests (designed re-qualify path); assert
  unchanged, never-requalifies still fails by name. Parent-red
  isolated, cure-green 1 passed; remaining detective projects
  25 passed/1 skipped; gates typecheck/lint:arch/lint:nav/
  entry-size/provenance exit 0. Pin-guard untouched,
  detectivePair=false, ear-check FAIL retest still owed.
  Ready for review only; if detective red again, BLOCKED.

Detective red round 2 + static-noise cure (2026-12-20):
- CI red again on 8f0c28d1 ([build] BLOCKED 7889043007).
  Council/architect fallback (Liz 2026-12-20): player A;
  UI/QA/performance C->B conditional; adversarial C; architect
  binding C (identify first). CI annotations named no spec;
  artifact redirect-blocked (not bypassed). Identification via
  local full detective suite on built artifact (hermetic recipe,
  workers=1): 84 passed, 3 failed, 6 skipped — staging berth
  walk tablet 768 (no berth 60s, companion full), desktop 1280
  (companion killed, no re-qualify in 30s poll), berth recovery
  (re-qualified, then no berth 120s). Failure screenshots: map
  scrolled wholly above viewport — berth point/dock captured
  before long waits landed on clue cards; map pointermove never
  fired. Isolated parent re-runs passed (load/scroll-drift class).
- Cure (harness B, no product/seam/threshold/assert/timeout
  change): berth helpers re-show map + recapture dock/point from
  live geometry per bounded attempt inside the SAME total
  timeouts and arrival rules; staging berth rides designed
  re-qualification in-loop; companion one-shot samples
  (openCompanionContext, berthAtDockNearPoint) poll like siblings.
  Cure-green: staging+berth 14 passed; companion+pair-film
  13 passed/1 skipped; gates typecheck/lint:arch/lint:nav/
  entry-size/provenance exit 0. Full-suite x2 not run (1h/run);
  CI rerun is the evidence. Pin-guard untouched,
  detectivePair=false.
- Ear-check: audio PASS (Liz 2026-12-20 09:09 "audio yes",
  supersedes 06:03 FAIL); quality FAIL "a lot of static noise".
  Film audio denoised (afftdn nr=15 nf=-32 at native 96kHz,
  HP70/LP15k) + loudnorm two-pass; video stream copied
  (streamhash identical), duration 33.061s identical.
  Before -15.87 LUFS / +0.12 dBTP / pause RMS -58.0dB;
  after -16.17 LUFS / -1.69 dBTP / pause RMS -69.6dB.
  No film byte/hash pin exists in frozen guard; guard untouched.
  Liz retest owed on cleaned file. Ready for review only.
