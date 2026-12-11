# PR #718 cure goals — owner [review] CHANGES REQUESTED @ 4d8a404a (2026-12-11)

- [x] 1. lint:arch: export loadColdtrail from src/game/coldtrail/index.ts; shelf imports @/game/coldtrail; branch merged onto current main (no force-push).
- [x] 2. Stale Home e2e: layout-overflow 6 nav links + MAP GAMES panel label; observability D1 "Play the globe" root cause found first-hand, fix right side, assertion not weakened.
- [x] 3. -game-app.tsx packed lines unpacked (one statement/property per line); file <=781 lines.
- [x] 4. One shared prefetchTerritoryData(+OnFocus) helper used by choose.tsx and map-games-shelf.tsx; frame-home.tsx else indentation fixed.
- [x] 5. Lazy-boundary unit test (bites on static-import mutation, plant-proven) + true landmark coordinates / Sphinx omission test.
- [x] 6. Popstate run-exit unit test (plant-proven) + unmapped/hash-less target nit confirmed/fixed.
