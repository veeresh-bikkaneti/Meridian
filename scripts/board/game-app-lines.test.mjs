/**
 * Tests for the composer-lines gauge (TD-04.4d): scripts/board/game-app-lines.mjs
 * and what publish-kanban.mjs writes from it.
 *
 * `now` is never a frozen number here: each test measures the composer
 * file itself, so the test keeps passing as the file shrinks toward 800.
 */
import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import { createHash } from "node:crypto";
import { existsSync, mkdtempSync, readFileSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { dirname, join } from "node:path";
import { test } from "node:test";
import { fileURLToPath } from "node:url";

import { GAME_APP_FILE, countLines, gameAppLinesGauge } from "./game-app-lines.mjs";

const here = dirname(fileURLToPath(import.meta.url));
const repoRoot = join(here, "..", "..");
const composerPath = join(repoRoot, GAME_APP_FILE);

test("countLines counts newline characters, the same as wc -l", () => {
  assert.equal(countLines(""), 0);
  assert.equal(countLines("one line\n"), 1);
  assert.equal(countLines("a\nb\n"), 2);
  assert.equal(countLines("a\nb"), 1);
  assert.equal(countLines("\n\n"), 2);
});

test("the gauge starts at the approved peak and targets 800", () => {
  const gauge = gameAppLinesGauge(repoRoot);
  assert.equal(gauge.start, 2277);
  assert.equal(gauge.target, 800);
  assert.equal(typeof gauge.label, "string");
});

test("the gauge's now is the composer file's measured line count", () => {
  const measured = countLines(readFileSync(composerPath, "utf8"));
  assert.equal(gameAppLinesGauge(repoRoot).now, measured);
});

test("publish writes the measured now to --out and leaves public/build-board.json unchanged", () => {
  const measured = countLines(readFileSync(composerPath, "utf8"));
  const publicPath = join(repoRoot, "public", "build-board.json");
  const beforeExists = existsSync(publicPath);
  const beforeHash = beforeExists
    ? createHash("sha256").update(readFileSync(publicPath)).digest("hex")
    : null;
  const dir = mkdtempSync(join(tmpdir(), "kanban-publish-"));
  const out = join(dir, "build-board.json");
  try {
    const run = spawnSync(process.execPath, [join(here, "publish-kanban.mjs"), "--out", out], {
      cwd: repoRoot,
      encoding: "utf8",
    });
    assert.equal(run.status, 0, run.stderr);
    const published = JSON.parse(readFileSync(out, "utf8"));
    assert.equal(published.gauges.gameAppLines.now, measured);
    assert.equal(published.gauges.gameAppLines.start, 2277);
    assert.equal(published.gauges.gameAppLines.target, 800);
    assert.equal(existsSync(publicPath), beforeExists);
    if (beforeExists) {
      const afterHash = createHash("sha256").update(readFileSync(publicPath)).digest("hex");
      assert.equal(afterHash, beforeHash);
    }
  } finally {
    rmSync(dir, { recursive: true, force: true });
  }
});
