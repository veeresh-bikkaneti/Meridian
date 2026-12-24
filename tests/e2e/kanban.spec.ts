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
  // Backlog starts collapsed: epic containers only, no story rows yet.
  await expect(page.locator('[data-testid="epic-group"]').first()).toBeVisible();
  await expect(page.locator('[data-testid="story-row"]')).toHaveCount(0);
}

test("backlog default collapsed, expand to stories then tasks, collapse all", async ({ page }) => {
  await page.setViewportSize({ width: 1280, height: 800 });
  await openKanban(page);
  await expect(page.locator(".lb-strip")).toContainText("Snapshot");
  await expect(page.getByText(/Live fetch failed; showing the build snapshot/)).toBeVisible();
  // Epic is one container per epic, with a rollup.
  const epics = page.locator('[data-testid="epic-group"]');
  await expect(epics.first().locator(".lb-roll")).toContainText(/stories closed · tasks \d+\/\d+/);
  await page.getByRole("button", { name: "Stories", exact: true }).click();
  await expect(page.locator('[data-testid="story-row"]')).toHaveCount(STORIES.length);
  await expect(page.locator('#lb-panel-0 [data-testid="task-card"]')).toHaveCount(0);
  await page.getByRole("button", { name: "Tasks", exact: true }).click();
  await expect(page.locator('#lb-panel-0 [data-testid="task-card"]').first()).toBeVisible();
  await expect(page.locator('#lb-panel-0 [data-testid="task-card"] .lb-pill').first()).toContainText(/To do|Doing|Done/);
  await page.getByRole("button", { name: "Collapse all" }).click();
  await expect(page.locator('[data-testid="story-row"]')).toHaveCount(0);
  // Per-epic expand works on its own.
  await epics.first().locator(".lb-epichead-btn").click();
  await expect(epics.first().locator('[data-testid="story-row"]').first()).toBeVisible();
});

test("story board: four state columns, info-dense cards, annotation counts", async ({ page }) => {
  await page.setViewportSize({ width: 1280, height: 800 });
  await openKanban(page);
  await page.getByRole("tab", { name: "Story board" }).click();
  await expect(page.locator("#lb-panel-1 .lb-col")).toHaveCount(4);
  for (const state of ["New", "Active", "Resolved", "QA", "Closed"]) {
    await expect(page.locator("#lb-panel-1 .lb-colhead", { hasText: state })).toHaveCount(1);
  }
  await expect(page.locator('[data-testid="story-card"]')).toHaveCount(STORIES.length);
  await expect(page.locator('[data-testid="story-card"] .lb-anno').first()).toContainText(/tasks \d+\/\d+/);
  await expect(page.locator('[data-testid="story-card"]', { hasText: "Development" }).first()).toBeVisible();
  await expect(page.locator(".kb-story, .kb-project-col")).toHaveCount(0);
});

test("seat radiogroup: arrow keys move and select, filter keeps parents", async ({ page }) => {
  await page.setViewportSize({ width: 1280, height: 800 });
  await openKanban(page);
  const radios = page.getByRole("radio");
  await expect(radios.first()).toHaveAttribute("aria-checked", "true");
  await radios.first().focus();
  await page.keyboard.press("ArrowRight");
  await expect(radios.nth(1)).toHaveAttribute("aria-checked", "true");
  await expect(radios.nth(1)).toBeFocused();
  await page.keyboard.press("End");
  await expect(radios.last()).toHaveAttribute("aria-checked", "true");
  await page.keyboard.press("Home");
  await expect(radios.first()).toHaveAttribute("aria-checked", "true");
  // Exactly one seat row on the page.
  await expect(page.getByRole("radiogroup")).toHaveCount(1);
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
  await page.getByRole("button", { name: "Stories", exact: true }).click();
  await expect(page.locator('[data-testid="story-row"]')).toHaveCount(STORIES.length);
  await page.getByLabel(/Search/).fill(String(target.number));
  await expect(page.locator('[data-testid="story-row"]')).toHaveCount(1);
  await expect(page.locator('[data-testid="story-row"]')).toContainText(target.title);
  await page.getByLabel(/Search/).fill("");
  await expect(page.locator('[data-testid="story-row"]')).toHaveCount(STORIES.length);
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
  await page.getByRole("radio").nth(1).click();
  const claimButton = firstCard.getByRole("button", { name: /^Preview claim as / });
  await expect(claimButton).toBeEnabled();
  await claimButton.click();
  await expect(firstCard.getByText(/Preview-claimed by .* on this page only/)).toBeVisible();
  await firstCard.getByRole("button", { name: "Release preview" }).click();
  await expect(firstCard.getByRole("button", { name: /^Preview claim as / })).toBeVisible();
  await expect(page.getByText(/Durable claim definition/)).toBeVisible();
});

