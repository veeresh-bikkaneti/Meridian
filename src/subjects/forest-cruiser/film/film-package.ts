/** Lesson film package manifest (FW-11.3). Scripts, draft captions
 * and transcripts are committed beside this file; meet-the-forest film + card loop landed
 * 2026-12-28 (rock media ticket) as a preview pending panel +
 * owner eye/ear; the other 6 films/narrations are not produced
 * yet, so every entry stays "missing" in this manifest.
 * Narration spec: natural-tone US female voice matching Ranger Fern (owner correction 2026-12-28), voiceover with
 * mouths closed, synced follow-along highlighting from word
 * timings re-timed against the final audio. */
export interface ForestFilmEntry {
  slug: string;
  status: "missing";
  targetSeconds: number;
  filmPath: string;
  captionsPath: string;
  audioPath: string;
  wordTimingsPath: string;
  cardLoopPath: string;
}

const entry = (slug: string, targetSeconds: number): ForestFilmEntry => ({
  slug,
  status: "missing",
  targetSeconds,
  filmPath: `public/media/forest/${slug}.mp4`,
  captionsPath: `src/subjects/forest-cruiser/film/captions/${slug}.vtt`,
  audioPath: `public/media/forest/${slug}.opus`,
  wordTimingsPath: `public/media/forest/${slug}.narration.json`,
  cardLoopPath: `public/media/forest/${slug}-card-loop.mp4`,
});

export const FOREST_FILM_PACKAGE: ForestFilmEntry[] = [
  entry("meet-the-forest", 75),
  entry("trunk-diameter", 75),
  entry("tree-height", 76),
  entry("succession", 75),
  entry("spacing-and-plots", 75),
  entry("basal-area-and-volume", 75),
  entry("fire-and-stewardship", 75),
];
