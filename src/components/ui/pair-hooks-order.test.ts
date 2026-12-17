import { describe, it } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
const here = dirname(fileURLToPath(import.meta.url));
/** Fix round 3 crash: hooks declared after an early return change
 * count when the branch flips (flags finished, cold-trail deck
 * fail) and React throws. Guard the two screens statically. */
describe("hooks before early returns", () => {
  for (const [file, marker] of [
    ["../flags/pick-flag-screen.tsx", "if (!round)"],
    ["../../game/coldtrail/TrailScreen.tsx", "if (!caseData)"],
  ] as const) {
    it(file, () => {
      const src = readFileSync(join(here, file), "utf8");
      const cut = src.indexOf(marker);
      assert.ok(cut > 0, marker);
      const after = src.slice(cut);
      assert.ok(!/\buse(State|Effect|Memo|Ref|Callback)\s*\(/.test(after),
        "hook call after early return");
    });
  }
});
