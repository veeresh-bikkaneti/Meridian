import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import { mkdtempSync, readFileSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { dirname, join } from "node:path";
import test from "node:test";
import { fileURLToPath } from "node:url";
import { eventForcesRun, isRelevant, verdict } from "./detective-gate.mjs";

const ROOT = join(dirname(fileURLToPath(import.meta.url)), "..");
const SCRIPT = join(ROOT, "scripts/detective-gate.mjs");

function verdictExit(env) {
  const r = spawnSync(process.execPath, [SCRIPT, "verdict"], {
    cwd: ROOT,
    env,
    encoding: "utf8",
  });
  return { status: r.status, stdout: r.stdout, stderr: r.stderr };
}

test("irrelevant files then a skip passes", () => {
  assert.equal(isRelevant(["README.md", "docs/handbook/07-engineering-and-ops.md"]), false);
  assert.equal(verdict({ changes: "success", detective: "skipped", relevant: false }), 0);
  const ran = verdictExit({
    GATE_CHANGES: "success",
    GATE_DETECTIVE: "skipped",
    GATE_RELEVANT: "false",
  });
  assert.equal(ran.status, 0);
});

test("relevant and success passes", () => {
  assert.equal(isRelevant(["src/game/loop/detective/case.ts"]), true);
  assert.equal(verdict({ changes: "success", detective: "success", relevant: true }), 0);
  assert.equal(verdict({ changes: "success", detective: "success" }), 0);
});

test("relevant and failure exits 1", () => {
  assert.equal(verdict({ changes: "success", detective: "failure" }), 1);
  const ran = verdictExit({
    GATE_CHANGES: "success",
    GATE_DETECTIVE: "failure",
    GATE_RELEVANT: "true",
  });
  assert.equal(ran.status, 1);
});

test("relevant and skipped exits 1", () => {
  assert.equal(verdict({ changes: "success", detective: "skipped", relevant: true }), 1);
  assert.equal(verdict({ changes: "success", detective: "skipped", relevant: "true" }), 1);
  const ran = verdictExit({
    GATE_CHANGES: "success",
    GATE_DETECTIVE: "skipped",
    GATE_RELEVANT: "true",
  });
  assert.equal(ran.status, 1);
});

test("irrelevant skip exits 0", () => {
  assert.equal(verdict({ changes: "success", detective: "skipped", relevant: false }), 0);
  assert.equal(verdict({ changes: "success", detective: "skipped", relevant: "false" }), 0);
});

test("cancelled exits 1", () => {
  assert.equal(verdict({ changes: "success", detective: "cancelled", relevant: true }), 1);
  assert.equal(verdict({ changes: "cancelled", detective: "skipped", relevant: false }), 1);
  const ran = verdictExit({
    GATE_CHANGES: "success",
    GATE_DETECTIVE: "cancelled",
    GATE_RELEVANT: "true",
  });
  assert.equal(ran.status, 1);
});

test("failed changes exits 1", () => {
  assert.equal(verdict({ changes: "failure", detective: "skipped", relevant: false }), 1);
  assert.equal(verdict({ changes: "failure", detective: "success", relevant: true }), 1);
  const ran = verdictExit({
    GATE_CHANGES: "failure",
    GATE_DETECTIVE: "skipped",
    GATE_RELEVANT: "false",
  });
  assert.equal(ran.status, 1);
});

test("push and workflow_dispatch always run", () => {
  assert.equal(eventForcesRun("push"), true);
  assert.equal(eventForcesRun("workflow_dispatch"), true);
  assert.equal(eventForcesRun("pull_request"), false);
  assert.equal(isRelevant(["README.md"]), false);
  const dir = mkdtempSync(join(tmpdir(), "detective-gate-"));
  const output = join(dir, "github-output");
  writeFileSync(output, "");
  const ran = spawnSync(process.execPath, [SCRIPT, "relevant", "unused-base", "unused-head"], {
    cwd: ROOT,
    env: { GITHUB_EVENT_NAME: "push", GITHUB_OUTPUT: output },
    encoding: "utf8",
  });
  assert.equal(ran.status, 0);
  assert.match(readFileSync(output, "utf8"), /^relevant=true$/m);
});

test("README.md is not relevant and src/routes/-game-app.tsx is", () => {
  assert.equal(isRelevant(["README.md"]), false);
  assert.equal(isRelevant(["src/routes/-game-app.tsx"]), true);
  assert.equal(isRelevant(["src/game/loop/engine.ts"]), true);
  assert.equal(isRelevant(["src/subjects/shared/SubjectDetectiveHost.tsx"]), true);
  assert.equal(isRelevant(["src/components/ui/shell-registry.ts"]), true);
  assert.equal(isRelevant(["src/components/storyteller.tsx"]), true);
  assert.equal(isRelevant(["src/components/ui/storyteller.tsx"]), true);
  assert.equal(isRelevant(["tests/e2e/detective-endings.spec.ts"]), true);
  assert.equal(isRelevant(["public/flags.json"]), true);
  assert.equal(isRelevant(["public/models/detective/holmes.glb"]), true);
  assert.equal(isRelevant(["public/audio/detective/a/line.mp3"]), true);
  assert.equal(isRelevant(["playwright.config.ts"]), true);
  assert.equal(isRelevant([".github/workflows/detective-e2e.yml"]), true);
  assert.equal(isRelevant(["src/components/ui/pair-host.tsx"]), true);
  assert.equal(isRelevant(["src/components/ui/pair-host-line.ts"]), true);
  assert.equal(isRelevant(["public/assets/detective/pair-film.mp4"]), true);
  assert.equal(isRelevant(["public/assets/other/poster.jpg"]), false);
  assert.equal(isRelevant(["src/routes/credits.tsx"]), false);
  assert.equal(isRelevant(["src/game/loop-extra/engine.ts"]), false);
});
