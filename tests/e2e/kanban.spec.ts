import { test, expect } from "playwright/test";
import { readFileSync } from "node:fs";
import { serveBuiltArtifact } from "./helpers";

/** Counts come from the committed snapshot itself, never retyped. */
const SNAPSHOT = JSON.parse(
  readFileSync("public/board-snapshot.json", "utf8"),
) as { issues: { number: number; title: string; labels: string[] }[] };
const STORIES = SNAPSHOT.issues.filter((i) => i.labels.includes("story"));

/**
 * /kanban — the live Epic > Story > Task board (lb-* markup).
 * api.github.com is aborted, so the board runs its labelled
 * snapshot fallback; every assertion is about something a
 * viewer can see on that page.
 */
test.setTimeout(180_000);

const KANBAN_URL = "http://127.0.0.1:4123/Meridian/kanban";

test.beforeEach(async ({ context }) => {
  await serveBuiltArtifact(context);
  const shell = readFileSync("dist/client/_shell.html");
  await context.route("**/Meridian/kanban*", async (route) => {
    if (route.request().isNavigationRequest()) {
      return route.fulfill({
        status: 200,
        body: shell,
        contentType: "text/html; charset=utf-8",
      });
    }
    return route.fallback();
  });
  await context.route("https://api.github.com/**", async (route) => route.abort());
  const flags = JSON.parse(readFileSync("public/flags.json", "utf8")) as {
    flags: Record<string, boolean>;
  };
  flags.flags.buildKanban = true;
  flags.flags.pwaUpdateToast = false;
  await context.route("**/flags.json*", async (route) =>
    route.fulfill({
      status: 200,
      contentType: "application/json",
      body: JSON.stringify(flags),
    }),
  );
});

async function openKanban(page: import("playwright/test").Page) {
  await page.goto(KANBAN_URL);
  await expect(page.getByRole("heading", { name: "Stories board" })).toBeVisible();
  await expect(page.locator(".lb-story")).toHaveCount(STORIES.length);
}

test("board: four state columns, epic groups, story cards, snapshot labelled", async ({
  page,
}) => {
  await page.setViewportSize({ width: 1280, height: 800 });
  await openKanban(page);
  await expect(page.locator(".lb-strip")).toContainText("Snapshot");
  await expect(page.getByText(/Live fetch failed; showing the build snapshot/)).toBeVisible();
  await expect(page.locator(".lb-col")).toHaveCount(4);
  for (const state of ["New", "Active", "Resolved", "Closed"]) {
    await expect(page.locator(".lb-colhead", { hasText: state })).toHaveCount(1);
  }
  await expect(page.locator(".lb-epichead").first()).toBeVisible();
  await expect(page.locator(".lb-story .lb-dev", { hasText: "Development" }).first()).toBeVisible();
  await expect(page.locator(".kb-story, .kb-project-col")).toHaveCount(0);
});

test("no page-level horizontal overflow at 390 and 1280", async ({ page }) => {
  for (const viewport of [
    { width: 390, height: 844 },
    { width: 1280, height: 800 },
  ]) {
    await page.setViewportSize(viewport);
    await openKanban(page);
    const overflow = await page.evaluate(() => ({
      scrollWidth: document.documentElement.scrollWidth,
      innerWidth: window.innerWidth,
    }));
    expect(overflow.scrollWidth).toBeLessThanOrEqual(overflow.innerWidth);
  }
});

test("filters: search narrows to one story, clearing restores all", async ({ page }) => {
  await page.setViewportSize({ width: 1280, height: 800 });
  await openKanban(page);
  const target = STORIES[0];
  await page.getByLabel(/Search/).fill(String(target.number));
  await expect(page.locator(".lb-story")).toHaveCount(1);
  await expect(page.locator(".lb-story")).toContainText(target.title);
  await page.getByLabel(/Search/).fill("");
  await expect(page.locator(".lb-story")).toHaveCount(STORIES.length);
  await expect(
    page.getByRole("button", { name: `All epics (${STORIES.length})` }),
  ).toBeVisible();
});

test("claim queue: pick a seat, claim an available task, release it", async ({ page }) => {
  await page.setViewportSize({ width: 1280, height: 800 });
  await openKanban(page);
  await page.getByRole("tab", { name: "Claim queue" }).click();
  await expect(page.getByRole("heading", { name: /Available to claim/ })).toBeVisible();
  const firstCard = page.locator(".lb-qcard").first();
  await expect(firstCard.getByRole("button", { name: "Pick a seat to claim" })).toBeDisabled();
  await page.locator(".lb-seat").first().click();
  const claimButton = firstCard.getByRole("button", { name: /^Claim as / });
  await expect(claimButton).toBeEnabled();
  await claimButton.click();
  await expect(firstCard.getByText(/Claimed by .* on this page/)).toBeVisible();
  await firstCard.getByRole("button", { name: "Release" }).click();
  await expect(firstCard.getByRole("button", { name: /^Claim as / })).toBeVisible();
});

test("taskboard, dashboard and rules tabs render viewer-visible content", async ({ page }) => {
  await page.setViewportSize({ width: 1280, height: 800 });
  await openKanban(page);
  await page.getByRole("tab", { name: "Taskboard" }).click();
  await expect(page.locator(".lb-storycell")).toHaveCount(STORIES.length);
  await page.getByRole("tab", { name: "Dashboard" }).click();
  await expect(page.getByRole("heading", { name: /Burndown/ })).toBeVisible();
  await expect(page.locator(".lb-widget", { hasText: "Velocity" })).toContainText("UNKNOWN");
  await page.getByRole("tab", { name: "Rules" }).click();
  await expect(page.getByRole("heading", { name: "Seat law" })).toBeVisible();
  await expect(page.locator(".lb-note", { hasText: /never a swimlane/ })).toBeVisible();
});
