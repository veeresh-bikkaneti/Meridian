import { describe, it } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { assetBase } from "./asset-base.ts";

const here = dirname(fileURLToPath(import.meta.url));
const repoRoot = join(here, "..", "..");
const read = (rel: string) => readFileSync(join(repoRoot, rel), "utf8");

describe("asset-base (extracted to lib)", () => {
  it("no re-export remains: every importer reads the defining module", () => {
    // TD-06.4: storyteller-lines no longer re-exports assetBase.
    assert.doesNotMatch(read("src/components/ui/storyteller-lines.ts"), /export \{ assetBase \}/);
    for (const [file, specifier] of [
      ["src/components/home-journal.ts", '"../lib/asset-base.ts"'],
      ["src/components/journal-movies.ts", '"../lib/asset-base.ts"'],
      ["src/components/journal-transcripts.ts", '"../lib/asset-base.ts"'],
      ["src/subjects/shared/WhyLearnHero.tsx", '"@/lib/asset-base"'],
    ] as const) {
      assert.match(read(file), new RegExp(`import \\{ assetBase \\} from ${specifier}`), file);
    }
    assert.ok(assetBase().endsWith("/"));
  });
});
