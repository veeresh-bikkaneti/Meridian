# chrome/pwa-wait-for-tap

- [x] Navigations cache-first from versioned shell cache (no pre-tap leak)
- [x] flags.json network-first kill switch preserved
- [x] Chunk 404 evicts pinned shell (chunk-recovery reload reaches current shell)
- [x] Negative tests + sabotage red/green (src/lib/sw-wait-for-tap.test.ts)
- [ ] Rock review + blackbox on exact head
- [ ] Owner merge word
- [x] Rock 2026-12-24 cure: known route documents precached at install (first visit after a new deploy still serves running version); offline unvisited route falls back to cached Home shell, offline.html only with no shell; route-list drift guard vs src/routes
