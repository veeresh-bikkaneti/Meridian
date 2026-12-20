import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import test from "node:test";
import {
  agentRegistry,
  assigneeOf,
  BOARD_STATES,
  boardStateOf,
  dashboard,
  evaluateMove,
  filterStories,
  reconcile,
  storyCards,
  storyDashboard,
  taskCards,
  workLaneOf,
  type StateFilter,
  type TaskCard,
} from "./project-board.ts";
import { loadSnapshot } from "./kanban-data.ts";
import snapshotJson from "./kanban.json" with { type: "json" };

const snap = loadSnapshot(snapshotJson);
const cards = taskCards(snap.stories, snap.subtasks);
const stories = storyCards(snap.stories, snap.subtasks);

test("every ledger column maps to a board state, Blocked as a tag", () => {
  assert.deepEqual(boardStateOf("Backlog"), { state: "New", blocked: false });
  assert.deepEqual(boardStateOf("Blocked"), { state: "Active", blocked: true });
  assert.deepEqual(boardStateOf("In progress"), { state: "Active", blocked: false });
  assert.deepEqual(boardStateOf("In review"), { state: "Resolved", blocked: false });
  assert.deepEqual(boardStateOf("Done"), { state: "Closed", blocked: false });
});

test("reconcile: no story or task is lost in the projection", () => {
  const r = reconcile(snap.stories, snap.subtasks, cards);
  assert.equal(r.stories, snap.stories.length);
  assert.equal(r.tasks, r.projected);
  assert.deepEqual(r.lost, []);
});

test("default view is every story once, assignees on the card, no agent grouping", () => {
  const visible = filterStories(stories, "all", "all");
  assert.equal(visible.length, snap.stories.length);
  assert.deepEqual(
    visible.map((s) => s.num),
    snap.stories.map((s) => s.num),
  );
  for (const story of visible) {
    assert.ok(story.assignees.length > 0, `${story.num} shows an assignee`);
    assert.deepEqual(
      story.assignees,
      [...new Set(story.tasks.map((t) => t.assignee))],
      `${story.num} assignees are its task owners`,
    );
  }
  const claim = visible.find((s) => s.num === "TD-22");
  assert.ok(claim?.tasks.some((t) => t.num === "TD-22.4" && t.assignee === "edge"));
  assert.equal(claim?.state, "Active", "TD-22 has an In progress task, story is Active");
});

test("every state filter button switches to exactly that column", () => {
  for (const state of BOARD_STATES) {
    const visible = filterStories(stories, state, "all");
    assert.ok(visible.every((s) => s.state === state), state);
    assert.equal(visible.length, stories.filter((s) => s.state === state).length, state);
  }
  const blocked = filterStories(stories, "Blocked", "all");
  assert.ok(blocked.every((s) => s.blocked));
  assert.equal(blocked.length, stories.filter((s) => s.blocked).length);
  const filters: StateFilter[] = ["all", ...BOARD_STATES, "Blocked"];
  const panel = readFileSync(new URL("./project-panel.tsx", import.meta.url), "utf8");
  for (const label of ["All states", "All agents", "Blocked"]) assert.match(panel, new RegExp(label));
  assert.equal(filters.length, 6);
});

test("agent registry matches the raw ledger, derived independently", () => {
  // Expected set from the raw JSON, never from agentRegistry:
  // a registry that drops an agent must go red here, and the
  // e2e asserts the rendered buttons equal this same set.
  const raw = snapshotJson as {
    stories: { id: string }[];
    subtasks: { owner: string | null }[];
  };
  const expected = new Set<string>();
  for (const story of raw.stories) {
    const m = /^([a-z]+)-(?:builds|reviews)$/.exec(story.id);
    if (m) expected.add(m[1]);
  }
  for (const sub of raw.subtasks) {
    const owner = (sub.owner ?? "").trim().toLowerCase();
    if (/^[a-z]+$/.test(owner) && !["unassigned", "agent", "veeresh"].includes(owner)) {
      expected.add(owner);
    }
  }
  assert.ok(expected.size > 0, "raw ledger names agents");
  assert.deepEqual(agentRegistry(snap.stories, snap.subtasks), [...expected].sort());
});

test("every agent filter button switches to stories that agent has a task in", () => {
  const agents = [...agentRegistry(snap.stories, snap.subtasks), "unassigned"];
  for (const agent of agents) {
    const visible = filterStories(stories, "all", agent);
    assert.ok(visible.every((s) => s.assignees.includes(agent)), agent);
    assert.equal(
      visible.length,
      stories.filter((s) => s.assignees.includes(agent)).length,
      agent,
    );
  }
  // State and agent compose.
  const both = filterStories(stories, "Active", "edge");
  assert.ok(both.every((s) => s.state === "Active" && s.assignees.includes("edge")));
  assert.ok(both.some((s) => s.num === "TD-22"));
});

