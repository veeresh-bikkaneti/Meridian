# fix/nav-journal-about-scroll

[chrome] FW-09.17 JOURNAL/ABOUT section scroll cure (owner bug
2026-12-18: hash landed, pill lit, page at top from non-Home pages).

- [x] Reproduced measured: board/kanban/flags/credits/privacy/
      unknown + direct hash, 1280 + 390 — scrollY 0, #home pushed
      over the section hash, pill current off-section.
- [x] Cure: shell never pushes #home over a home-section hash;
      Home scrolls to the section on arrival/hashchange (instant,
      settle re-land, user scroll cancels); pill lights only while
      the section is in view.
- [x] Negative e2e: board/credits/flags clicks, direct hash load,
      pill truth, Back; sabotage red, restored green.
- [ ] Firefox/opera review on exact head; merge is owner word.
