import { test, expect } from "playwright/test";
import { readFileSync } from "node:fs";
import { serveBuiltArtifact } from "./helpers";
import { agentOf, buildStories, type Issue } from "../../src/build-board/live/board-rules.ts";

/**
 * /kanban renders the live issues board. GitHub is aborted unless a
 * test stubs it, so the default path is the build snapshot. Counts
 * come from that snapshot file, never from numbers typed here.
 */
test.setTimeout(180_000);

const KANBAN_URL = "http://127.0.0.1:4123/Meridian/kanban";
const SNAPSHOT = JSON.parse(readFileSync("public/board-snapshot.json", "utf8")) as {
  issues: Issue[];
  pulls: { number: number }[];
  fetchedAt: string;
};
const STORIES = buildStories(SNAPSHOT.issues);

const VIEWPORTS = [
  { width: 320, height: 568 },
  { width: 390, height: 844 },
  { width: 768, height: 1024 },
  { width: 1024, height: 768 },
  { width: 1280, height: 800 },
];

function matchesAgent(agent: string) {
  return STORIES.filter(
    (story) =>
      story.agent === agent ||
      [...story.tasks, ...story.tests].some((task) => agentOf(task) === agent),
  );
}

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
  await expect(page.getByRole("heading", { name: "Meridian project management board" })).toBeVisible();
  await expect(page.getByTestId("story-card").first()).toBeVisible();
}

async function noSidewaysScroll(page: import("playwright/test").Page) {
  const overflow = await page.evaluate(() => ({
    scrollWidth: document.documentElement.scrollWidth,
    innerWidth: window.innerWidth,
  }));
  expect(overflow.scrollWidth).toBeLessThanOrEqual(overflow.innerWidth);
}

test("no page-level horizontal overflow and every story card at five viewports", async ({
  page,
}) => {
  for (const viewport of VIEWPORTS) {
    await page.setViewportSize(viewport);
    await openKanban(page);
    await expect(page.getByRole("tab", { name: "Board", selected: true })).toBeVisible();
    for (const state of ["New", "Active", "Resolved", "Closed"]) {
      await expect(
        page.getByRole("button", { name: `Definition of Done for ${state}` }),
      ).toBeVisible();
    }
    await expect(page.getByTestId("story-card")).toHaveCount(STORIES.length);
    await expect(page.getByRole("heading", { name: /TD-17 Add automatic guardrails/ })).toBeVisible();
    await expect(page.getByRole("status").filter({ hasText: "showing the build snapshot" })).toContainText(
      `showing the build snapshot from ${SNAPSHOT.fetchedAt}`,
    );
    await noSidewaysScroll(page);
  }
  await expect(page.locator("header").first()).toBeVisible();
  await expect(page.locator("footer").first()).toBeVisible();
});

test("the flag off shell says the page is not available", async ({ page, context }) => {
  const flags = JSON.parse(readFileSync("public/flags.json", "utf8")) as {
    flags: Record<string, boolean>;
  };
  flags.flags.buildKanban = false;
  flags.flags.pwaUpdateToast = false;
  await context.route("**/flags.json*", async (route) =>
    route.fulfill({
      status: 200,
      contentType: "application/json",
      body: JSON.stringify(flags),
    }),
  );
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto(KANBAN_URL);
  await expect(page.getByRole("heading", { name: "Build board" })).toBeVisible();
  await expect(page.getByText("This page is not available.")).toBeVisible();
  await expect(page.getByTestId("story-card")).toHaveCount(0);
});

