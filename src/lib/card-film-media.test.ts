import { describe, it } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import type { CardFilmMedia } from "./card-film-media.ts";

const here = dirname(fileURLToPath(import.meta.url));
const repoRoot = join(here, "..", "..");
const read = (rel: string) => readFileSync(join(repoRoot, rel), "utf8");

describe("card-film-media (extracted to lib)", () => {
  it("no re-export remains: card-film keeps its own import, choose reads the defining module", () => {
    // TD-06.4: card-film no longer re-exports CardFilmMedia.
    assert.doesNotMatch(read("src/components/ui/card-film.tsx"), /export type \{ CardFilmMedia \}/);
    assert.match(read("src/components/ui/card-film.tsx"), /import type \{ CardFilmMedia \} from "@\/lib\/card-film-media"/);
    assert.match(read("src/components/choose.tsx"), /import type \{ CardFilmMedia \} from "@\/lib\/card-film-media"/);
    const media: CardFilmMedia = { videoUrl: "v", posterUrl: "p", stillUrl: "s" };
    assert.equal(media.videoUrl, "v");
  });
});
