import { test } from "node:test";
import assert from "node:assert/strict";
import { mkdtempSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import {
  checkGameAppFile,
  checkGameAppSize,
  findPackedLines,
  GAME_APP_PATH,
  GAME_APP_SIZE_CEILING,
} from "./check-game-app-size.mjs";

test("ceiling is the measured count after the Map Games umbrella", () => {
  assert.equal(GAME_APP_SIZE_CEILING, 781);
});

test("the real file is at the ceiling", () => {
  const result = checkGameAppFile(GAME_APP_PATH);
  assert.equal(result.ok, true);
  assert.equal(result.lineCount, 781);
});

test("a fake file with ceiling + 1 lines fails and says by how much", () => {
  const dir = mkdtempSync(join(tmpdir(), "game-app-size-"));
  try {
    const fake = join(dir, "game-app.tsx");
    writeFileSync(fake, "x\n".repeat(GAME_APP_SIZE_CEILING + 1));
    const result = checkGameAppFile(fake);
    assert.equal(result.ok, false);
    assert.match(result.message, /1 over the .* ceiling/);
  } finally {
    rmSync(dir, { recursive: true, force: true });
  }
});

test("a ceiling higher than the real count fails instead of passing silently", () => {
  const result = checkGameAppSize(GAME_APP_SIZE_CEILING, GAME_APP_SIZE_CEILING + 1);
  assert.equal(result.ok, false);
  assert.match(result.message, /higher than the real count/);
});

test("packed statements fail: the pre-cure setter pair shape", () => {
  // Verbatim shape from the pre-cure composer, packed to stay
  // under the ceiling.
  const source = `function reset() {
  setSubjectsOpen(false); setMapGamesOpen(false);
  clearAgeAsk();
}
`;
  assert.deepEqual(findPackedLines(source), [{ line: 2, kind: "statement" }]);
});

test("packed properties in a one-per-line object fail", () => {
  const source = `const ctx = build({
  run, setRun,
  loopOpen,
  coldTrailOpen,
  subjectsOpen, mapGamesOpen,
});
`;
  assert.deepEqual(findPackedLines(source), [
    { line: 2, kind: "property" },
    { line: 5, kind: "property" },
  ]);
});

test("small single-line objects and for-loops stay legal", () => {
  const source = `const frame = { screen: "fragment", content: null };
const notices = { idleToast, runStartNotice, resetToastEl };
for (let i = 0; i < 3; i++) {
  tick(i);
}
const label = "a; b";
`;
  assert.deepEqual(findPackedLines(source), []);
});
