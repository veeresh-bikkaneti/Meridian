# Meridian Product & Decision Handbook — 07 · Engineering & ops

> The technical spine of the product: what it's built with, how code ships safely, what breaks and how we know, and the operational traps that have bitten before. New engineers and agents: read 06 first for the *why*, then this page for the *how*.

---

## 1. The stack

- **App:** Vite + React + TypeScript — client-heavy single-page app. Homepage route (`src/routes/index.tsx`) renders `<GameApp />`; the home screen is the `Choose` component in `src/components/game-app.tsx`.
- **Map:** MapLibre GL on satellite tiles, with a lighter **Scout Map** fallback for weak GPUs and tile failures (see 06 §4).
- **Hero globe (v5):** Three.js `@0.160.0` as a **lazy chunk** — dynamic import only when the hero scrolls near (IntersectionObserver), DPR capped at 1.5, no post-processing, static fallback on reduced-motion / Save-Data / WebGL failure, full disposal on unmount.
- **Hosting:** Cloudflare Workers (`meridian.knowledgetest.workers.dev`) only. `npm run build:pages` → `dist/client` (static build under the `/Meridian/` base) remains a CI gate; it is not published anywhere.
- **Flags:** static `public/flags.json` + `src/lib/flags.ts` (see §2).
- **Tests:** node test runner for unit suites; Playwright for E2E against the built artifact via `serveBuiltArtifact` (route-interception serving `dist/client` at `http://127.0.0.1:4123/Meridian/` — see `tests/e2e/helpers.ts`).

---

## 2. Feature flags — and their one purpose

**Veeresh, 2026-10-03: feature flags exist for exactly one reason — experimental work must not break production code.** Every experimental track merges behind a flag, disabled in production until proven.

The mechanism is deliberately zero-cost: a versioned `public/flags.json`, a tiny `src/lib/flags.ts`, one network-first rule for `flags.json` in `public/sw.js`. No vendor, no SDK, no new dependencies.

