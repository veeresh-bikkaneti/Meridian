#!/usr/bin/env node
/**
 * Azure board rules over the checked-in ledger.
 * Structural violations fail; legacy policy debt (unclaimed Active,
 * WIP over limit) is reported as warnings so phase 1 can land
 * without rewriting history. New cards must not add warnings.
 */
import { readFileSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const STATE = { Backlog: "New", Blocked: "Active", "In progress": "Active", "In review": "Resolved", Done: "Closed" };
const WIP = { Active: 4, Resolved: 3 };

export function azureRuleProblems(board) {
  const errors = [];
  const warnings = [];
  const storyIds = new Set(board.stories.map((s) => s.id));
  const seats = new Set(
    board.stories.map((s) => /^([a-z]+)-(?:builds|reviews)$/.exec(s.id)?.[1]).filter(Boolean),
  );
  const seen = new Set();
  const wip = new Map();
  for (const sub of board.subtasks) {
    if (seen.has(sub.num)) errors.push(`duplicate card number ${sub.num}`);
    seen.add(sub.num);
    if (!storyIds.has(sub.story)) errors.push(`${sub.num} points at missing story ${sub.story}`);
    const state = STATE[sub.col];
    if (!state) errors.push(`${sub.num} has unknown column ${sub.col}`);
    if (state === "Resolved" && sub.prs.length === 0) {
      errors.push(`${sub.num} is Resolved with no linked pull request (review gate)`);
    }
    const seat = seats.has(sub.owner) ? sub.owner : "unassigned";
    if (state === "Active" && seat === "unassigned") {
      warnings.push(`${sub.num} is Active without an owner seat (claim-before-build)`);
    }
    if (WIP[state] !== undefined && seat !== "unassigned") {
      const key = `${seat}:${state}`;
      wip.set(key, (wip.get(key) ?? 0) + 1);
    }
  }
  for (const [key, count] of wip) {
    const [seat, state] = key.split(":");
    if (count > WIP[state]) warnings.push(`${seat} has ${count} ${state} cards, WIP limit ${WIP[state]}`);
  }
  return { errors, warnings };
}

function main() {
  const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../..");
  const board = JSON.parse(readFileSync(path.join(root, "src/build-board/kanban.json"), "utf8"));
  const { errors, warnings } = azureRuleProblems(board);
  for (const w of warnings) console.log(`warning: ${w}`);
  if (errors.length > 0) {
    console.error(`check-azure-rules: ${errors.length} violation(s)\n${errors.join("\n")}`);
    process.exit(1);
  }
  console.log(
    `check-azure-rules: OK — ${board.stories.length} stories, ${board.subtasks.length} tasks, ${warnings.length} legacy warning(s)`,
  );
}

if (process.argv[1] === fileURLToPath(import.meta.url)) main();
