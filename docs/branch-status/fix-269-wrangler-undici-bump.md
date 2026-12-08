# Issue #269 — bump Cloudflare tooling so no bundled undici below 7.30.1 remains

- **Branch:** `fix/269-wrangler-undici-bump`
- **Base:** `main` @ `c5a1b2d7` (#678); `origin/main` merged in after it moved one commit (#681, security.txt renewal — no overlap).
- **Goal:** wrangler and @cloudflare/vite-plugin move to releases whose bundled/resolved undici is >= 7.30.1 (GHSA-4qv8-2p9j-2685, GHSA-f72v-6w45-q472, GHSA-xjj6-f33q-929c), and the lockfile override + floor test come out because every lockfile undici path now resolves >= 7.30.1 without them.

## Done

- **Versions.** wrangler 4.152.0 → 4.171.1; @cloudflare/vite-plugin 1.66.0 → 1.72.1 (exact-version style kept). Vite unchanged — the plugin's peer range (`^6.1.0 || ^7.0.0 || ^8.0.0`) is satisfied by the existing vite.
- **Install path.** All installs worktree-local, scrubbed env (no GH/GitHub/npm/Cloudflare tokens), first attempt `--ignore-scripts` — succeeded; no install scripts were ever enabled.
- **Diff audit (before any build/test).** Every changed lockfile entry is inside the wrangler / vite-plugin tree: workerd + @cloudflare/workerd-* (1.20261201.1 / nested 1.20261203.1), miniflare (5.20261201.0-beta / nested 5.20261203.0-beta), @cloudflare/kv-asset-handler 0.5.0 → 0.5.1, @cloudflare/workers-utils (new, 0.62.0 / nested 0.61.0), ws 8.21.0 → 8.23.1, undici (see below), blake3-wasm dropped (new wrangler no longer depends on it), plus wrangler 4.171.x's new `cloudflare` 5.2.0 SDK dependency and its dependency tree (node-fetch, form-data, agentkeepalive, devtools-protocol, dotenv, @types/yargs, and friends). One opportunistic npm re-resolution outside the tree (sharp's nested semver 7.8.5 → 7.8.6, same `^7.8.5` range) was reverted to the base lock entry; npm confirms the lock is up to date with it reverted. No unrelated package change ships.
- **Override removal — holds.** With `"undici": "^7.30.1"` deleted from `overrides` and the lock regenerated, every undici entry in the lockfile is a nested exact 7.30.2 (vite-plugin, workers-utils, miniflare, wrangler). The three GHSAs affect undici < 7.30.1, so none can match. `npm audit --package-lock-only` itself could not run here: the registry proxy in this environment rejects the audit endpoint (403 policy_denied) — the version-by-version lockfile check above is the evidence instead. Override and `scripts/undici-lockfile-floor.test.mjs` removed together; no other file referenced the floor test (the test runner discovers `scripts/**/*.test.mjs` by glob; CI and docs carry no reference).
- **Bundled markers (final installed tree).**
  - `node_modules/wrangler/wrangler-dist/cli.js` (4.171.1): 0 `undici@` markers — undici is no longer bundled inline; the bundle does `require("undici")`, resolved to `node_modules/wrangler/node_modules/undici@7.30.2`.
  - `node_modules/@cloudflare/vite-plugin/dist/index.mjs` (1.72.1): 111 markers, all `undici@7.30.2`, none below the floor.
  - Nested wrangler 4.171.0 under the plugin: 0 markers, same external `require("undici")` → 7.30.2.

## Open

- Independent review of the draft PR, then the owner's merge word. The builder never reviews or merges this PR.
- Caveat from the issue: no local gate exercises `wrangler deploy` (never run from here); the issue asked for a Workers Builds preview build before merge — if a Workers Builds check appears on the PR, its state decides.
- Out of scope per the issue: the two Dependabot alerts not in the root lockfile (workers/crash-report) remain open and untouched.