| Flag | Repo default | Off behavior | Production state |
|---|---|---|---|
| `pwaUpdateToast` | `true` | Unregisters any live SW; plain web app, no update toast | on |
| `learningOutcomes` | `false` (code default in `flags.ts`) | No learning records, no growth UI | **on** — flipped by owner decision 2026-10-04 (PR #45, config-only); the shipped `public/flags.json` carries `true` |
| `globeTierSplit` | `false` | Globe loads all five fame-tier files, deals the full canonical pool | **on** (shipped live by PR #148) |

Rules every engineer must internalize (`docs/feature-flags.md`):

1. **The default must equal current production behavior — always.** Reviewers reject any flag whose default changes prod.
2. **Kill-switches gate before initialization** — they await the shared `loadFlags()` promise; remote off wins the boot race deterministically.
3. **Remote off = safe fallback**, never a broken app.
4. **Boot-time, not reactive.** Gated systems read the flag once per boot; there are no mid-game surprises. A kill decision takes effect on the *next* boot.
5. **Fail closed everywhere:** unknown flags, bad payloads, fetch failures all silently keep the baked-in defaults.

---

## 3. Quality gates (all mandatory for every PR)

From the repo's `AGENTS.md`:

1. `npx tsc --noEmit` — clean
2. `npm test` — full unit suite green. Report BOTH suite totals per run — counts rot with every test-adding PR, so no frozen number is the standing baseline. Measured at `f331846` (2026-10-17): scripts suite 799 tests (790 pass, 9 skipped, 0 fail); src suite 1351 tests (1351 pass, 0 fail).
3. `node scripts/lint-cards.mjs` — must print **GATE PASSED** (card-content lint: locked copy, story rules, no hardcoded keys)
4. `npm run build:pages` — production build green
5. **Playwright E2E** — `tests/e2e/` specs against the *built artifact*, never dev mode

Standing rules around those gates:

- **Chitti always runs E2E live for PR reviews** — panel code review alone is never enough (Veeresh's "Yes always", 2026-10-12; hardened to include live *visual* E2E: real browser, screenshots, multiple viewports).
- **Verify, don't trust builder claims** — Veeresh: "we don't trust what they did and that why we need to review." PR bodies are hypotheses; independently inspect code, tests, consumers, dead exports, conflicts, and UI behavior.
- **Baseline against unmodified main** to separate regressions from pre-existing failures (grandpa-tasting-tour needs `VITE_KOFI_URL` set at build AND test time, or the spec throws at load — record this with any grandpa number).
- **Stage named files only** — never `git add -A` (orphaned temp dirs have been swept into commits before).

---

## 4. Crash reporting — always-on production monitoring

**Veeresh, 2026-10-10: the pipeline must be receivable any time a user hits a problem.** Game → Worker → Discord is verified live.

- **Worker:** `meridian-crash-report` at `https://meridian-crash-report.knowledgetest.workers.dev` (`/health`, `/ingest`). `npm run smoke:crash` exercises it (4/4) — except check 4, a known open failure on the workers.dev root (the watchdog markers are absent from the prerendered root HTML; they are present on the static `build:pages` shell / `_shell.html`), so do not read "(4/4)" as fully green. The receiver (`meridian-crash-report`) is a Cloudflare Worker deployed as a separate, explicit step — and it has only ever been deployed one way: a **manual API version upload** (every deployment in the Cloudflare API history is `source: api`, `triggered_by: upload`; ground truth API-verified 2026-10-21). `wrangler deploy` was never the mechanism; older doc wording prescribing it was wrong. Bindings ride **with** the version upload: a version that must carry the `DISCORD_WEBHOOK_URL` secret or the `TELEMETRY_COUNTS` KV binding gets them in its upload metadata. There is no "upload first, set the secret afterwards" step — naming a secret without a value is rejected (error 10021), and a script-level secret PUT is blocked (error 10215). Versions and deployments are managed with the ops helper `cf-version.py` (verbs: `list`, `get`, `deployments`, `deploy`), which lives outside this repo, in the crash-report watchdog goal's files. **Telemetry Phase 1 is LIVE** — it went live on 2026-10-21 (deployment `9bd9f669`, version `e3dc6b3b`); the live version carries the webhook as a secret binding in the upload, plus the KV binding. The old "re-set the secret after upload" blocker is therefore historical, not current. The game worker (`meridian`) deploys through Workers Builds on main.
- **Event model** (`docs/observability.md`): field crashes on phones are usually *process kills* (jetsam) — no JS error fires. So the app keeps a **breadcrumb trail** in `sessionStorage` (last 12 milestones: boot → map ready → game loaded) and detects the crash by **asymmetry at next boot** (dirty clean-exit flag + a previous breadcrumb → one `suspected_crash` event carrying the previous trail).
- Event types (all 14 — the client's `ObservabilityEventType` and the worker's accepted list are the same set, pinned equal by a drift test in `npm test`): the 5 crash-class types (`suspected_crash`, `boot_failure`, `js_error`, `unhandled_rejection`, `map_error`) forward immediately; `tile_failed` and `webgl_context_lost` (hiccup-class) and `storyteller_shown` plus the five `narration_*` types (funnel-class) are counted only; `recovery_outcome` is counted always and forwarded only on `repeat_failure`. History: the six funnel types were emitted from #108 on but the worker rejected them (400, silently dropped) until #194 wave 2 (PR #311); an earlier line here called them "client-side only" — that was wrong, they were always sent.
- **Privacy:** no PII, no coordinates, no guess content, no stack traces — error name + message only, truncated; per-tab random session id; client hard-caps events at 4096 bytes. Delivery is at-most-once; with no endpoint configured the emitter is a complete no-op.
- The endpoint is configured via a top-level `observabilityEndpoint` field in `flags.json` (not the flags map), so it flips on a static deploy with no client release.
- **OPEN:** Resend API key + report email still not set. **CORS `*` accepted** (no cookies/auth involved).

---

## 5. Analytics — COPPA-safe by default

- **Cloudflare Web Analytics only** (cookieless, aggregate; optional via `VITE_CF_BEACON_TOKEN`). GA4 and Microsoft Clarity were removed 2026-10-21 (COPPA — every visitor is treated as a child). Nothing leaves the phone for the learning-outcome measurement (client-side only).
- **No hardcoded IDs/keys in source.** GitHub Actions secrets inject them at build time: `VITE_CF_BEACON_TOKEN`, `VITE_KOFI_URL`. Components **fail closed** when unset.
- Measurement scope (what gets tracked long-term) is still undecided — OPEN.

---

## 6. Branch protection and the merge traps

Main's protection is currently: required contexts **`build (22.x)`** + **GitGuardian Security Checks**, **0 required approvals**, dismiss-stale-reviews on — kept as-is **on Veeresh's explicit order** ("keep everything as-is", 2026-10-15). Do not "improve" it without his word.

Three traps have blocked real merges. Know them all:

1. **Unattributed-commits approval (ruleset 24141972 "protect main").** If any commit on the PR is *not authored by the PR author*, the ruleset demands an extra approval — and the owner **cannot approve his own PR**. The cure: author commits as Chitti with Veeresh's account email (`57240576+veeresh-bikkaneti@users.noreply.github.com`) so they attribute to his account (account id **57240576**). Lifting the ruleset to get past this was done for #148 and #158, each time on the owner's explicit say-so for that merge. Never lift, disable, or change branch protection or a ruleset without the owner's explicit approval for that specific merge. If you are blocked, stop and ask him.
2. **Required-check name drift.** The stored context name must match the real CI job name (`build (22.x)`), or merges 422 with "Required status check is expected". Check for drift before every merge; report it to Veeresh and get his word to correct the stored name.
3. **`Workers Builds: meridian` fails on every branch commit** — this is a branch-preview configuration artifact, not a code problem. It succeeds on main commits. Ignore on branches; verify green on the merge commit.

Also: **squash is the merge convention**; open the branch and push early/often; delete merged branches; rebase later PRs after earlier merges preserving the test-wrapper entries; **never merge PR #34** (permanent DO NOT MERGE).

---

## 7. Known pre-existing issues (not regressions — do not "fix" them inside feature work)

- **React error #418 (hydration mismatch)** — **FIXED 2026-10-20 on `fix/hydration-418`.** Found 2026-10-16 via a throttled-boot test (Slow-4G + 4× CPU) and long misread as a slow-boot problem; the fix branch's repro pinned the real trigger: a race that fires when the index route's code-split chunk loads *fast* enough to paint during the hydration pass (on unmodified main, instant unthrottled boots fired 1 of 3; the app recovered by discarding the prerendered tree and client-rendering from scratch). Root cause, pinned by a dev-build hydration diff: the GitHub Pages SPA shell prerenders **only the root route** (the build requests it with an `X-TSS_SHELL` header), so the index route's outlet is an empty Suspense boundary in the served HTML. On the client, if the index route's code-split chunk had loaded before the hydration pass rendered, the client painted GameApp's boot splash into that boundary — mismatch, #418, whole tree discarded. A race, not a content divergence (the journal-clock and localStorage suspects were checked and cleared: GameApp renders only the splash until its post-hydration `ready` effect). Fix: the index route is `ssr: false` with the boot splash as its `pendingComponent`, so the router paints the splash as the match's fallback in the served HTML and hydration renders that same fallback — chunk timing can no longer cause a mismatch, in either build. The splash markup is shared verbatim (`src/components/boot-splash.tsx`) so the two painters can't drift. Guarded by `tests/e2e/hydration-boot.desktop.spec.ts`.
- **A `tapstart.desktop` E2E flake family of ~7–8 failures** that flips run-to-run under load — pre-existing on unmodified main; always baseline on main before adjudicating (re-measured 2026-10-17). Belong on their own fix branch.
- **Vacuous opacity regex** in the entering-tap E2E spec family (open nit from #152).
- **`mobile-home-overlap` fails on pristine main too** — environment-broken in this VM, not a branch defect.
- **Stale `node_modules` shows 3–4 phantom tsc/test errors** (missing `react-test-renderer`); identical on main. Cure: fresh `npm ci`.

---

## 8. Secrets hygiene

- No hardcoded IDs, keys, tokens, or webhooks in source — ever. The lint gate helps; the review culture enforces it.
- GitHub Actions secrets carry build-time IDs (see §5).
- **Old GitHub PATs pasted in earlier chats should be revoked** (GitHub Settings → Developer settings → PATs) — still **unconfirmed**. The temporary course-repo deploy key should be removed — still **unconfirmed**. A Discord webhook pasted in chat should be rotated — still **unconfirmed**.
- Never reproduce, store, or echo a secret value — in chat, logs, files, or memory.

---

## 9. Architecture

```mermaid
flowchart LR
    subgraph Player
        Browser[Player browser<br/>(Vite React app)]
    end
    subgraph "Deploy & hosting"
        GH[GitHub repo<br/>main branch]
        Actions[GitHub Actions<br/>CI + build:pages gate]
        WB[Cloudflare<br/>Workers Builds]
        Worker[meridian worker<br/>meridian.*.workers.dev<br/>stamped meridian-&lt;sha&gt;]
    end
    subgraph Observability
        CrashW[meridian-crash-report<br/>/health · /ingest]
        Discord[Discord<br/>crash channel]
    end
    subgraph "Flags (static)"
        Flags[public/flags.json<br/>network-first via SW]
    end

    GH --> Actions
    GH --> WB --> Worker
    Browser --> Worker
    Flags --> Browser
    Browser -->|sendBeacon/fetch<br/>at-most-once, no PII| CrashW --> Discord
```

*Diagram in words: the player's browser runs the prerendered app, reads flags.json network-first through the service worker, and sends crash breadcrumbs at-most-once to the separate crash-report worker, which forwards events to Discord; GitHub is the source, Cloudflare serves it.*

**PWA update gate (owner, 2026-12-22):** navigations serve the running
version's precached shell cache-first, so a waiting update cannot leak in
through a reload before the player taps "Update"; only the tap sends
SKIP_WAITING. flags.json stays network-first (kill switch). A hashed chunk
404 evicts the pinned shell so chunk-recovery's reload reaches the current
shell. Ceiling: closing every tab lets the browser activate the waiting
worker itself on next open — platform lifecycle, not page-controlled.

Live check: fetch `https://meridian.knowledgetest.workers.dev/sw.js` and read the `meridian-<sha>` stamp — that is ground truth for which build is actually serving.

---

## Sources

- Repo `AGENTS.md` (gates, stage-named-files), workspace `~/AGENTS.md` (standing rules: download audits, SkillSpector, push-early, stop-means-stop).
- `docs/feature-flags.md` — one-purpose rule (Veeresh 2026-10-03), adopter pattern, catalog, boot-time semantics.
- `docs/observability.md` — breadcrumb/next-boot crash detection, event types, privacy, endpoint config.
- `docs/scout-offer-policy.md` — Scout Map switching rules (the file keeps its offer-era name for link stability; the offer itself is gone, and its record is preserved inside, marked superseded).
- `docs/learning-outcomes.md` — learning-outcome instrumentation design (LIVE flag `learningOutcomes` — code default off, shipped on since PR #45).
- Memory record: dual hosting, Workers deploy method, crash pipeline verification, COPPA-safe analytics, branch-protection state + merge traps (#148/#155/#157), PR #34 rule, pre-existing issues (tapstart ×7, stale node_modules) and the #418 hydration bug (found 2026-10-16, FIXED 2026-10-20 — PR #179), secrets follow-ups, review lessons (byte-level escapes, branch docs are claims).
