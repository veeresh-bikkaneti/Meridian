import { test, expect } from "playwright/test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { serveBuiltArtifact } from "./helpers";
import {
  boardCensus,
  deriveBoardItems,
  freeToClaim,
  unledgeredCards,
  type Snapshot,
} from "../../src/build-board/kanban-data.ts";
import { selectVisibleExtras } from "../../src/build-board/live-extras.ts";

/** Counts come from the ledger file itself, never retyped literals. */
const SNAPSHOT = JSON.parse(
  readFileSync("src/build-board/kanban.json", "utf8"),
) as Snapshot;

/**
 * /kanban — the build board. GitHub is the source of truth when
 * the public API answers. api.github.com is aborted by default,
 * so the snapshot tests run the offline path: kanban.json under
 * "Offline snapshot from <asOf>". The live tests serve both
 * GitHub endpoints with page.route and never reach the real API.
 */
test.setTimeout(180_000);

const KANBAN_URL = "http://127.0.0.1:4123/Meridian/kanban";

/** Exact expectations derived from the raw ledger file, never
 * from the projection under test. */
const SUB_BY_ID = new Map(SNAPSHOT.subtasks.map((sub) => [sub.id, sub]));
const REGISTRY = new Set<string>();
for (const story of SNAPSHOT.stories) {
  const m = /^([a-z]+)-(?:builds|reviews)$/.exec(story.id);
  if (m) REGISTRY.add(m[1]);
}
for (const sub of SNAPSHOT.subtasks) {
  const owner = (sub.owner ?? "").trim().toLowerCase();
  if (/^[a-z]+$/.test(owner) && !["unassigned", "agent", "veeresh"].includes(owner)) {
    REGISTRY.add(owner);
  }
}
const assigneeOfRaw = (owner: string | null | undefined) => {
  const key = (owner ?? "").trim().toLowerCase();
  return REGISTRY.has(key) ? key : "unassigned";
};
const expectedAgentNums = (agent: string) =>
  SNAPSHOT.stories
    .filter((story) =>
      story.subtasks.length === 0
        ? agent === "unassigned"
        : story.subtasks.some((id) => assigneeOfRaw(SUB_BY_ID.get(id)?.owner) === agent),
    )
    .map((story) => story.num)
    .sort();
const expectedBlockedNums = SNAPSHOT.stories
  .filter((story) =>
    story.subtasks.some((id) => {
      const sub = SUB_BY_ID.get(id);
      return sub && (sub.col === "Blocked" || sub.blockedBy);
    }),
  )
  .map((story) => story.num)
  .sort();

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
  // The flags, for this spec only: the shipped flags.json verbatim
  // plus buildKanban on — and pwaUpdateToast off, so no service
  // worker registers: the viewport test navigates repeatedly in
  // one context, and a SW-controlled navigation is not a
  // navigation request, so the shell fulfilment above would miss
  // it and the artifact server would answer its raw 404.
  // Registered last, so this wins dispatch over the hermetic
  // default serveBuiltArtifact installed.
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
  await expect(page.locator(".kb-story").first()).toBeVisible();
  await expect(page.locator(".kb-story")).toHaveCount(SNAPSHOT.stories.length);
}

/** Expand every story card on the board. */
async function expandAllStories(page: import("playwright/test").Page) {
  await page.locator(".kb-project-tasks > summary").evaluateAll((summaries) => {
    for (const summary of summaries) (summary as HTMLElement).click();
  });
  await expect(page.locator(".kb-sub").first()).toBeVisible();
}

