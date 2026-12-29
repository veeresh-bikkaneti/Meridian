/** Lesson film package manifest (FW-11.3). Scripts, draft captions
 * and transcripts are committed beside this file; meet-the-forest film + card loop landed
 * 2026-12-28 as a preview pending panel + owner eye/ear, so its
 * entry is "present"; the other 6 films are not produced yet
 * and stay "missing". Interim sequences are PARKED (owner
 * 2026-12-29: static+VO pilot rejected, layered cure rejected,
 * local 3D not viable); generated films 2-7 are owed on video
 * quota reset. Recorded narration landed
 * 2026-12-29 (narrationStatus "present" for every topic).
 * Film size cap ~3 MB (owner
 * direction 2026-12-28: the earlier ~1.16 MB cap destroyed
 * picture quality, frame-checked).
 * Narration spec: natural-tone US female voice matching Ranger Fern (owner correction 2026-12-28), voiceover with
 * mouths closed, synced follow-along highlighting from word
 * timings re-timed against the final audio. */
export interface ForestFilmEntry {
  slug: string;
  status: "present" | "missing";
  narrationStatus: "present" | "missing";
  /** Interim sequences parked 2026-12-29; never a film pass. */
  sequenceStatus: "parked";
  sequencePath: string;
  sequenceCaptionsPath: string;
  targetSeconds: number;
  filmPath: string;
  captionsPath: string;
  audioPath: string;
  wordTimingsPath: string;
  cardLoopPath: string;
}

const entry = (
  slug: string,
  targetSeconds: number,
  status: ForestFilmEntry["status"] = "missing",
  sequenceStatus: ForestFilmEntry["sequenceStatus"] = "parked",
): ForestFilmEntry => ({
  slug,
  status,
  narrationStatus: "present",
  sequenceStatus,
  sequencePath: `public/media/forest/${slug}-sequence.mp4`,
  sequenceCaptionsPath: `public/media/forest/${slug}-sequence.vtt`,
  targetSeconds,
  filmPath: `public/media/forest/${slug}.mp4`,
  captionsPath: `src/subjects/forest-cruiser/film/captions/${slug}.vtt`,
  audioPath: `public/media/forest/${slug}.opus`,
  wordTimingsPath: `public/media/forest/${slug}.narration.json`,
  cardLoopPath: `public/media/forest/${slug}-card-loop.mp4`,
});

export const FOREST_FILM_PACKAGE: ForestFilmEntry[] = [
  entry("meet-the-forest", 75, "present"),
  entry("trunk-diameter", 75),
  entry("tree-height", 76),
  entry("succession", 75),
  entry("spacing-and-plots", 75),
  entry("basal-area-and-volume", 75),
  entry("fire-and-stewardship", 75),
];