test("agent filter keeps only that agent's stories, and the other views still open", async ({
  page,
}) => {
  await page.setViewportSize({ width: 1280, height: 800 });
  await openKanban(page);
  const edge = matchesAgent("edge");
  expect(edge.length).toBeGreaterThan(0);
  expect(edge.length).toBeLessThan(STORIES.length);
  await page.getByRole("button", { name: /^edge \(/ }).click();
  await expect(page.getByTestId("story-card")).toHaveCount(edge.length);
  await expect(page.getByText(`Filtered by agent: edge — Board/Taskboard show ${edge.length} of ${STORIES.length} stories`)).toBeVisible();
  await page.getByRole("button", { name: "Clear" }).click();
  await expect(page.getByTestId("story-card")).toHaveCount(STORIES.length);

  await page.getByRole("tab", { name: "Taskboard" }).click();
  await expect(page.getByRole("tabpanel", { name: "Taskboard" })).toBeVisible();
  await expect(page.getByText("To do").first()).toBeVisible();
  await page.getByRole("tab", { name: "Story dashboard" }).click();
  await expect(page.getByRole("heading", { name: "Progress by story" })).toBeVisible();
  await expect(page.getByRole("heading", { name: "Open pull requests" })).toBeVisible();
  await page.getByRole("tab", { name: "Rules" }).click();
  await expect(page.getByRole("heading", { name: "How the board behaves" })).toBeVisible();
  await page.getByRole("tab", { name: "Board", exact: true }).click();
  await expect(page.getByTestId("story-card")).toHaveCount(STORIES.length);
  await noSidewaysScroll(page);
});

test("a held feed shows the loading line, never a blank board", async ({ page, context }) => {
  let release!: () => void;
  const held = new Promise<void>((resolve) => {
    release = resolve;
  });
  await context.route("https://api.github.com/**", async (route) => {
    await held;
    return route.abort();
  });
  await context.route("**/board-snapshot.json*", async (route) => {
    await held;
    return route.fallback();
  });
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto(KANBAN_URL);
  await expect(page.getByRole("alert")).toHaveText(
    "Loading — counts UNKNOWN until live or snapshot data arrives.",
  );
  await expect(page.getByTestId("story-card")).toHaveCount(0);
  release();
  await expect(page.getByTestId("story-card")).toHaveCount(STORIES.length);
  await expect(page.getByRole("alert")).toHaveCount(0);
});

test("a story that is not in the snapshot appears from the API alone", async ({ page, context }) => {
  const githubUrls: string[] = [];
  page.on("request", (request) => {
    if (request.url().includes("api.github.com")) githubUrls.push(request.url());
  });
  const story = {
    number: 9901,
    title: "FW-99.9 not in the snapshot",
    state: "open",
    labels: [{ name: "story" }, { name: "lane: Game" }, { name: "agent: edge" }, { name: "P0" }],
    assignees: [],
    html_url: "https://github.com/veeresh-bikkaneti/Meridian/issues/9901",
    created_at: "2026-12-01T00:00:00Z",
    updated_at: "2026-12-01T00:00:00Z",
    closed_at: null,
    milestone: null,
    body: "",
  };
  const task = {
    ...story,
    number: 9902,
    title: "FW-99.9 task still open",
    labels: [{ name: "task" }, { name: "doing" }, { name: "agent: edge" }],
    html_url: "https://github.com/veeresh-bikkaneti/Meridian/issues/9902",
    parent_issue_url: "https://api.github.com/repos/veeresh-bikkaneti/Meridian/issues/9901",
  };
  await context.route(/api\.github\.com\/repos\/[^/]+\/[^/]+\/issues\?/, async (route) =>
    route.fulfill({
      status: 200,
      contentType: "application/json",
      body: JSON.stringify([story, task]),
    }),
  );
  await context.route(/api\.github\.com\/repos\/[^/]+\/[^/]+\/pulls\?/, async (route) =>
    route.fulfill({ status: 200, contentType: "application/json", body: "[]" }),
  );

  await page.setViewportSize({ width: 1280, height: 800 });
  await page.goto(KANBAN_URL);
  const fresh = page.getByTestId("story-card").filter({ hasText: "FW-99.9 not in the snapshot" });
  await expect(fresh).toBeVisible();
  await expect(fresh).toContainText("FW-99.9 task still open");
  await expect(page.getByTestId("story-card")).toHaveCount(1);
  await expect(page.getByText(/Live · fetched \d{2}:\d{2}/)).toBeVisible();
  await expect(page.getByText(/showing the build snapshot/)).toHaveCount(0);
  await expect.poll(() => githubUrls.length).toBe(2);
});

test("a 403 rate limit shows the snapshot and says the hourly limit was reached", async ({
  page,
  context,
}) => {
  await context.route(/api\.github\.com\/.*/, async (route) =>
    route.fulfill({
      status: 403,
      contentType: "application/json",
      body: JSON.stringify({ message: "API rate limit exceeded" }),
    }),
  );
  await page.setViewportSize({ width: 1280, height: 800 });
  await page.goto(KANBAN_URL);
  await expect(page.getByRole("status").filter({ hasText: "showing the build snapshot" })).toContainText(
    `GitHub's hourly limit was reached; showing the build snapshot from ${SNAPSHOT.fetchedAt}`,
  );
  await expect(page.getByTestId("story-card")).toHaveCount(STORIES.length);
});

test("both feeds failing says UNKNOWN, not an empty board", async ({ page, context }) => {
  await context.route("**/board-snapshot.json*", async (route) =>
    route.fulfill({ status: 404, body: "missing" }),
  );
  await page.setViewportSize({ width: 1280, height: 800 });
  await page.goto(KANBAN_URL);
  await expect(page.getByRole("alert")).toContainText(
    "UNKNOWN — live fetch and snapshot both failed",
  );
  await expect(page.getByTestId("story-card")).toHaveCount(0);
  await expect(page.getByText("0 delivered")).toHaveCount(0);
});

test("the board polls every 10 minutes and falls back to the snapshot when a poll fails", async ({
  page,
  context,
}) => {
  await page.clock.install();
  let failing = false;
  const githubUrls: string[] = [];
  page.on("request", (request) => {
    if (request.url().includes("api.github.com")) githubUrls.push(request.url());
  });
  const story = {
    number: 42,
    title: "TD-22 live poll story",
    state: "open",
    labels: [{ name: "story" }, { name: "lane: Platform" }, { name: "agent: edge" }],
    assignees: [],
    html_url: "https://github.com/veeresh-bikkaneti/Meridian/issues/42",
    created_at: "2026-12-01T00:00:00Z",
    updated_at: "2026-12-01T00:00:00Z",
    closed_at: null,
    milestone: null,
    body: "",
  };
  await context.route(/api\.github\.com\/repos\/[^/]+\/[^/]+\/issues\?/, async (route) =>
    failing
      ? route.fulfill({ status: 500, contentType: "application/json", body: "{}" })
      : route.fulfill({ status: 200, contentType: "application/json", body: JSON.stringify([story]) }),
  );
  await context.route(/api\.github\.com\/repos\/[^/]+\/[^/]+\/pulls\?/, async (route) =>
    route.fulfill({ status: 200, contentType: "application/json", body: "[]" }),
  );

  const live = page.getByRole("heading", { name: "#42 TD-22 live poll story" });
  await page.setViewportSize({ width: 1280, height: 800 });
  await page.goto(KANBAN_URL);
  await expect(live).toBeVisible();
  await expect(page.getByText(/Live · fetched \d{2}:\d{2}/)).toBeVisible();
  const firstRound = githubUrls.length;
  expect(firstRound).toBe(2);

  await page.clock.fastForward(10 * 60_000);
  await expect.poll(() => githubUrls.length).toBe(firstRound + 2);
  await expect(live).toBeVisible();

  failing = true;
  await page.clock.fastForward(10 * 60_000);
  await expect(page.getByRole("status").filter({ hasText: "showing the build snapshot" })).toContainText(
    `showing the build snapshot from ${SNAPSHOT.fetchedAt}`,
  );
  await expect(live).toHaveCount(0);
  await expect(page.getByTestId("story-card")).toHaveCount(STORIES.length);
  expect(githubUrls.length).toBe(firstRound + 3);
});