test("no page-level horizontal overflow and every story card at five viewports", async ({
  page,
}) => {
  for (const viewport of [
    { width: 320, height: 568 },
    { width: 390, height: 844 },
    { width: 768, height: 1024 },
    { width: 1024, height: 768 },
    { width: 1280, height: 800 },
  ]) {
    await page.setViewportSize(viewport);
    await openKanban(page);
    await expect(page.getByRole("heading", { name: "Build board" })).toBeVisible();
    // ONE board, one vocabulary: four state columns, no legacy
    // Backlog/Blocked/In progress/In review/Done board below.
    await expect(page.locator(".kb-project")).toHaveCount(1);
    await expect(page.locator(".kb-col[data-col]")).toHaveCount(0);
    await expect(page.locator(".kb-project-col")).toHaveCount(4);
    for (const state of ["New", "Active", "Resolved", "Closed"]) {
      await expect(page.locator(`.kb-project-col[data-state="${state}"]`)).toHaveCount(1);
    }
    // The board scrolls inside its own container; the page never
    // scrolls sideways, at any width. Story numbers are on the
    // cards; expanding shows every subtask number too.
    const overflow = await page.evaluate(() => ({
      scrollWidth: document.documentElement.scrollWidth,
      innerWidth: window.innerWidth,
    }));
    expect(overflow.scrollWidth).toBeLessThanOrEqual(overflow.innerWidth);
    await expect(page.locator(".kb-story").getByText("TD-01", { exact: true })).toBeVisible();
    await expandAllStories(page);
    await expect(page.locator(".kb-story").getByText("TD-01.1", { exact: true })).toBeVisible();
    // Every story/task number exactly once — no duplicated board.
    await expect(page.locator(".kb-num")).toHaveCount(
      SNAPSHOT.stories.length + SNAPSHOT.subtasks.length,
    );
    const expanded = await page.evaluate(() => ({
      scrollWidth: document.documentElement.scrollWidth,
      innerWidth: window.innerWidth,
    }));
    expect(expanded.scrollWidth).toBeLessThanOrEqual(expanded.innerWidth);
  }
  // The real shell, not a mock frame: the shared header + footer.
  await expect(page.locator("header").first()).toBeVisible();
  await expect(page.locator("footer").first()).toBeVisible();
});

