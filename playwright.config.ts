import { existsSync } from "node:fs";
import { webkit } from "playwright";
import { defineConfig, type Project } from "playwright/test";

/**
 * Which Chromium to launch (review follow-up, 2026-10-21):
 * 1. PLAYWRIGHT_CHROMIUM_EXECUTABLE, when set (any machine).
 * 2. /opt/meta-chromium/chrome, when it exists (this dev VM; see below).
 * 3. Otherwise undefined → Playwright's bundled Chromium. GitHub Actions
 *    uses this path, after `npx playwright install --with-deps chromium`.
 */
const VM_CHROME = "/opt/meta-chromium/chrome";
const chromiumExecutable =
  process.env.PLAYWRIGHT_CHROMIUM_EXECUTABLE?.trim() ||
  (existsSync(VM_CHROME) ? VM_CHROME : undefined);

/**
 * WebKit is optional on this machine. The private-browsing spec is
 * registered either way (the Chromium project always matches it).
 * The WebKit project is added only when Playwright's WebKit binary
 * is actually on disk, so a Chromium-only install does not fail
 * the suite at browser launch.
 */
function webkitInstalled(): boolean {
  try {
    return existsSync(webkit.executablePath());
  } catch {
    return false;
  }
}

/**
 * TD-16.1: one spec, two engines. Chromium always. WebKit only when
 * its browser is installed — launchOptions is boxed, so the WebKit
 * project must replace the shared Chromium executable entirely.
 */
function privateBrowsingProjects(): Project[] {
  const shared = {
    testMatch: /private-browsing\.spec\.ts/,
    use: { viewport: { width: 1280, height: 800 } },
  };
  const projects: Project[] = [
    { name: "private-browsing-chromium", ...shared },
  ];
  if (webkitInstalled()) {
    projects.push({
      name: "private-browsing-webkit",
      testMatch: /private-browsing\.spec\.ts/,
      use: {
        browserName: "webkit",
        viewport: { width: 1280, height: 800 },
        launchOptions: { args: [] },
      },
    });
  }
  return projects;
}

/**
 * E2E suite for PBI P0-02 (gesture model) / P0-03 (game chrome rework).
 *
 * Target: the BUILT Pages artifact (dist/client, base path /Meridian/).
 * The preview server is started with `npm run preview`, but Chromium 152's
 * Local Network Access enforcement blocks navigation from about:blank to the
 * loopback preview server in this VM
 * (net::ERR_BLOCKED_BY_LOCAL_NETWORK_ACCESS_CHECKS). As the documented
 * equivalent, every app URL is fulfilled from the built files on disk while
 * keeping the production base URL http://127.0.0.1:4123/Meridian/
 * (see tests/e2e/helpers.ts `serveBuiltArtifact`). External hosts (imagery
 * tiles) are passed through untouched.
 *
 * Browser: /opt/meta-chromium (Chromium 152.0.7977.82) via executablePath
 * on this VM. Playwright's bundled-Chromium download stalled on its
 * throttled egress (cdn.playwright.dev ~18 B/s). Elsewhere, such as CI, the
 * bundled Chromium is used (see chromiumExecutable above).
 */