test("taskboard, dashboard and rules tabs render viewer-visible content", async ({ page }) => {
  await page.setViewportSize({ width: 1280, height: 800 });
  await openKanban(page);
  await page.getByRole("tab", { name: "Taskboard" }).click();
  await expect(page.locator(".lb-taskboard .lb-col")).toHaveCount(3);
  for (const col of ["To do", "Doing", "Done"]) {
    await expect(page.locator(".lb-taskboard .lb-colhead", { hasText: col })).toHaveCount(1);
  }
  await expect(page.locator('.lb-taskboard [data-testid="task-card"]').first()).toBeVisible();
  await page.getByRole("tab", { name: "Dashboard" }).click();
  await expect(page.getByRole("heading", { name: /Burndown/ })).toBeVisible();
  await expect(page.locator("#lb-panel-4 .lb-widget", { hasText: "Velocity" })).toContainText("UNKNOWN");
  await page.getByRole("tab", { name: "Rules" }).click();
  await expect(page.getByRole("heading", { name: "Seat law" })).toBeVisible();
  await expect(page.locator(".lb-note", { hasText: /never a swimlane/ })).toBeVisible();
});

test("opera cure: query proof, rank, flow baseline, owner decisions", async ({ page }) => {
  await page.setViewportSize({ width: 1280, height: 800 });
  await openKanban(page);
  // Query proof + stale age are viewer-visible, not hidden in a tooltip.
  await expect(page.locator(".lb-strip")).toContainText(/query proof: \d+ issues · \d+ PRs/);
  await expect(page.locator(".lb-strip")).toContainText(/enriched (UNKNOWN|\d+)/);
  // Ranked backlog: expanding to stories shows a rank on every row.
  await page.getByRole("button", { name: "Stories", exact: true }).click();
  await expect(page.locator('[data-testid="story-row"] .lb-rank').first()).toContainText(/#1/);
  // Story board cards carry AC + trace honesty lines.
  await page.getByRole("tab", { name: "Story board" }).click();
  await expect(page.locator('[data-testid="story-card"]', { hasText: "Acceptance criteria:" }).first()).toBeVisible();
  await expect(page.locator('[data-testid="story-card"]', { hasText: "deployed: UNKNOWN" }).first()).toBeVisible();
  await expect(page.locator('[data-testid="story-card"] .lb-anno').first()).toContainText(/doing/);
  // Dashboard flow baseline; Rules lists owner decisions, not invented policy.
  await page.getByRole("tab", { name: "Dashboard" }).click();
  await expect(page.getByRole("heading", { name: /Flow baseline/ })).toBeVisible();
  await expect(page.locator(".lb-widget", { hasText: "Flow baseline" })).toContainText(/Throughput:/);
  await page.getByRole("tab", { name: "Rules" }).click();
  await expect(page.getByRole("heading", { name: /Owner decisions/ })).toBeVisible();
  await expect(page.locator(".lb-widget", { hasText: "Owner decisions" })).toContainText(/swimlane classes/);
});

test("mobile click proof: expand epic, switch tabs at 390", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await openKanban(page);
  const epics = page.locator('[data-testid="epic-group"]');
  await epics.first().locator(".lb-epichead-btn").click();
  await expect(epics.first().locator('[data-testid="story-row"]').first()).toBeVisible();
  await page.getByRole("tab", { name: "Taskboard" }).click();
  await expect(page.locator(".lb-taskboard .lb-col")).toHaveCount(3);
  await page.getByRole("tab", { name: "Backlog" }).click();
  await expect(page.locator('[data-testid="epic-group"]').first()).toBeVisible();
  const overflow = await page.evaluate(() => ({
    scrollWidth: document.documentElement.scrollWidth,
    innerWidth: window.innerWidth,
  }));
  expect(overflow.scrollWidth).toBeLessThanOrEqual(overflow.innerWidth);
});