test("project management board: all stories default, every filter button switches", async ({
  page,
}) => {
  await page.setViewportSize({ width: 1280, height: 800 });
  await openKanban(page);
  const panel = page.locator(".kb-project");
  await expect(panel.getByRole("heading", { name: "Project management board" })).toBeVisible();
  await expect(panel.locator(".kb-project-card")).toHaveCount(SNAPSHOT.stories.length);
  // No agent swimlanes anywhere on the page.
  await expect(page.locator("[data-azure-seat], .kb-swimlane[data-seat]")).toHaveCount(0);
  const stateOf = (col: string) =>
    ({ Backlog: "New", Blocked: "Active", "In progress": "Active", "In review": "Resolved", Done: "Closed" })[col];
  for (const [label, state] of [
    ["New — backlog", "New"],
    ["Active — in progress", "Active"],
    ["Resolved — in review", "Resolved"],
    ["Closed — done", "Closed"],
  ] as const) {
    await panel.getByRole("button", { name: label, exact: true }).click();
    const expected = SNAPSHOT.stories.filter((story) => stateOf(story.rollup.col) === state).length;
    await expect(panel.locator(".kb-project-card")).toHaveCount(expected);
    await expect(panel.locator(`.kb-project-card:not([data-state="${state}"])`)).toHaveCount(0);
    await expect(panel.getByText(`Showing ${expected} of ${SNAPSHOT.stories.length} stories`)).toBeVisible();
  }
  await panel.getByRole("button", { name: "Blocked", exact: true }).click();
  const blockedCards = panel.locator(".kb-project-card");
  expect(expectedBlockedNums.length).toBeGreaterThan(0);
  await expect(blockedCards).toHaveCount(expectedBlockedNums.length);
  expect(
    (await blockedCards.evaluateAll((cards) =>
      cards.map((card) => card.getAttribute("data-story-num")),
    )).sort(),
  ).toEqual(expectedBlockedNums);
  for (let i = 0; i < (await blockedCards.count()); i += 1) {
    await expect(blockedCards.nth(i).locator(".kb-chip-blocked").first()).toBeVisible();
  }
  await panel.getByRole("button", { name: "All states", exact: true }).click();
  await expect(panel.locator(".kb-project-card")).toHaveCount(SNAPSHOT.stories.length);
  // Agent-button completeness: the expected labels come from
  // the raw ledger registry above, never from the DOM under
  // test — deleting any agent button must go red here.
  const expectedLabels = ["All agents", ...[...REGISTRY].sort(), "unassigned"];
  const agentButtons = panel.locator('[aria-label="Filter by agent"] button');
  expect(await agentButtons.allTextContents()).toEqual(expectedLabels);
  // Every agent button: only stories that agent has a task in.
  for (const label of expectedLabels.slice(1)) {
    await panel.getByRole("button", { name: label, exact: true }).click();
    const visible = panel.locator(".kb-project-card");
    const expected = expectedAgentNums(label);
    expect(expected.length, label).toBeGreaterThan(0);
    await expect(visible).toHaveCount(expected.length);
    expect(
      (await visible.evaluateAll((cards) =>
        cards.map((card) => card.getAttribute("data-story-num")),
      )).sort(),
      label,
    ).toEqual(expected);
    for (let i = 0; i < expected.length; i += 1) {
      await expect(visible.nth(i).locator(`[data-assignee="${label}"]`).first()).toBeVisible();
    }
  }
  await panel.getByRole("button", { name: "All agents", exact: true }).click();
  await expect(panel.locator(".kb-project-card")).toHaveCount(SNAPSHOT.stories.length);
  // State and agent compose in the DOM: Active + edge is the
  // exact intersection derived from the raw ledger.
  const activeEdge = SNAPSHOT.stories
    .filter(
      (story) =>
        stateOf(story.rollup.col) === "Active" && expectedAgentNums("edge").includes(story.num),
    )
    .map((story) => story.num)
    .sort();
  expect(activeEdge.length).toBeGreaterThan(0);
  expect(activeEdge.length).toBeLessThan(expectedAgentNums("edge").length);
  await panel.getByRole("button", { name: "Active — in progress", exact: true }).click();
  await panel.getByRole("button", { name: "edge", exact: true }).click();
  const composed = panel.locator(".kb-project-card");
  await expect(composed).toHaveCount(activeEdge.length);
  expect(
    (await composed.evaluateAll((cards) =>
      cards.map((card) => card.getAttribute("data-story-num")),
    )).sort(),
  ).toEqual(activeEdge);
  await expect(
    panel.getByText(`Showing ${activeEdge.length} of ${SNAPSHOT.stories.length} stories`),
  ).toBeVisible();
  await panel.getByRole("button", { name: "All states", exact: true }).click();
  await panel.getByRole("button", { name: "All agents", exact: true }).click();
  await expect(panel.locator(".kb-project-card")).toHaveCount(SNAPSHOT.stories.length);
  // Dashboard numbers in the DOM match the raw ledger rollups.
  const stateCounts = { New: 0, Active: 0, Resolved: 0, Closed: 0 } as Record<string, number>;
  for (const story of SNAPSHOT.stories) stateCounts[stateOf(story.rollup.col) as string] += 1;
  for (const state of ["New", "Active", "Resolved", "Closed"]) {
    await expect(panel.locator(`[data-dash="stories-${state}"]`)).toHaveText(
      String(stateCounts[state]),
    );
  }
  await expect(panel.locator('[data-dash="remaining"]')).toHaveText(
    String(SNAPSHOT.stories.length - stateCounts.Closed),
  );
  await expect(panel.locator('[data-dash="progression"]')).toHaveText(
    `${Math.round((stateCounts.Closed / SNAPSHOT.stories.length) * 100)}%`,
  );
  // Blocked, burndown and the task proxies in the DOM, each
  // derived from raw ledger columns, not the projection.
  await expect(panel.locator('[data-dash="blocked"]')).toHaveText(
    String(expectedBlockedNums.length),
  );
  const taskCounts = { New: 0, Active: 0, Resolved: 0, Closed: 0 } as Record<string, number>;
  for (const sub of SNAPSHOT.subtasks) taskCounts[stateOf(sub.col) as string] += 1;
  await expect(panel.locator('[data-dash="burndown"]')).toHaveText(
    String(SNAPSHOT.subtasks.length - taskCounts.Closed),
  );
  let running = 0;
  const cumulative = ["New", "Active", "Resolved", "Closed"].map((state) => {
    running += taskCounts[state];
    return running;
  });
  await expect(panel.locator('[data-dash="cumulative"]')).toHaveText(cumulative.join(" → "));
  const started = SNAPSHOT.subtasks.length - taskCounts.New;
  await expect(panel.locator('[data-dash="cycle"]')).toHaveText(
    `${Math.round((taskCounts.Closed / started) * 100)}%`,
  );
  await expect(panel.locator('[data-dash="lead"]')).toHaveText(
    `${Math.round((taskCounts.Closed / SNAPSHOT.subtasks.length) * 100)}%`,
  );
  // Filter buttons: 44px targets, text contrast at least
  // 4.5:1 — at desktop width and at 390px alike. The button
  // count is the state filters plus the expected agent labels
  // from the raw ledger, so a deleted button cannot shrink
  // the measured set.
  const measureButtons = () =>
    panel.locator(".kb-project-filters button").evaluateAll((buttons) =>
      buttons.map((button) => {
        const rect = button.getBoundingClientRect();
        const style = getComputedStyle(button);
        const parse = (value: string) =>
          (value.match(/[\d.]+/g) ?? []).slice(0, 3).map(Number);
        const lum = (rgb: number[]) => {
          const [r, g, b] = rgb.map((v) => {
            const c = v / 255;
            return c <= 0.03928 ? c / 12.92 : Math.pow((c + 0.055) / 1.055, 2.4);
          });
          return 0.2126 * r + 0.7152 * g + 0.0722 * b;
        };
        let bg = parse(style.backgroundColor);
        if (style.backgroundColor.includes("rgba") && style.backgroundColor.endsWith(", 0)")) {
          bg = parse(getComputedStyle(button.closest(".kb-seg") as Element).backgroundColor);
        }
        const [hi, lo] = [lum(parse(style.color)), lum(bg)].sort((a, b) => b - a);
        return {
          label: button.textContent?.trim(),
          width: rect.width,
          height: rect.height,
          contrast: (hi + 0.05) / (lo + 0.05),
        };
      }),
    );
  for (const viewport of [
    { width: 1280, height: 800 },
    { width: 390, height: 844 },
  ]) {
    await page.setViewportSize(viewport);
    const buttonProof = await measureButtons();
    expect(buttonProof.length, `${viewport.width}px`).toBe(6 + expectedLabels.length);
    for (const proof of buttonProof) {
      expect(proof.width, `${viewport.width}px ${proof.label}`).toBeGreaterThanOrEqual(44);
      expect(proof.height, `${viewport.width}px ${proof.label}`).toBeGreaterThanOrEqual(44);
      expect(proof.contrast, `${viewport.width}px ${proof.label}`).toBeGreaterThanOrEqual(4.5);
    }
  }
  await page.setViewportSize({ width: 1280, height: 800 });
  // Story expands to tasks with their own assignees.
  const td22 = panel.locator('[data-story-num="TD-22"]');
  await td22.locator("summary").first().click();
  await expect(td22.locator('[data-task-num="TD-22.4"]')).toContainText("edge");
});