test("assigneeOf fails closed to unassigned for non-agent owners", () => {
  const registry = agentRegistry(snap.stories);
  assert.equal(assigneeOf("edge", registry), "edge");
  assert.equal(assigneeOf("Veeresh", registry), "unassigned");
  assert.equal(assigneeOf(null, registry), "unassigned");
  assert.equal(assigneeOf("agent (prompt 09)", registry), "unassigned");
});

test("work lanes: every approved lane is reachable, architecture beats game keywords", () => {
  const probe = (id: string, lane: string, title: string) =>
    workLaneOf({ id, lane, title } as Parameters<typeof workLaneOf>[0]);
  assert.equal(probe("x", "product", "Geo quiz"), "Game");
  assert.equal(probe("x", "product", "Journal movies"), "Journal");
  assert.equal(probe("x", "architecture", "Break the giant game screen"), "Platform");
  assert.equal(probe("x", "tech-debt", "Remove dead code"), "Debt");
  assert.equal(probe("x", "tech-debt", "Handover handbook"), "Docs");
  const archSplit = snap.stories.find((s) => s.id === "arch-split");
  assert.ok(archSplit);
  assert.equal(workLaneOf(archSplit), "Platform");
});

test("panel is the project management board, no old naming, proxies labelled", () => {
  const panel = readFileSync(new URL("./project-panel.tsx", import.meta.url), "utf8");
  assert.match(panel, /Project management board/);
  assert.doesNotMatch(panel, /azure/i);
  assert.doesNotMatch(panel, /swimlane.*seat|seat.*swimlane/i);
  assert.match(panel, /\{rec\.lost\.length\} lost/);
  assert.match(panel, /stories remaining to product delivered/);
  assert.match(panel, /task cycle completion \(proxy\)/);
  assert.match(panel, /task lead completion \(proxy\)/);
  assert.match(panel, /task cumulative by state \(snapshot proxy\)/);
  assert.match(panel, /Assignee: \{agent\}/);
});

test("story dashboard: progression and remaining partition all stories", () => {
  const d = storyDashboard(stories);
  assert.equal(d.total, snap.stories.length);
  assert.equal(Object.values(d.byState).reduce((a, b) => a + b, 0), d.total);
  assert.equal(d.delivered, d.byState.Closed);
  assert.equal(d.remaining, d.total - d.delivered);
  assert.equal(d.progressionPct, Math.round((d.delivered / d.total) * 100));
  for (const story of stories) {
    assert.match(story.composition, /Done|In progress|In review|Blocked|Backlog|no tasks/);
    if (story.blocked) assert.match(story.composition, /Blocked/);
  }
  // Empty story: Backlog, "no tasks", excluded from delivered counts.
  const empty = storyCards(
    [{ ...snap.stories[0], num: "TD-99", subtasks: [] }],
    [],
  )[0];
  assert.equal(empty.state, "New");
  assert.equal(empty.composition, "no tasks");
  assert.deepEqual(empty.assignees, ["unassigned"], "empty story shows unassigned chip");
  assert.deepEqual(
    filterStories([empty], "all", "unassigned").map((c) => c.num),
    ["TD-99"],
    "empty story is visible to the unassigned filter",
  );
  assert.equal(filterStories([empty], "all", "edge").length, 0);
  assert.equal(storyDashboard([empty]).delivered, 0);
  assert.equal(storyDashboard([empty]).remaining, 1);
  // A story is delivered only when completely Done.
  for (const story of stories.filter((s) => s.state === "Closed")) {
    assert.equal(story.done, story.total, story.num);
  }
});

test("task dashboard counts sum to the ledger and burndown excludes Closed", () => {
  const d = dashboard(cards);
  const sum = Object.values(d.byState).reduce((a, b) => a + b, 0);
  assert.equal(sum, d.total);
  assert.equal(d.burndownRemaining, d.total - d.byState.Closed);
  assert.equal(d.cumulativeFlow.at(-1)?.count, d.total);
});

const card = (over: Partial<TaskCard>): TaskCard => ({
  num: "TD-99.1",
  title: "probe",
  storyNum: "TD-99",
  workLane: "Debt",
  assignee: "edge",
  state: "New",
  blocked: false,
  hasPr: false,
  closesPr: false,
  ...over,
});

