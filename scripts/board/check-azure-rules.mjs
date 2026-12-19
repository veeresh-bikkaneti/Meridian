#!/usr/bin/env node
/**
 * Azure board rules over the checked-in ledger.
 * Structural violations fail. Legacy policy debt (unclaimed Active,
 * WIP over limit) is pinned in LEGACY_WARNING_BASELINE: any warning
 * outside the baseline fails, and a baseline entry that no longer
 * warns fails too, so the baseline only ever shrinks in the same
 * change that fixes the card. History is not rewritten.
 */
import { readFileSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

export const STATE = { Backlog: "New", Blocked: "Active", "In progress": "Active", "In review": "Resolved", Done: "Closed" };
export const WIP = { Active: 4, Resolved: 3 };

/** Warning keys grandfathered at phase 1. Shrink-only: never add a key. */
export const LEGACY_WARNING_BASELINE = [
  "claim:FW-08.2",
  "claim:FW-10.10",
  "claim:FW-10.2",
  "claim:FW-10.4",
  "claim:FW-10.8",
  "claim:FW-10.9",
  "claim:TD-02.7",
  "claim:TD-04.2",
  "claim:TD-04.3",
  "claim:TD-06.2",
  "claim:TD-06.3",
  "claim:TD-06.4",
  "claim:TD-07.2",
  "claim:TD-09.2",
  "claim:TD-10.1",
  "claim:TD-16.2",
  "wip:chrome:Active:6",
];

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
      warnings.push({
        key: `claim:${sub.num}`,
        message: `${sub.num} is Active without an owner seat (claim-before-build)`,
      });
    }
    if (WIP[state] !== undefined && seat !== "unassigned") {
      const key = `${seat}:${state}`;
      wip.set(key, (wip.get(key) ?? 0) + 1);
    }
  }
  for (const [key, count] of wip) {
    const [seat, state] = key.split(":");
    if (count > WIP[state]) {
      warnings.push({
        key: `wip:${seat}:${state}:${count}`,
        message: `${seat} has ${count} ${state} cards, WIP limit ${WIP[state]}`,
      });
    }
  }
  return { errors, warnings };
}

/** Ratchet: warnings must match the baseline exactly. */
export function warningBaselineProblems(warnings, baseline = LEGACY_WARNING_BASELINE) {
  const current = new Set(warnings.map((w) => w.key));
  const allowed = new Set(baseline);
  const problems = [];
  for (const w of warnings) {
    if (!allowed.has(w.key)) problems.push(`new warning not in legacy baseline: ${w.message}`);
  }
  for (const key of baseline) {
    if (!current.has(key)) {
      problems.push(`stale legacy baseline entry ${key}: warning fixed, shrink the baseline`);
    }
  }
  return problems;
}

function main() {
  const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../..");
  const board = JSON.parse(readFileSync(path.join(root, "src/build-board/kanban.json"), "utf8"));
  const { errors, warnings } = azureRuleProblems(board);
  for (const w of warnings) console.log(`warning: ${w.message}`);
  const problems = [...errors, ...warningBaselineProblems(warnings)];
  if (problems.length > 0) {
    console.error(`check-azure-rules: ${problems.length} violation(s)\n${problems.join("\n")}`);
    process.exit(1);
  }
  console.log(
    `check-azure-rules: OK — ${board.stories.length} stories, ${board.subtasks.length} tasks, ${warnings.length} legacy warning(s) at baseline`,
  );
}

if (process.argv[1] === fileURLToPath(import.meta.url)) main();