test("pending live check shows skeleton cards, never a blank board", async ({
  page,
  context,
}) => {
  // Hold the GitHub check open: the board stays in pending
  // mode, which must render skeleton cards with aria-busy —
  // not the panel, not blank. Releasing the check (abort,
  // the offline path) swaps in the snapshot stories.
  let release!: () => void;
  const held = new Promise<void>((resolve) => {
    release = resolve;
  });
  await context.route("https://api.github.com/**", async (route) => {
    await held;
    return route.abort();
  });
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto(KANBAN_URL);
  const loading = page.locator('section[aria-label="Loading stories"]');
  await expect(loading).toBeVisible();
  await expect(loading).toHaveAttribute("aria-busy", "true");
  await expect(loading.locator(".kb-skeleton-card")).toHaveCount(3);
  await expect(page.locator(".kb-project")).toHaveCount(0);
  release();
  await expect(page.locator(".kb-story")).toHaveCount(SNAPSHOT.stories.length);
  await expect(loading).toHaveCount(0);
});

test("a story that is not in the snapshot appears from the API alone, within the request budget", async ({
  page,
  context,
}) => {
  const githubUrls: string[] = [];
  page.on("request", (request) => {
    if (request.url().includes("api.github.com")) githubUrls.push(request.url());
  });
  // TD-08.7 deep tier, exercised with fixtures: page 1 is full
  // (100 rows), so one deep page is read; page 2 is short, so
  // paging stops. The budget for this first load is 3 calls:
  // pulls page 1 + pulls page 2 + branches. The 5-page cap is
  // pinned in the unit tests, not here.
  const pullsPage = (start: number, count: number) =>
    Array.from({ length: count }, (_, i) => ({
      number: start + i,
      state: "open",
      draft: false,
      merged_at: null,
      title: "feat: FW-99.9 not in the ledger",
      head: { ref: "feat/fw-99.9-lighthouse" },
      labels: [{ name: "C:Atlas" }],
    }));
  await context.route(/api\.github\.com\/repos\/[^/]+\/[^/]+\/pulls\?/, async (route) => {
    const url = route.request().url();
    const body = /[?&]page=/.test(url) ? pullsPage(9200, 3) : pullsPage(9001, 100);
    if (/[?&]page=/.test(url)) {
      // One open pull mentions #590, so that bug is In progress;
      // #478 has no open pull and stays Backlog. The title keeps
      // the "not in the ledger" text the card assertion looks for.
      body[0] = {
        ...body[0],
        title: "feat: FW-99.9 not in the ledger, refs #590",
      };
    }
    return route.fulfill({
      status: 200,
      contentType: "application/json",
      body: JSON.stringify(body),
    });
  });
  await context.route(/api\.github\.com\/repos\/[^/]+\/[^/]+\/issues\?/, async (route) =>
    route.fulfill({
      status: 200,
      contentType: "application/json",
      body: JSON.stringify([
        {
          number: 590,
          state: "open",
          title: "Narration silent on the phone",
          html_url: "https://github.com/veeresh-bikkaneti/Meridian/issues/590",
          labels: [{ name: "bug" }],
        },
        {
          number: 478,
          state: "open",
          title: "Ledger-linked bug still gets its own card",
          html_url: "https://github.com/veeresh-bikkaneti/Meridian/issues/478",
          labels: [{ name: "bug" }],
        },
        {
          number: 9999,
          state: "open",
          title: "A pull request, not an issue",
          html_url: "https://github.com/veeresh-bikkaneti/Meridian/pull/9999",
          pull_request: { url: "https://api.github.com/repos/veeresh-bikkaneti/Meridian/pulls/9999" },
          labels: [{ name: "bug" }],
        },
      ]),
    }),
  );
  await context.route(/api\.github\.com\/repos\/[^/]+\/[^/]+\/branches(\?|$)/, async (route) =>
    route.fulfill({
      status: 200,
      contentType: "application/json",
      body: JSON.stringify([{ name: "chore/td-08.4-kanban-github-derived" }]),
    }),
  );

  await page.setViewportSize({ width: 1280, height: 800 });
  await page.goto(KANBAN_URL);
  const fresh = page.locator(".kb-story", { hasText: "FW-99.9" });
  await expect(fresh).toBeVisible();
  // humanTitle sentence-cases the raw pull title (BOARD-1).
  await expect(fresh).toContainText("Not in the ledger");
  await expect(fresh.locator('.kb-chip-seat[data-seat-tag="C:Atlas"]')).toHaveText("C:Atlas");
  // A branch with no pull is hidden, counted in the muted line (BOARD-1).
  await expect(page.locator(".kb-story", { hasText: "TD-08.4" })).toHaveCount(0);
  await expect(
    page.locator(".kb-hidden-note"),
  ).toContainText("1 branch without a pull request");
  await expect(page.locator(".kb-stamp")).toHaveText(/Live · fetched \d{2}:\d{2}/);
  // Ledger stories render in live mode, with columns derived
  // from GitHub. TD-01 has no live evidence, so its filed Done
  // subtask falls back to Backlog ("not verified live") and the
  // story sits in Backlog. Every ledger story plus the one
  // shown GitHub-only card (FW-99.9) renders; the branch-only
  // TD-08.4 card is hidden and counted instead.
  await expect(page.locator(".kb-story")).toHaveCount(SNAPSHOT.stories.length + 1);
  const td01Num = page.locator('section.kb-project-col[data-state="New"] .kb-story .kb-num', {
    hasText: /^TD-01$/,
  });
  await expect(td01Num).toBeVisible();
  // TD-01.1 is a subtask row inside the collapsed TD-01 story,
  // not a top-level card.
  await expect(page.locator(".kb-story").getByText("TD-01.1", { exact: true })).toBeHidden();
  // Both open bugs appear as bug cards, including #478, which the
  // ledger already links; the pull row in the issues payload does not.
  await expect(page.locator(".kb-bug")).toHaveCount(2);
  const bug590 = page.locator('.kb-bug[data-bug-id="590"]');
  await expect(bug590).toBeVisible();
  await expect(bug590.locator(".kb-chip-bug")).toHaveText("Bug");
  await expect(bug590.locator('a[href*="/issues/590"]')).toBeVisible();
  await expect(
    page.locator('section.kb-project-col[data-state="Active"] .kb-bug[data-bug-id="590"]'),
  ).toBeVisible();
  await expect(
    page.locator('section.kb-project-col[data-state="New"] .kb-bug[data-bug-id="478"]'),
  ).toBeVisible();
  await expect(page.locator(".kb-count-note", { hasText: "open bugs" })).toContainText(
    "2 open bugs",
  );
  await expect.poll(() => githubUrls.length).toBe(4);
  expect(githubUrls.filter((url) => /\/pulls\/\d+/.test(url))).toEqual([]);
  const pages = githubUrls.flatMap((url) => /[?&]page=(\d+)/.exec(url)?.[1] ?? []);
  expect(pages).toEqual(["2"]);
});

