import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import test from "node:test";
import {
  azureCards,
  azureStateOf,
  dashboard,
  evaluateMove,
  reconcile,
  seatOf,
  seatRegistry,
  taskboard,
  workLaneOf,
  type AzureCard,
} from "./azure-board.ts";
import { loadSnapshot } from "./kanban-data.ts";
import snapshotJson from "./kanban.json" with { type: "json" };

const snap = loadSnapshot(snapshotJson);
const cards = azureCards(snap.stories, snap.subtasks);

test("every ledger column maps to an Azure state, Blocked as a tag", () => {
  assert.deepEqual(azureStateOf("Backlog"), { state: "New", blocked: false });
  assert.deepEqual(azureStateOf("Blocked"), { state: "Active", blocked: true });
  assert.deepEqual(azureStateOf("In progress"), { state: "Active", blocked: false });
  assert.deepEqual(azureStateOf("In review"), { state: "Resolved", blocked: false });
  assert.deepEqual(azureStateOf("Done"), { state: "Closed", blocked: false });
});

test("reconcile: no story or task is lost in the projection", () => {
  const r = reconcile(snap.stories, snap.subtasks, cards);
  assert.equal(r.stories, snap.stories.length);
  assert.equal(r.tasks, r.projected);
  assert.deepEqual(r.lost, []);
});

test("taskboard always renders every seat lane, offline data included", () => {
  const board = taskboard(cards, seatRegistry(snap.stories));
  assert.ok(board.has("edge") && board.has("chrome") && board.has("opera"));
  assert.equal([...board.keys()].at(-1), "unassigned");
  const edgeClosed = board.get("edge")?.get("Closed") ?? [];
  assert.ok(edgeClosed.some((c) => c.num === "TD-22.2"), "claim card sits in edge/Closed"); // #766 merged 2026-12-19
});

test("seatOf fails closed to unassigned for non-seat owners", () => {
  const registry = seatRegistry(snap.stories);
  assert.equal(seatOf("edge", registry), "edge");
  assert.equal(seatOf("Veeresh", registry), "unassigned");
  assert.equal(seatOf(null, registry), "unassigned");
  assert.equal(seatOf("agent (prompt 09)", registry), "unassigned");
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

test("panel prints the real lost count and labels dashboard proxies", () => {
  const panel = readFileSync(new URL("./azure-panel.tsx", import.meta.url), "utf8");
  assert.match(panel, /\{rec\.lost\.length\} lost/);
  assert.doesNotMatch(panel, /none lost/);
  assert.match(panel, /cycle completion \(proxy\)/);
  assert.match(panel, /lead completion \(proxy\)/);
  assert.match(panel, /cumulative by state \(snapshot proxy\)/);
});

test("dashboard counts sum to the ledger and burndown excludes Closed", () => {
  const d = dashboard(cards);
  const sum = Object.values(d.byState).reduce((a, b) => a + b, 0);
  assert.equal(sum, d.total);
  assert.equal(d.burndownRemaining, d.total - d.byState.Closed);
  assert.equal(d.cumulativeFlow.at(-1)?.count, d.total);
});

const card = (over: Partial<AzureCard>): AzureCard => ({
  num: "TD-99.1",
  title: "probe",
  storyNum: "TD-99",
  workLane: "Debt",
  seat: "edge",
  state: "New",
  blocked: false,
  hasPr: false,
  closesPr: false,
  ...over,
});

test("rules: claim, WIP, review gate and auto-close refuse by name", () => {
  assert.match(evaluateMove(card({ seat: "unassigned" }), "Active", []).rule, /claim/);
  const full = Array.from({ length: 4 }, () => card({ state: "Active" }));
  assert.match(evaluateMove(card({}), "Active", full).rule, /WIP/);
  assert.match(evaluateMove(card({ state: "Active" }), "Resolved", []).rule, /review gate/);
  assert.match(evaluateMove(card({ state: "Resolved", hasPr: true }), "Closed", []).rule, /auto-close/);
  assert.equal(
    evaluateMove(card({ state: "Resolved", hasPr: true, closesPr: true }), "Closed", []).allowed,
    true,
  );
});
