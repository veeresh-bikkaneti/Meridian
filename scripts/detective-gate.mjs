#!/usr/bin/env node
/**
 * detective-gate.mjs — whether the Holmes & Watson specs apply, and
 * whether the always-reporting check should pass.
 *
 *   node scripts/detective-gate.mjs relevant <base-sha> <head-sha>
 *   node scripts/detective-gate.mjs verdict
 *
 * `relevant` writes `relevant=true|false` to $GITHUB_OUTPUT (and stdout).
 * Push and workflow_dispatch are always relevant. A pull request is
 * relevant when any changed path matches the patterns below.
 *
 * `verdict` reads GATE_CHANGES, GATE_DETECTIVE, and GATE_RELEVANT
 * (the needs.* results the workflow passes in). Exit 0 when detective
 * succeeded, or when it was skipped because the diff was not relevant.
 * Exit 1 on failure, cancellation, a skipped run that was relevant,
 * or a changes job that did not succeed.
 */
import { execFileSync } from "node:child_process";
import { appendFileSync } from "node:fs";
import { resolve } from "node:path";
import { fileURLToPath } from "node:url";

/** Old detective path filters, plus the shell and loop files those specs depend on. */
export const PATTERNS = [
  "src/game/loop/detective/**",
  "src/components/storyteller*",
  "src/components/ui/storyteller*",
  "tests/e2e/detective*",
  "public/flags.json",
  "public/models/detective/**",
  "public/audio/detective/**",
  "playwright.config.ts",
  ".github/workflows/detective-e2e.yml",
  "src/routes/-game-app*",
  "src/game/loop/**",
  "src/subjects/shared/SubjectDetectiveHost.tsx",
  "src/components/ui/shell-registry.ts",
  "src/components/ui/pair-host*",
  "public/assets/detective/**",
];

const FORCED_EVENTS = new Set(["push", "workflow_dispatch"]);

/** True for push and workflow_dispatch: those events always run the specs. */
export function eventForcesRun(event) {
  return FORCED_EVENTS.has(String(event ?? ""));
}

function globToRegExp(pattern) {
  let out = "";
  for (let i = 0; i < pattern.length; i++) {
    const c = pattern[i];
    if (c === "*" && pattern[i + 1] === "*") {
      i++;
      if (pattern[i + 1] === "/") {
        out += "(?:[^/]+/)*";
        i++;
      } else {
        out += ".*";
      }
      continue;
    }
    if (c === "*") {
      out += "[^/]*";
      continue;
    }
    if (c === "?") {
      out += "[^/]";
      continue;
    }
    if ("\\.+^${}()|[]".includes(c)) out += `\\${c}`;
    else out += c;
  }
  return new RegExp(`^${out}$`);
}

const COMPILED = PATTERNS.map((pattern) => [pattern, globToRegExp(pattern)]);

function normalizePath(file) {
  return String(file ?? "")
    .replace(/\\/g, "/")
    .replace(/^\.\//, "")
    .replace(/^\/+/, "");
}

/** True when any changed path matches a detective pattern. `files` only — event is separate. */
export function isRelevant(files) {
  const list = Array.isArray(files) ? files : [];
  return list.some((file) => {
    const path = normalizePath(file);
    return COMPILED.some(([, re]) => re.test(path));
  });
}

function norm(value) {
  return String(value ?? "").trim().toLowerCase();
}

/**
 * Exit code for the detective-gate check.
 * `relevant` may be a boolean or the string GitHub puts in a job output.
 */
export function verdict({ changes, detective, relevant } = {}) {
  if (norm(changes) !== "success") return 1;
  if (norm(detective) === "success") return 0;
  if (norm(detective) === "skipped") {
    const irrelevant = relevant === false || norm(relevant) === "false";
    return irrelevant ? 0 : 1;
  }
  return 1;
}

export function writeOutput(key, value, env = process.env) {
  const line = `${key}=${value}`;
  if (env.GITHUB_OUTPUT) appendFileSync(env.GITHUB_OUTPUT, `${line}\n`);
  console.log(line);
  return line;
}

/** Paths changed between base and head (three-dot), including both sides of a rename. */
export function changedFiles(base, head) {
  const out = execFileSync(
    "git",
    ["diff", "--name-status", "--find-renames", `${base}...${head}`],
    { encoding: "utf8" },
  );
  const files = [];
  for (const line of out.split("\n")) {
    if (!line.trim()) continue;
    const parts = line.split("\t");
    for (let i = 1; i < parts.length; i++) files.push(parts[i]);
  }
  return files;
}

export function relevantCommand(base, head, env = process.env) {
  const event = env.GITHUB_EVENT_NAME ?? "";
  if (eventForcesRun(event)) {
    console.log(`event ${event} always runs the detective specs`);
    writeOutput("relevant", "true", env);
    return 0;
  }
  if (!base || !head) {
    console.error("usage: detective-gate.mjs relevant <base-sha> <head-sha>");
    return 1;
  }
  let files;
  try {
    files = changedFiles(base, head);
  } catch (err) {
    console.error(`could not diff ${base}...${head}: ${err.message}`);
    return 1;
  }
  const matched = files.filter((file) => isRelevant([file]));
  const relevant = matched.length > 0;
  console.log(
    `event ${event || "unknown"} files=${files.length} matched=${matched.slice(0, 20).join(" ") || "(none)"}`,
  );
  writeOutput("relevant", relevant ? "true" : "false", env);
  return 0;
}

function main() {
  const [cmd, base, head] = process.argv.slice(2);
  if (cmd === "relevant") process.exit(relevantCommand(base, head));
  if (cmd === "verdict") {
    const code = verdict({
      changes: process.env.GATE_CHANGES,
      detective: process.env.GATE_DETECTIVE,
      relevant: process.env.GATE_RELEVANT,
    });
    console.log(
      `verdict changes=${process.env.GATE_CHANGES ?? ""} detective=${process.env.GATE_DETECTIVE ?? ""} relevant=${process.env.GATE_RELEVANT ?? ""} exit=${code}`,
    );
    process.exit(code);
  }
  console.error("usage: detective-gate.mjs <relevant <base-sha> <head-sha> | verdict>");
  process.exit(1);
}

if (resolve(process.argv[1] ?? "") === fileURLToPath(import.meta.url)) main();