test("backfilled numbers show live, genuine unknowns stay Unnumbered, counts are a census", async ({
  page,
  context,
}) => {
  await context.route(/api\.github\.com\/repos\/[^/]+\/[^/]+\/pulls\?/, async (route) =>
    route.fulfill({
      status: 200,
      contentType: "application/json",
      body: JSON.stringify([
        {
          number: 571,
          state: "closed",
          draft: false,
          merged_at: "2026-11-23T17:00:00Z",
          title: "Phase 1 Part B: game-app onto the storage port",
          head: { ref: "phase1/ports-part-b" },
          labels: [],
        },
        {
          number: 614,
          state: "open",
          draft: true,
          merged_at: null,
          title: "chore: drop the baselined shims",
          head: { ref: "chore/td-10.1-drop-baselined-shims" },
          labels: [],
        },
        {
          number: 616,
          state: "closed",
          draft: false,
          merged_at: "2026-11-24T15:00:00Z",
          title: "test(e2e): settle the boot splash before the credits-link click",
          head: { ref: "vibe/credits-link-dup-700c6b" },
          labels: [],
        },
      ]),
    }),
  );
  await context.route(/api\.github\.com\/repos\/[^/]+\/[^/]+\/branches(\?|$)/, async (route) =>
    route.fulfill({ status: 200, contentType: "application/json", body: JSON.stringify([]) }),
  );
  await context.route(/api\.github\.com\/repos\/[^/]+\/[^/]+\/issues\?/, async (route) =>
    route.fulfill({ status: 200, contentType: "application/json", body: JSON.stringify([]) }),
  );

  await page.setViewportSize({ width: 1280, height: 800 });
  await page.goto(KANBAN_URL);
  await expect(page.locator(".kb-stamp")).toHaveText(/Live · fetched \d{2}:\d{2}/);

  // The backfill map keys #571 as TD-02.5 even though neither
  // its title nor its branch carries the number. TD-02.5 is a
  // ledger subtask, so its card folds into the TD-02 story:
  // expanding the story shows the row with the #571 chip, and
  // no top-level card carries the id.
  await expect(page.locator('[data-story-id="TD-02.5"]')).toHaveCount(0);
  await page.locator('[data-story-num="TD-02"] summary').first().click();
  const td025 = page.locator(".kb-subs li", { hasText: "TD-02.5" });
  await expect(td025).toBeVisible();
  await expect(td025.locator('a[href*="/pull/571"]')).toBeVisible();
  // The map also wins over #614's head.ref, which names TD-10.1.
  // TD-10.5 is not a ledger subtask, so it stays a card.
  await expect(page.locator(".kb-story", { hasText: "TD-10.5" })).toBeVisible();
  await expect(page.locator('[data-story-num="TD-10.1"]')).toHaveCount(0);
  // #616 has no determinable number: it stays under Unnumbered.
  const unknown = page.locator(".kb-story", { hasText: "credits-link click" });
  await expect(unknown).toBeVisible();
  await expect(unknown).toHaveAttribute("data-group", "Unnumbered");
  await expect(page.locator(".kb-group", { hasText: "Unnumbered" }).first()).toBeVisible();

  // The lane counts are the census (ledger + map + shown
  // extras), computed here from the same data the page reads.
  const fixturePulls = new Map([
    [571, { state: "closed" as const, draft: false, merged: true, title: "Phase 1 Part B: game-app onto the storage port", headRef: "phase1/ports-part-b", labels: [] }],
    [614, { state: "open" as const, draft: true, merged: false, title: "chore: drop the baselined shims", headRef: "chore/td-10.1-drop-baselined-shims", labels: [] }],
    [616, { state: "closed" as const, draft: false, merged: true, title: "test(e2e): settle the boot splash before the credits-link click", headRef: "vibe/credits-link-dup-700c6b", labels: [] }],
  ]);
  const shown = selectVisibleExtras(
    unledgeredCards(deriveBoardItems(fixturePulls, new Set(), SNAPSHOT), SNAPSHOT.subtasks),
  ).shown;
  const census = boardCensus(SNAPSHOT, shown);
  await expect(
    page.getByRole("button", {
      name: new RegExp(`${census.all.stories} stories, ${census.all.tasks} tasks`),
    }),
  ).toBeVisible();

  const tab = (label: string) =>
    page.getByRole("group", { name: "Work lane" }).getByRole("button", { name: label });
  const laneTab = (label: string, lane: "tech-debt" | "architecture" | "product") =>
    `${label} · ${census[lane].stories} stories, ${census[lane].tasks} tasks`;
  await expect(tab(laneTab("Tech debt", "tech-debt"))).toBeVisible();
  await expect(tab(laneTab("Architecture", "architecture"))).toBeVisible();
  await expect(tab(laneTab("Product", "product"))).toBeVisible();
  const numberedCards = page.locator('.kb-story[data-group="numbered"]');
  await tab(laneTab("Tech debt", "tech-debt")).click();
  await expect(numberedCards).toHaveCount(1);
  await expect(numberedCards.and(page.locator('[data-lane="tech-debt"]'))).toHaveCount(1);
  await expect(page.locator(".kb-story", { hasText: "TD-10.5" })).toBeVisible();
  await tab(laneTab("Architecture", "architecture")).click();
  // TD-02.5 folded into its story, so no numbered card remains
  // on this lane; the TD-02 story itself is still here.
  await expect(numberedCards).toHaveCount(0);
  await expect(page.locator(".kb-story .kb-num", { hasText: /^TD-02$/ })).toBeVisible();
  await tab(laneTab("Product", "product")).click();
  await expect(numberedCards).toHaveCount(0);
  await expect(
    page.getByText("Counts include the checked-in ledger plus the last 500 updated PRs"),
  ).toBeVisible();
});

