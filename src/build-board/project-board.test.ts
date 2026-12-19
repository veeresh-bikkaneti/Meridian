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

test("every agent filter button switches to stories that agent has a task in", () => {
  const agents = [...agentRegistry(snap.stories), "unassigned"];
  assert.ok(agents.includes("edge") && agents.includes("opera"));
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
