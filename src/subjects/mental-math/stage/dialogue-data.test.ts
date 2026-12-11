/**
 * Dialogue scripts stay number-free: the same clips play on every
 * ticket, so a line naming one ticket's numbers would contradict
 * the board on the others. Plain Node test runner, relative
 * imports only, same style as ticket-data.test.ts.
 */
import { it } from "node:test";
import assert from "node:assert/strict";
import { TICKET_DIALOGUES } from "./dialogue-data.ts";

const NUMBER_WORDS =
  /\b(zero|one|two|three|four|five|six|seven|eight|nine|ten|eleven|twelve|thirteen|fourteen|fifteen|sixteen|seventeen|eighteen|nineteen|twenty|hundred|thousand|first|second|third)\b/i;

it("both misconception dialogues are wired, full and stub", () => {
  assert.deepEqual(Object.keys(TICKET_DIALOGUES).sort(), [
    "cross-add-own-extra",
    "extras-not-multiplied",
  ]);
  for (const def of Object.values(TICKET_DIALOGUES)) {
    assert.ok(def.lines.length > 1, `${def.slug}: full beat has lines`);
    assert.equal(def.stubLines.length, 1, `${def.slug}: stub is one line`);
  }
});

it("no dialogue line names a number, in digits or words", () => {
  for (const def of Object.values(TICKET_DIALOGUES)) {
    for (const [who, line] of [...def.lines, ...def.stubLines]) {
      assert.ok(who === "Teacher" || who === "Student", `${def.slug}: speaker`);
      assert.ok(!/\d/.test(line), `${def.slug}: digits in "${line}"`);
      assert.ok(!NUMBER_WORDS.test(line), `${def.slug}: number word in "${line}"`);
    }
  }
});