test("a 403 shows the offline snapshot banner", async ({ page, context }) => {
  await context.route(/api\.github\.com\/.*/, async (route) =>
    route.fulfill({
      status: 403,
      contentType: "application/json",
      body: JSON.stringify({ message: "rate limit" }),
    }),
  );
  await page.setViewportSize({ width: 1280, height: 800 });
  await page.goto(KANBAN_URL);
  await expect(page.locator(".kb-stamp")).toHaveText(
    new RegExp(`Offline snapshot from ${SNAPSHOT.asOf}`),
  );
  await expect(page.locator(".kb-story")).toHaveCount(SNAPSHOT.stories.length);
});

test("falls back to the snapshot, labelled, when the live check cannot complete", async ({
  page,
}) => {
  await page.setViewportSize({ width: 1280, height: 800 });
  let githubCalled = false;
  page.on("request", (r) => {
    if (r.url().includes("api.github.com")) githubCalled = true;
  });
  await openKanban(page);

  // The stamp never claims liveness: it names the snapshot,
  // whichever snapshot stage is showing.
  await expect(page.locator(".kb-stamp")).toHaveText(/snapshot (from|·)/);
  await expect(page.locator(".kb-story")).toHaveCount(SNAPSHOT.stories.length);
  // The overlay DID try — fallback honesty, not absence of the feed.
  await expect.poll(() => githubCalled).toBe(true);
});

