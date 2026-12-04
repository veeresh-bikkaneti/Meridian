/**
 * Step 19 (TD-06.9) — challenge menu source pin.
 *
 * The region picker and the "challenge ready" preview sheet live in
 * challenge-menu.tsx, not in game-app.tsx. The composer keeps the
 * `<main>` shell and the HomeButton (the frozen shell-ban baseline
 * forbids a page-local `<main>` in a new file) and wraps the pick
 * with the card-tap sound. The sheet itself is covered by the
 * friend-challenge E2E pass.
 */
import { describe, it } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const here = dirname(fileURLToPath(import.meta.url));
const menuSource = readFileSync(join(here, "challenge-menu.tsx"), "utf8");
const gameAppSource = readFileSync(join(here, "../routes/-game-app.tsx"), "utf8");
// TD-06.19d: the menu's call site moved into the home frame helper.
const frameHomeSource = readFileSync(join(here, "frame-home.tsx"), "utf8");

describe("Step 19: challenge menu lives in challenge-menu.tsx", () => {
  it("exports ChallengeMenu with the region picker", () => {
    assert.ok(menuSource.includes("export function ChallengeMenu("));
    assert.ok(menuSource.includes("Challenge a friend"));
    assert.ok(menuSource.includes("CHALLENGE_MIN_PLACES"));
    assert.ok(menuSource.includes('regionRow("globe"'));
    assert.ok(menuSource.includes('regionRow("country"'));
    assert.ok(menuSource.includes('regionRow("state"'));
  });

  it("owns the preview sheet and the heading focus", () => {
    assert.ok(menuSource.includes('data-testid="challenge-preview"'));
    assert.ok(menuSource.includes('data-testid="challenge-share-container"'));
    assert.ok(menuSource.includes("CHALLENGE_FAIRNESS_COPY"));
    assert.ok(menuSource.includes("headingRef.current?.focus({ preventScroll: true })"));
  });

  it("renders no page-local main and imports no HomeButton", () => {
    assert.doesNotMatch(menuSource, /<main[\s>]/);
    assert.doesNotMatch(menuSource, /from "@\/components\/ui\/home-button"/);
  });

  it("the home frame keeps the HomeButton and the tap sound; the composer keeps the main", () => {
    assert.ok(frameHomeSource.includes("<ChallengeMenu"));
    assert.ok(frameHomeSource.includes("notice={ctx.challengeBootNoticeEl}"));
    assert.ok(frameHomeSource.includes("onDismissPreview={() => ctx.setChallengePreview(null)}"));
    assert.ok(frameHomeSource.includes("playCardTap();"));
    assert.ok(frameHomeSource.includes("void ctx.pickChallengeRegion(edition, regionId);"));
    assert.doesNotMatch(frameHomeSource, /<main[\s>]/);
    assert.ok(gameAppSource.includes("<main"));
    assert.doesNotMatch(gameAppSource, /challengeMenuHeadingRef/);
    assert.doesNotMatch(frameHomeSource, /challengeMenuHeadingRef/);
    assert.doesNotMatch(gameAppSource, /challengePreviewEl/);
    assert.doesNotMatch(frameHomeSource, /challengePreviewEl/);
  });
});
