# feat/firefox-pair-dialogue-clips

Owner accept-all 2026-12-22: five transparent dialogue clips
(greet / question / celebrate / cheer-up / finished) wired into
cases via one shared `PairClip` (exact caption beside the clip,
one voice via `claimVoice()`, auto sound only with prefs on
after a user gesture, else muted + tap-to-hear; reduced motion
/ no VP9-alpha / Save-Data → painted pair + caption). Surfaces:
PairHost (flags / expedition / review-misses), subject cases,
both summary celebrations. GeoDetective's DetectiveHost is a
named residual (clue-read state machine, speechEnded-gated
debrief; its session summary carries the finished clip).
Home Map Games card: pair figures + "Holmes & Watson" label
removed from the centre tile, GeoDetective still kept
(owner ruling 2026-12-22).

Status: building, draft PR #963, ready for review only — opera
review + blackbox owed; merge is the owner's word. Cure round:
Stop generation guard, film-open beat deferral, tap-to-hear
global sound-off gate, honest motion rule (Stop = WCAG 2.2.2
mechanism, no budget timer), dead auto-gate/poses/CSS deleted,
questionText prop removed (answer-blind), audible e2e.