test("free to claim marks exactly the free subtasks", async ({ page }) => {
  await page.setViewportSize({ width: 1280, height: 800 });
  await openKanban(page);

  await page.getByRole("button", { name: /Free to claim/ }).click();

  // Free-to-claim mode shows the stories that hold a free
  // subtask, auto-expanded, each free subtask badged.
  const free = freeToClaim(SNAPSHOT.subtasks).length;
  await expect(page.locator(".kb-chip-free")).toHaveCount(free);
  await expect(page.locator(".kb-sub-free")).toHaveCount(free);
});

test("the board polls every 5 minutes while visible and keeps the last good state when a poll fails (TD-08.7)", async ({
  page,
  context,
}) => {
  await page.clock.install();
  let failing = false;
  const githubUrls: string[] = [];
  page.on("request", (request) => {
    if (request.url().includes("api.github.com")) githubUrls.push(request.url());
  });
  const answer = (body: unknown) => async (route: import("@playwright/test").Route) =>
    failing
      ? route.fulfill({ status: 500, contentType: "application/json", body: "{}" })
      : route.fulfill({ status: 200, contentType: "application/json", body: JSON.stringify(body) });
  await context.route(/api\.github\.com\/repos\/[^/]+\/[^/]+\/pulls\?/, answer([]));
  await context.route(
    /api\.github\.com\/repos\/[^/]+\/[^/]+\/branches(\?|$)/,
    answer([{ name: "chore/td-08.4-kanban-github-derived" }]),
  );
  await context.route(/api\.github\.com\/repos\/[^/]+\/[^/]+\/issues\?/, answer([]));

  await page.setViewportSize({ width: 1280, height: 800 });
  await page.goto(KANBAN_URL);
  await expect(page.locator(".kb-stamp")).toHaveText(/Live · fetched \d{2}:\d{2}/);
  const firstRound = githubUrls.length;
  assert.equal(firstRound, 3, githubUrls.join("\n"));

  // Five minutes on, visible, healthy: one steady-state round
  // makes exactly 3 calls (pulls + branches + issues).
  await page.clock.fastForward(5 * 60_000);
  await expect.poll(() => githubUrls.length).toBe(firstRound + 3);
  await expect(page.locator(".kb-stamp")).toHaveText(/Live · fetched \d{2}:\d{2}/);

  // Five minutes on, visible: the tick refetches. The pulls
  // call fails first, so the failed round costs exactly one
  // call and the whole check fails; the board keeps the last
  // good live state with a stale stamp instead of flipping to
  // the offline snapshot.
  failing = true;
  await page.clock.fastForward(5 * 60_000);
  await expect(page.locator(".kb-stamp")).toContainText("last check failed");
  await expect.poll(() => githubUrls.length).toBe(firstRound + 4);
  await expect(page.locator(".kb-story").first()).toBeVisible();

  // Five minutes on, hidden: no round at all.
  await page.evaluate(() => {
    Object.defineProperty(document, "visibilityState", {
      get: () => "hidden",
      configurable: true,
    });
    document.dispatchEvent(new Event("visibilitychange"));
  });
  await page.clock.fastForward(5 * 60_000);
  await page.waitForTimeout(50);
  assert.equal(githubUrls.length, firstRound + 4);

  // Visible again: the visibility re-check refetches at once,
  // and the next 5-minute tick refetches again — one failed
  // pulls call each.
  await page.evaluate(() => {
    Object.defineProperty(document, "visibilityState", {
      get: () => "visible",
      configurable: true,
    });
    document.dispatchEvent(new Event("visibilitychange"));
  });
  await expect.poll(() => githubUrls.length).toBe(firstRound + 5);
  await page.clock.fastForward(5 * 60_000);
  await expect.poll(() => githubUrls.length).toBe(firstRound + 6);
});

