#!/usr/bin/env node
/**
 * Refresh src/board/record-states.json from GitHub (BOARD-1).
 *
 *   node scripts/board/refresh-record-states.mjs
 *   npm run board:record-states
 *
 * Reads every record number the curation file links (story
 * records and hidden task records), asks the public GitHub API
 * for each one — pull requests first, issues when a number is
 * not a pull — and writes { "<n>": { merged, open } } for
 * exactly those records. No tokens: the public API only, so a
 * rate-limited run fails loud and writes NOTHING rather than
 * publishing a half-refreshed board. The write is atomic.
 */
import { readFileSync, renameSync, rmSync, writeFileSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const repoRoot = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../..");
const API = "https://api.github.com/repos/veeresh-bikkaneti/Meridian";

/**
 * Every record number curation links, story and task records alike.
 * @param {{ epics: { features: { stories: { records: number[], tasks?: { record?: number }[] }[] }[] }[] }} curation
 * @returns {number[]}
 */
export function linkedRecords(curation) {
  const numbers = new Set();
  for (const epic of curation.epics)
    for (const feature of epic.features)
      for (const story of feature.stories) {
        for (const n of story.records) numbers.add(n);
        for (const task of story.tasks ?? [])
          if (task.record !== undefined) numbers.add(task.record);
      }
  return [...numbers].sort((a, b) => a - b);
}

/** @param {string} url @returns {Promise<any>} */
async function fetchJson(url) {
  const res = await fetch(url, {
    headers: { accept: "application/vnd.github+json", "user-agent": "meridian-board-refresh" },
  });
  if (res.status === 404) return null;
  if (!res.ok) {
    throw new Error(
      `GitHub API ${res.status} for ${url}` +
        (res.status === 403 || res.status === 429
          ? " (unauthenticated rate limit is 60 requests/hour; wait and re-run)"
          : ""),
    );
  }
  return res.json();
}

/**
 * One record's state: a pull's merged/open, else an issue's open.
 * @param {number} number
 * @param {(url: string) => Promise<any>} [fetchImpl]
 * @returns {Promise<{ merged: boolean, open: boolean }>}
 */
export async function recordState(number, fetchImpl = fetchJson) {
  const pull = await fetchImpl(`${API}/pulls/${number}`);
  if (pull) return { merged: Boolean(pull.merged_at), open: pull.state === "open" };
  const issue = await fetchImpl(`${API}/issues/${number}`);
  if (issue) return { merged: false, open: issue.state === "open" };
  throw new Error(`record ${number} is neither a pull request nor an issue`);
}

async function main() {
  const curation = JSON.parse(
    readFileSync(path.join(repoRoot, "src/board/curation.json"), "utf8"),
  );
  const numbers = linkedRecords(curation);
  /** @type {Record<number, { merged: boolean, open: boolean }>} */
  const states = {};
  for (const n of numbers) states[n] = await recordState(n);
  const out = path.join(repoRoot, "src/board/record-states.json");
  const tmp = `${out}.tmp`;
  try {
    writeFileSync(tmp, `${JSON.stringify(states, null, 2)}\n`, "utf8");
    renameSync(tmp, out);
  } catch (err) {
    rmSync(tmp, { force: true });
    throw err;
  }
  console.log(`refresh-record-states: OK — ${numbers.length} linked records refreshed`);
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  main().catch((err) => {
    console.error(`refresh-record-states: ${err.message} — nothing written`);
    process.exit(1);
  });
}
