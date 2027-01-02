# Lesson-film player — spec + mockup (MOCKUP BEFORE CODE)

Status: **mockup for owner approval — no player code ships in this PR.**
Captures: `mockup/lesson-film-player-{320x568,390x844,768x1024,1280x800,1920x1080}.png`
from `mockup/lesson-film-player.html` (static, no network, no autoplay).

## Flow (teach-first, council verdict 2026-12-22)

Topic card → **What this lesson covers** checklist → film (75–90 s,
cap 120 s) → guided practice → Beginner puzzles. Skip allowed;
first skip shows a 10 s recap card. Revisit lesson mid-quiz in one
tap without losing progress. Watch-time never gates; mastery does.

## Player contract (one component, one job: playback)

- Chapters Wonder / Discover / Try It: icon scrub + chapter replay.
- 2 interactive auto-pauses (predict, identify): unscored, tap to
  resume, never auto-advance, never timed.
- WebVTT captions ON by default, toggleable, speaker-labelled,
  ≤5–7 words/line, key term highlighted; transcript beside player.
  (Supersedes burned-in-only captions.)
- Speed 0.75/1/1.25×, replay unlimited, controls ≥44 px, full
  keyboard operation, visible focus, no autoplay sound.
- Reduced motion: static storyboard + transcript, same checklist.
- No flashing >3/s; no info by colour/motion/sound alone; every
  visual fact spoken (integrated audio description).
- Media: same-origin lazy files only (no CSP widening), card loop
  4 s ≤160 KB, narrated ≤3 MB (owner-raised 2026-12-27, lazy tap-to-load), entry-neutral. True motion only —
  no slideshow/pan-zoom. Cast: same child + station expert, no
  human likeness, no Muse avatar on cards.
- State: lesson/practice/quiz progress per topic+tier, on-device
  only (COPPA — nothing leaves the device, no account, no upload).

## Open owner calls (mockup approval covers these)

1. Checklist above film (mockup) vs overlay on poster.
2. Chapter icons: 🔍 Wonder / 🧪 Discover / ✋ Try It (mockup) vs words only.
3. Transcript collapsed (mockup) vs always visible on desktop.