export default defineConfig({
  testDir: "./tests/e2e",
  // Telemetry spill: setup truncates the run-scoped escape log; teardown
  // fails the run if any spec let a crash-report request escape the stub
  // (see tests/e2e/helpers.ts recordTelemetryEscape).
  globalSetup: "./tests/e2e/telemetry-spill-setup.ts",
  globalTeardown: "./tests/e2e/telemetry-spill-teardown.ts",
  timeout: 90_000,
  expect: { timeout: 15_000 },
  retries: 0,
  use: {
    baseURL: "http://127.0.0.1:4123",
    // INFRA (2026-10-05): the VM has 7.7 GB RAM, zero swap, 794 MB /dev/shm.
    // Concurrent E2E suites OOM-kill Chromium, and /dev/shm exhaustion alone
    // crashes the renderer — so /tmp-backed shm is used instead (disk is
    // plentiful). E2E runs are also serialized VM-wide via
    // `flock ~/workspace/.e2e.lock` with --workers=1; never run two suites
    // concurrently.
    launchOptions: {
      executablePath: chromiumExecutable,
      args: ["--disable-dev-shm-usage"],
    },
    screenshot: "only-on-failure",
    trace: "retain-on-failure",
  },
  projects: [
    {
      name: "desktop",
      testMatch: /desktop\.spec\.ts/,
      use: { viewport: { width: 1440, height: 900 } },
    },
    {
      name: "mobile",
      // Matches *.mobile.spec.ts and mobile-*.spec.ts (e.g.
      // mobile-home-overlap.spec.ts).
      testMatch: /mobile[^/]*\.spec\.ts/,
      use: {
        viewport: { width: 390, height: 844 },
        hasTouch: true,
        isMobile: true,
      },
    },
    {
      name: "reduced",
      testMatch: /reduced\.spec\.ts/,
      use: {
        viewport: { width: 1440, height: 900 },
        reducedMotion: "reduce",
      },
    },
    {
      name: "tap-precision",
      testMatch: /tap-precision\.spec\.ts/,
    },
    {
      name: "p0-gaps",
      testMatch: /p0-gestures-chrome\.spec\.ts/,
    },
    {
      name: "zoom-space",
      testMatch: /zoom-space\.spec\.ts/,
    },
    {
      name: "tap-verify",
      testMatch: /tap-verify\.spec\.ts/,
      use: {
        viewport: { width: 390, height: 844 },
        hasTouch: true,
        isMobile: true,
      },
    },
    {
      name: "grandpa-tour",
      // Grandpa's Tasting Tour (mobile-only screenplay): the filename is
      // fixed by the feature brief, so it gets its own project with the
      // mobile viewport instead of matching the "mobile" project's pattern.
      testMatch: /grandpa-tasting-tour\.spec\.ts/,
      use: {
        viewport: { width: 390, height: 844 },
        hasTouch: true,
        isMobile: true,
      },
    },
    {
      name: "endless-game",
      testMatch: /endless-game\.spec\.ts/,
    },
    {
      name: "scoring-v3",
      testMatch: /scoring-v3\.spec\.ts/,
    },
    {
      name: "question-randomization",
      testMatch: /question-randomization\.spec\.ts/,
    },
    {
      name: "pinch-zoom",
      testMatch: /pinch-zoom\.spec\.ts/,
      use: {
        viewport: { width: 390, height: 844 },
        hasTouch: true,
        isMobile: true,
      },
    },
    {
      name: "drilldown",
      testMatch: /edition-drilldown\.spec\.ts/,
    },
    {
      name: "desktop-gestures",
      testMatch: /desktop-gestures\.spec\.ts/,
    },
    {
      name: "highlight",
      testMatch: /highlight\.spec\.ts/,
    },
    {
      name: "session-score",
      testMatch: /session-score\.spec\.ts/,
    },
    {
      name: "pwa",
      testMatch: /pwa\.spec\.ts/,
    },
    {
      // U9: the detectivePair flag gate (host absent at the committed
      // false, mounted when an intercepted flags.json flips it true).
      name: "detective-flag",
      testMatch: /detective-flag\.spec\.ts/,
      use: { viewport: { width: 1440, height: 900 } },
    },
    {
      // FW-09.10 cure13: pair film dialog light-DOM controls
      // (Play/Seek/Film sound, no native controls, Escape from
      // every pointer/keyboard entry).
      name: "detective-pair-film",
      testMatch: /detective-pair-film\.spec\.ts/,
      use: { viewport: { width: 1440, height: 900 } },
    },
    {
      // U10 gates pack: one project per detective gate spec (the U9
      // one-project-per-spec convention).
      name: "detective-stations",
      testMatch: /detective-stations\.spec\.ts/,
      use: { viewport: { width: 1440, height: 900 } },
    },
    {
      name: "detective-companion",
      testMatch: /detective-companion\.spec\.ts/,
      use: { viewport: { width: 768, height: 1024 } },
    },
    {
      name: "detective-swap",
      testMatch: /detective-swap\.spec\.ts/,
      use: { viewport: { width: 800, height: 700 } },
    },
    {
      name: "detective-endings",
      testMatch: /detective-endings\.spec\.ts/,
      use: { viewport: { width: 1440, height: 900 } },
    },
    {
      // Unit A (fold-in): tap-Watson replay — auto-mode retention,
      // elsewhere-tap negative, mid-read restart.
      name: "detective-replay",
      testMatch: /detective-replay\.spec\.ts/,
      use: { viewport: { width: 1440, height: 900 } },
    },
    {
      // Unit B (fold-in): game-end celebration on the run summary in
      // every edition. The reduced-motion variant rides the shared
      // `reduced` project (detective-summary.reduced.spec.ts).
      name: "detective-summary",
      testMatch: /detective-summary\.spec\.ts/,
      use: { viewport: { width: 1440, height: 900 } },
    },
    {
      // PR C (Sound Everywhere): in-screen toggles in GeoDetective +
      // Cold Trail, tap-Holmes instant mute + badge, tap-Watson replay
      // separation, pair speaker chip — one project, shared fixture
      // context (no CONTEXT_FILES entry, the Unit A/B convention).
      name: "detective-sound",
      testMatch: /detective-sound\.spec\.ts/,
      use: { viewport: { width: 1440, height: 900 } },
    },
    {
      // One voice at a time across the Home page (voice channel).
      name: "one-voice-home",
      testMatch: /one-voice-home\.spec\.ts/,
      use: { viewport: { width: 1280, height: 800 } },
    },
    {
      // Prod-pair visibility fix (2026-11-06): the pair must be
      // VISIBLE — inside the player's viewport and never painted over
      // each other. Presence-only assertions are how the live dock
      // occlusion shipped. The spec drives its own 1280 px and 390 px
      // contexts; the project viewport is only a default.
      name: "detective-visibility",
      testMatch: /detective-visibility\.spec\.ts/,
      use: { viewport: { width: 1440, height: 900 } },
    },
    {
      // PR A (staging rework): bench + coffee + watch, slot collapse,
      // entry walk, berth walks, zero clue-text overlap, mute taps —
      // every assertion at 390 / 768 / 1280 (owner per-device gate).
      // The spec drives its own per-width contexts; the project
      // viewport is only a default.
      name: "detective-staging",
      testMatch: /detective-staging\.spec\.ts/,
      use: { viewport: { width: 1440, height: 900 } },
    },
    {
      // PR B (Watson Walks): arrival-gated reads, the case-open
      // announcement, silent clue-2 walks, instant replay, sheet
      // cancellation, reduced-motion instant placement, and the
      // zero-overlap law — every assertion at 390 / 768 / 1280
      // (owner per-device gate). The spec drives its own per-width
      // contexts; the project viewport is only a default.
      name: "detective-watson-walk",
      testMatch: /detective-watson-walk\.spec\.ts/,
      use: { viewport: { width: 1440, height: 900 } },
    },
    {
      name: "detective-closed-state",
      testMatch: /detective-closed-state\.spec\.ts/,
      use: { viewport: { width: 1440, height: 900 } },
    },
    {
      name: "detective-berth",
      testMatch: /detective-berth\.spec\.ts/,
      use: { viewport: { width: 1440, height: 900 } },
    },
    {
      name: "detective-core-audio",
      testMatch: /detective-core-audio\.spec\.ts/,
      use: { viewport: { width: 1440, height: 900 } },
    },
    {
      // PR 2a (STAGE flank): Holmes/Watson flank the clue card at
      // 768/1280, bookend strip above the card at 390, zero clue-text
      // overlap, Listen plays on the first tap in tap mode, and the
      // detectiveFlank flag-off path reproduces the shipped layout.
      // The spec drives its own per-width contexts; the project
      // viewport is only a default.
      name: "detective-flank",
      testMatch: /detective-flank\.spec\.ts/,
      use: { viewport: { width: 1440, height: 900 } },
    },
    {
      // The owner's restated spec (2026-11-10): clues one at a time,
      // an ack per clue, no pair speaker, mute top-left, beat-me-to-it.
      // Phone width — where he plays it.
      name: "detective-owner-spec",
      testMatch: /detective-owner-spec\.spec\.ts/,
      use: { viewport: { width: 390, height: 844 } },
    },
    {
      // PR 2a cure (selection read wiring): the real pick path —
      // LoopScreen → props whitelist → host → machine → audio —
      // Holmes names the player's map pick aloud before any guess is
      // spent, suspicion-only on the confirming guess, and the
      // pending-slot law for a pick made mid-clue-chain. The spec
      // drives its own contexts; the project viewport is a default.
      name: "detective-selection-read",
      testMatch: /detective-selection-read\.spec\.ts/,
      use: { viewport: { width: 1440, height: 900 } },
    },
    {
      // PR 2a cure 3 (the tap-mode silent guess): the selection-read
      // beats replayed in the OWNER'S configuration — read-aloud
      // preference "sometimes" (tap mode), flank on, 390 px, held
      // chains released by Listen — confirming DURING the pick's name
      // clip and JUST AFTER it ends; the guess's spoken reaction must
      // play both times. The spec drives its own viewport; the
      // project viewport is a default.
      name: "detective-tapmode-selection",
      testMatch: /detective-tapmode-selection\.spec\.ts/,
      use: { viewport: { width: 1440, height: 900 } },
    },
    {
      name: "feature-flags",
      testMatch: /feature-flags\.spec\.ts/,
    },
    {
      name: "question-labels",
      testMatch: /question-labels\.spec\.ts/,
    },
    {
      name: "question-wrap",
      testMatch: /question-wrap\.spec\.ts/,
    },
    {
      name: "endgame-share",
      testMatch: /endgame-share\.spec\.ts/,
    },
    {
      name: "subdivision-labels",
      testMatch: /subdivision-labels\.spec\.ts/,
    },
    {
      name: "difficulty-picker",
      testMatch: /difficulty-picker\.spec\.ts/,
    },
    {
      name: "cleared-mode",
      testMatch: /cleared-mode\.spec\.ts/,
    },
    {
      name: "crash-loop-breaker",
      testMatch: /crash-loop-breaker\.spec\.ts/,
    },
    {
      name: "observability",
      testMatch: /observability\.spec\.ts/,
    },
    {
      name: "safari-launch",
      testMatch: /safari-launch\.spec\.ts/,
    },
    {
      name: "question-card-header",
      testMatch: /question-card-header\.spec\.ts/,
    },
    {
      name: "geodetective",
      testMatch: /geodetective\.spec\.ts/,
    },
    {
      // GeoDetective End game (owner ruling, 2026-11-07): header
      // button at four widths, both fates (pause / outright) at 390 +
      // desktop, counts-once after a pause-end, Esc / Keep playing.
      // The spec drives its own per-width viewports; the project
      // viewport is only a default.
      name: "geodetective-endgame",
      testMatch: /geodetective-endgame\.spec\.ts/,
      use: { viewport: { width: 1440, height: 900 } },
    },
    {
      // Owner directive 2026-10-12: every map tap registers a guess —
      // unlabeled taps open the confirm sheet instead of being rejected.
      name: "geodetective-unlabeled-tap",
      testMatch: /geodetective-unlabeled-tap\.spec\.ts/,
    },
    {
      name: "coldtrail",
      testMatch: /coldtrail\.spec\.ts/,
    },
    {
      name: "review-deck",
      testMatch: /review-deck\.desktop\.spec\.ts/,
    },
    {
      name: "tutorial",
      testMatch: /tutorial\.spec\.ts/,
      // Reduced motion: the map's intro dive becomes an instant jump-to,
      // so the France framing is settled deterministically before the
      // tour's practice tap is sampled. The tutorial UI itself has no
      // motion-dependent behavior.
      use: {
        viewport: { width: 1440, height: 900 },
        reducedMotion: "reduce",
      },
    },
    {
      name: "game-sfx",
      testMatch: /game-sfx\.spec\.ts/,
      use: {
        viewport: { width: 1440, height: 900 },
      },
    },
    {
      name: "celebration",
      testMatch: /celebration\.spec\.ts/,
      use: {
        viewport: { width: 1440, height: 900 },
      },
    },
    {
      name: "math-subject",
      testMatch: /math-subject\.spec\.ts/,
      use: {
        viewport: { width: 1440, height: 900 },
      },
    },
    {
      name: "journals-subject",
      testMatch: /journals-subject\.spec\.ts/,
      use: {
        viewport: { width: 1440, height: 900 },
      },
    },
    {
      name: "physics-subject",
      testMatch: /physics-subject\.spec\.ts/,
      use: {
        viewport: { width: 1440, height: 900 },
      },
    },
    {
      name: "chemistry-subject",
      testMatch: /chemistry-subject\.spec\.ts/,
      use: {
        viewport: { width: 1440, height: 900 },
      },
    },
    {
      name: "general-knowledge-subject",
      testMatch: /general-knowledge-subject\.spec\.ts/,
      use: {
        viewport: { width: 1440, height: 900 },
      },
    },
    {
      name: "social-studies-subject",
      testMatch: /social-studies-subject\.spec\.ts/,
      use: {
        viewport: { width: 1440, height: 900 },
      },
    },
    {
      // Mental Math drag stage + riddle card. Phone width (the
      // approved mockup's scroll-to-play layout); the riddle test
      // runs on the dark build, the stage play test skips until
      // the module flips (see the spec header).
      name: "mental-math-stage",
      testMatch: /mental-math-stage\.spec\.ts/,
      use: { viewport: { width: 390, height: 844 } },
    },
    {
      name: "subject-case-navigation",
      testMatch: /subject-case-navigation\.spec\.ts/,
      use: {
        viewport: { width: 1440, height: 900 },
      },
    },
    {
      // Ask first (fix/ask-age-first): the case-start band ask.
      name: "ask-age-first",
      testMatch: /ask-age-first\.spec\.ts/,
    },
    {
      name: "crash-watchdog",
      testMatch: /crash-watchdog\.spec\.ts/,
    },
    {
      name: "offline-content",
      testMatch: /offline-content\.spec\.ts/,
    },
    {
      name: "facts-ladder-pilot",
      testMatch: /facts-ladder-pilot\.spec\.ts/,
      // 390px viewport for the mobile layout check (frontend review P1).
      // NOTE: isMobile/hasTouch are intentionally NOT set: mobile UA
      // emulation prevents the satellite map from mounting in headless
      // Chromium, which would break the play-to-result flow. The 390px
      // width is what the overflow assertion needs.
      use: {
        viewport: { width: 390, height: 844 },
      },
    },
    {
      name: "storyteller",
      testMatch: /storyteller\.spec\.ts/,
      use: {
        viewport: { width: 1440, height: 900 },
      },
    },
    {
      name: "clean-round-badge",
      // #113 BLOCK 1 + BLOCK 2: Clean Round badge award rules.
      testMatch: /clean-round-badge\.spec\.ts/,
      use: {
        // 390px viewport for the mobile layout spot-check. NOTE:
        // isMobile/hasTouch are intentionally NOT set: mobile UA emulation
        // prevents the satellite map from mounting in headless Chromium
        // (see facts-ladder-pilot project note).
        viewport: { width: 390, height: 844 },
      },
    },
    {
      name: "hint-button",
      // #113 follow-up Item A: hint button UI per band policy.
      testMatch: /hint-button\.spec\.ts/,
      use: {
        // 390px viewport for the mobile layout spot-check (same note as
        // clean-round-badge: no mobile UA emulation).
        viewport: { width: 390, height: 844 },
      },
    },
    {
      name: "geodetective-hint",
      // #113 follow-up Item B: GeoDetective hint UI (8-10 one per mystery,
      // 11-13 none). Same viewport note as hint-button.
      testMatch: /geodetective-hint\.spec\.ts/,
      use: {
        viewport: { width: 390, height: 844 },
      },
    },
    {
      name: "read-aloud-always",
      // #113 follow-up: "Always" honored on every card in every band;
      // the sound toggle is the only off switch. Desktop viewport: the
      // hit flow (commitHit → phase "story") is only proven at 1440x900;
      // the autoplay/mute behavior under test is viewport-independent.
      testMatch: /read-aloud-always\.spec\.ts/,
      use: {
        viewport: { width: 1440, height: 900 },
      },
    },
    {
      name: "home-badges-readaloud",
      // #113 follow-ups: earned badges on the home page card (no Passport
      // page) + kid-reachable read-aloud preference settings surface.
      // 390px viewport, no mobile UA emulation (same note as hint-button).
      testMatch: /home-badges-readaloud\.spec\.ts/,
      use: {
        viewport: { width: 390, height: 844 },
      },
    },
    {
      name: "badge-journey",
      // PR #126 regression cell: black-box badge journeys at both target
      // viewports. 390px viewport, no mobile UA emulation (isMobile/hasTouch
      // breaks loop-map mounting in headless Chromium — same note as
      // hint-button); each test sets its own viewport (390px or 1280px).
      testMatch: /badge-journey\.spec\.ts/,
      use: {
        viewport: { width: 390, height: 844 },
      },
    },
    {
      name: "motionmaxxing",
      // Motion-language integration (owner order 2026-10-11, M0–M7).
      // Default viewport 390×844 (no mobile UA emulation — same note as
      // badge-journey: isMobile/hasTouch breaks loop-map mounting in
      // headless Chromium); tests that need 1280px set it via test.use.
      testMatch: /motionmaxxing\.spec\.ts/,
      use: {
        viewport: { width: 390, height: 844 },
      },
    },
    {
      name: "journal",
      // Journal ("What the land remembers", docs/journal-spec.md §8):
      // inline section on the home page, mocked-clock rotation. Desktop viewport.
      testMatch: /journal\.spec\.ts/,
      use: {
        viewport: { width: 1440, height: 900 },
      },
    },
    {
      name: "search-hidden",
      // Wave 1 P0 Item 4H/4I: home has no Search control. Each test sets
      // its own viewport (360x740 / 390x844); no mobile UA emulation
      // (same note as badge-journey: isMobile/hasTouch breaks map mounting).
      testMatch: /search-hidden\.spec\.ts/,
    },
    {
      name: "round-loop-a11y",
      // Wave 1 P0 Item 3: round-loop accessibility. Desktop viewport;
      // the spec itself sets 360x740 / 390x844 for its visual checks.
      testMatch: /round-loop-a11y\.spec\.ts/,
      use: {
        viewport: { width: 1440, height: 900 },
      },
    },
    {
      name: "discarded-notice",
      // Wave 1 P0 Item 1: the manifest-fixed filename matches no other
      // project, so it gets its own (tests set viewports explicitly
      // where a size matters).
      testMatch: /discarded-notice\.spec\.ts/,
      use: {
        viewport: { width: 1440, height: 900 },
      },
    },
    {
      name: "motionmaxxing-reduced",
      // Motionmaxxing reduced-motion gate (project reducedMotion fixture —
      // matches the repo's `reduced` project convention).
      testMatch: /motionmaxxing\.reduced\.spec\.ts/,
      use: {
        viewport: { width: 390, height: 844 },
        reducedMotion: "reduce",
      },
    },
    {
      // Item 10: the /kanban build board — flag-gated render at four
      // viewports, the snapshot fallback label, the live overlay and
      // free-to-claim. The spec drives its own viewports; the project
      // viewport is only a default.
      name: "kanban",
      testMatch: /kanban\.spec\.ts/,
      use: { viewport: { width: 1280, height: 800 } },
    },
    {
      // FW-09.11 pity clues: owner-config playthrough (band 7-10, tap
      // speech mode) — lose twice, Watson offers, accept/decline legs.
      // The spec drives its own 390/1280 viewports.
      name: "pity-clues",
      testMatch: /pity-clues\.spec\.ts/,
      use: { viewport: { width: 390, height: 844 } },
    },
    {
      // FW-11.3 Forest beta: dark-build proof in CI; rendered
      // lesson-to-quiz walk gated on a locally flipped build.
      name: "forest-beta",
      testMatch: /forest-beta\.spec\.ts/,
      use: { viewport: { width: 390, height: 844 } },
    },
    ...privateBrowsingProjects(),
  ],
  reporter: [["list"], ["html", { open: "never", outputFolder: "playwright-report" }]],
});
