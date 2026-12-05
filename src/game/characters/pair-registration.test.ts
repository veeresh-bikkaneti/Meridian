/**
 * Holmes and Watson registration: voices and rigs.
 *
 * The speech pipeline resolves clips by speaker + voice string, so each
 * module's voice must equal the manifest's voices entry — the file is
 * read here, never hand-copied.
 */
import { readFileSync } from "node:fs";
import { it } from "node:test";
import assert from "node:assert/strict";
import holmes from "./holmes/index.ts";
import watson from "./watson/index.ts";

it("voices equal the detective manifest voices", () => {
  const manifest = JSON.parse(
    readFileSync(
      new URL(
        "../../../public/audio/detective/manifest.json",
        import.meta.url,
      ),
      "utf8",
    ),
  ) as { voices: { holmes: string; watson: string } };
  assert.equal(holmes.voice, manifest.voices.holmes);
  assert.equal(watson.voice, manifest.voices.watson);
});
