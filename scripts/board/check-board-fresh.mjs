#!/usr/bin/env node
/**
 * The board files match the data they are built from (BOARD-1).
 *
 *   node --experimental-strip-types scripts/board/check-board-fresh.mjs
 *
 * Wired into prebuild and prebuild:pages, so a build fails loud
 * instead of shipping a frozen board. Offline and read-only: it
 * never writes a tracked file and never touches the network.
 * Fails when a curation record has no refreshed state, when the
 * committed public/board-status.json differs from a fresh
 * buildPublished(curation, recordStates) in epics, bonds or
 * counts (updatedAt is a stamp, not data), or when kanban.json's
 * asOf is not an ISO date. Refresh with:
 *   npm run board:record-states && npm run board:status
 */
import { readFileSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { linkedRecords } from "./refresh-record-states.mjs";

const ISO_DATE = /^\d{4}-\d{2}-\d{2}$/;

/**
 * Pure freshness check over already-read data. Returns one
 * human-readable problem per stale piece; empty means fresh.
 * @param {{ curation: any, recordStates: Map<number, any>, committed: any, kanbanAsOf: unknown }} input
 * @param {(curation: any, states: Map<number, any>, opts: any) => any} buildPublished
 * @returns {string[]}
 */
export function boardFreshnessProblems({ curation, recordStates, committed, kanbanAsOf }, buildPublished) {
  const problems = [];
  for (const n of linkedRecords(curation)) {
    if (!recordStates.has(n)) {
      problems.push(
        `record ${n} is linked in curation.json but missing from record-states.json ` +
          "(run npm run board:record-states)",
      );
    }
  }
  const linked = new Set(linkedRecords(curation));
  for (const n of recordStates.keys()) {
    if (!linked.has(n)) {
      problems.push(
        `record-states.json holds record ${n}, which curation.json does not link ` +
          "(run npm run board:record-states)",
      );
    }
  }
  const fresh = buildPublished(curation, recordStates, {
    source: "generated",
    updatedAt: committed.updatedAt ?? "",
  });
  for (const key of ["counts", "bonds", "epics"]) {
    if (JSON.stringify(committed[key]) !== JSON.stringify(fresh[key])) {
      problems.push(
        `public/board-status.json ${key} differ from curation + record-states ` +
          "(run npm run board:status and commit the result)",
      );
    }
  }
  if (typeof kanbanAsOf !== "string" || !ISO_DATE.test(kanbanAsOf)) {
    problems.push(`kanban.json asOf "${kanbanAsOf}" is not an ISO date (YYYY-MM-DD)`);
  }
  return problems;
}

async function main() {
  // Loaded lazily so importing this file (tests) needs no type stripping.
  const { buildPublished } = await import("../../src/board/status-core.ts");
  const repoRoot = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../..");
  const read = (/** @type {string} */ p) => JSON.parse(readFileSync(path.join(repoRoot, p), "utf8"));
  const problems = boardFreshnessProblems({
    curation: read("src/board/curation.json"),
    recordStates: new Map(
      Object.entries(read("src/board/record-states.json")).map(([n, s]) => [Number(n), s]),
    ),
    committed: read("public/board-status.json"),
    kanbanAsOf: read("src/build-board/kanban.json").asOf,
  }, buildPublished);
  if (problems.length > 0) {
    console.error("check-board-fresh: the board files are stale:\n" + problems.join("\n"));
    process.exit(1);
  }
  console.log("check-board-fresh: OK — board files match their data");
}

if (process.argv[1] === fileURLToPath(import.meta.url)) main();