test("the composer-lines gauge shows the published count, and a dash when unpublished", async ({
  page,
}) => {
  const publishedPath = "dist/client/build-board.json";
  const published = JSON.parse(readFileSync(publishedPath, "utf8")) as {
    gauges: { gameAppLines: { now: number } };
  };
  const composer = readFileSync("src/routes/-game-app.tsx", "utf8");
  let newlines = 0;
  for (const ch of composer) if (ch === "\n") newlines += 1;
  expect(published.gauges.gameAppLines.now).toBe(newlines);

  await page.route("**/build-board.json*", async (route) => {
    await route.fulfill({
      status: 200,
      contentType: "application/json",
      body: readFileSync(publishedPath, "utf8"),
    });
  });
  await openKanban(page);
  await expect(page.locator(".kb-gauge")).toHaveCount(4);
  const gauge = page.locator(".kb-gauge").filter({
    has: page.locator(".kb-gauge-name", { hasText: /^Composer lines$/ }),
  });
  await expect(gauge).toHaveCount(1);
  await expect(gauge.locator(".kb-gauge-now")).toHaveText(String(published.gauges.gameAppLines.now));
  await expect(gauge).toContainText("target 800");

  await page.unroute("**/build-board.json*");
  await page.route("**/build-board.json*", async (route) => {
    await route.fulfill({ status: 404, body: "missing" });
  });
  await openKanban(page);
  const fallback = page.locator(".kb-gauge").filter({
    has: page.locator(".kb-gauge-name", { hasText: /^Composer lines$/ }),
  });
  await expect(fallback.locator(".kb-gauge-now")).toHaveText("—");
  await expect(fallback).toContainText("not measured in this copy");
});