test("rules: claim, WIP, review gate and auto-close refuse by name", () => {
  assert.match(evaluateMove(card({ assignee: "unassigned" }), "Active", []).rule, /claim/);
  const full = Array.from({ length: 4 }, () => card({ state: "Active" }));
  assert.match(evaluateMove(card({}), "Active", full).rule, /WIP/);
  assert.match(evaluateMove(card({ state: "Active" }), "Resolved", []).rule, /review gate/);
  assert.match(evaluateMove(card({ state: "Resolved", hasPr: true }), "Closed", []).rule, /auto-close/);
  assert.equal(
    evaluateMove(card({ state: "Resolved", hasPr: true, closesPr: true }), "Closed", []).allowed,
    true,
  );
});


test("one board, one vocabulary, one filter system in the view", () => {
  const view = readFileSync(new URL("./kanban-view.tsx", import.meta.url), "utf8");
  assert.equal(view.match(/<ProjectPanel/g)?.length, 1, "exactly one board renders");
  assert.doesNotMatch(view, /DeskFilters|Swimlane|storyMatchesAgent/);
  assert.match(view, /aria-label="Work lane"/);
  assert.doesNotMatch(view, /data-col=/, "no legacy-vocabulary columns");
  // Pending check shows skeleton cards, never a blank board.
  assert.match(view, /mode === "pending"/);
  assert.match(view, /aria-label="Loading stories" aria-busy="true"/);
  assert.equal(view.match(/kb-skeleton-card(?![-\w])/g)?.length, 3, "three skeleton cards");
});

test("registry survives claim-story rename via task owners", () => {
  const renamed = snap.stories.map((s) => ({ ...s, id: `renamed-${s.id}` }));
  const registry = agentRegistry(renamed, snap.subtasks);
  for (const agent of ["chrome", "duckduck", "edge", "opera"]) {
    assert.ok(registry.includes(agent), `${agent} still registered from owners`);
  }
  assert.ok(!registry.includes("agent") && !registry.includes("veeresh"));
});

test("blockedBy is remaining blocked work in rollup and composition", () => {
  const story = { ...snap.stories[0], num: "TD-98", subtasks: ["probe-sub"] };
  const sub = {
    ...snap.subtasks[0],
    id: "probe-sub",
    num: "TD-98.1",
    story: story.id,
    col: "Done" as const,
    blockedBy: "waiting on a ruling",
  };
  const [card] = storyCards([story], [sub]);
  assert.equal(card.state, "Active", "Done + blockedBy sits Blocked (Active + tag), never Closed");
  assert.equal(card.blocked, true);
  assert.match(card.composition, /Blocked/);
  assert.equal(storyDashboard([card]).delivered, 0);
});

test("reconcile names duplicate numbers and orphan tasks", () => {
  const dup = { ...snap.subtasks[0] };
  const orphan = { ...snap.subtasks[1], id: "orphan-sub", num: "TD-97.1", story: "no-such-story" };
  const r = reconcile(snap.stories, [...snap.subtasks, dup, orphan], cards);
  assert.deepEqual(r.duplicates, [dup.num]);
  assert.ok(r.orphans.includes("TD-97.1"));
  const clean = reconcile(snap.stories, snap.subtasks, cards);
  assert.deepEqual(clean.duplicates, []);
  assert.deepEqual(clean.orphans, []);
});

test("agent and blocked exact sets match the raw ledger, not the projection", () => {
  const registry = new Set(agentRegistry(snap.stories, snap.subtasks));
  const ownerOf = (owner: string | null) => {
    const key = (owner ?? "").trim().toLowerCase();
    return registry.has(key) ? key : "unassigned";
  };
  const byId = new Map(snap.subtasks.map((s) => [s.id, s]));
  for (const agent of [...registry, "unassigned"]) {
    const expected = snap.stories
      .filter((story) =>
        story.subtasks.length === 0
          ? agent === "unassigned"
          : story.subtasks.some((id) => ownerOf(byId.get(id)?.owner ?? null) === agent),
      )
      .map((s) => s.num);
    assert.deepEqual(
      filterStories(stories, "all", agent).map((s) => s.num),
      expected,
      `exact story set for ${agent}`,
    );
  }
  const expectedBlocked = snap.stories
    .filter((story) =>
      story.subtasks.some((id) => {
        const sub = byId.get(id);
        return sub && (sub.col === "Blocked" || sub.blockedBy);
      }),
    )
    .map((s) => s.num);
  assert.ok(expectedBlocked.length > 0, "ledger has blocked stories");
  assert.deepEqual(
    filterStories(stories, "Blocked", "all").map((s) => s.num),
    expectedBlocked,
  );
});
