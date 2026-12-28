/** Pilot segment transcript — must match the shipped WebVTT word for
 * word (proved in pilot-captions.test.ts). Cut 5 true-motion video re-voiced 2026-12-28 with one natural US female voice matching the female soil scientist (owner correction 2026-12-28), word-timing manifest beside it. Full length, still a preview candidate: manifest stays pending until panel + owner eye/ear pass; letter side-column + masonry bedrock defects from cut5 remain open. */
export const PILOT_SEGMENT_LINES = [
  { speaker: "NARRATOR", text: "Who stacked the stripes under the prairie?" },
  { speaker: "NARRATOR", text: "Time did, with help. Climate, living things, land shape, parent material, and time make soil, layer by layer. Each band is a horizon." },
  { speaker: "NARRATOR", text: "Rain and roots do the slow work. Water carries tiny bits downward. Living things mix the top. Given enough time, bands appear." },
  { speaker: "NARRATOR", text: "Loose dark top. Dark topsoil, where roots feed. Pale band, washed out. Browner band, where bits gather. Broken rock. Then bedrock, solid rock. Digging stops." },
  { speaker: "NARRATOR", text: "Watch the water travel. It washes the pale band clean, then drops its load in the browner band below." },
  { speaker: "NARRATOR", text: "So the pale one is where things washed away? Exactly." },
  { speaker: "NARRATOR", text: "Scientists name each band with a letter. O, loose dark top. A, dark topsoil. E, pale washed band. B, browner band. C, broken rock, parent material, what soil forms from. R, solid bedrock." },
  { speaker: "NARRATOR", text: "Top to bottom: O, A, E, B, C, R, and not every soil has every layer." },
  { speaker: "NARRATOR", text: "Ready to read a pit yourself? Let's dig in!" },
] as const;
export const PILOT_SEGMENT = {
  topicId: "soil:formation-horizons",
  status: "segment",
  filmSrc: "/media/soil/formation-horizons.mp4",
  cardLoopSrc: "/media/soil/formation-horizons-card-loop.mp4",
  captionsSrc: "/media/soil/formation-horizons.vtt",
  seconds: 89,
} as const;

/** Texture-feel insert lines — must match the shipped WebVTT word
 * for word. 20s Pixar-style 3D HD insert (1280x720, rock media
 * ticket 2026-12-28) + 4s HD card loop, labelled a preview;
 * the full 75-90s film stays pending. */
export const TEXTURE_SEGMENT_LINES = [
  { speaker: "CHILD", text: "Can your fingers read soil like a book?" },
  { speaker: "EXPERT", text: "They can. Soil is a mix of sand, silt, and clay. Sand feels gritty. Silt feels smooth, like flour. Clay sticks." },
  { speaker: "EXPERT", text: "Wet a pinch. Roll a ball. Squeeze a ribbon between thumb and finger. A longer ribbon means more clay." },
  { speaker: "CHILD", text: "This one ribbons and ribbons — lots of clay?" },
  { speaker: "EXPERT", text: "Exactly. Then the triangle plots your mix." },
  { speaker: "CHILD", text: "Half sand, some silt, some clay — sandy clay loam!" },
  { speaker: "EXPERT", text: "Your fingers just read the soil." },
] as const;
export const TEXTURE_SEGMENT = {
  topicId: "soil:texture-feel",
  status: "segment",
  filmSrc: "/media/soil/texture-feel-insert-cut2.mp4",
  cardLoopSrc: "/media/soil/texture-feel-card-loop-cut2.mp4",
  captionsSrc: "/media/soil/texture-feel-insert-cut2.vtt",
  seconds: 20,
} as const;
export const TEXTURE_CHAPTERS = [
  { label: "Wonder", startSeconds: 0 },
  { label: "Discover", startSeconds: 7 },
  { label: "Try It", startSeconds: 13 },
] as const;
export const TEXTURE_PAUSES = [
  { label: "Predict which pinch ribbons longest", atSeconds: 11 },
] as const;

export type SoilFilmPreview = {
  segment: typeof PILOT_SEGMENT | typeof TEXTURE_SEGMENT;
  lines: readonly { speaker: string; text: string }[];
  chapters: readonly { label: string; startSeconds: number }[];
  pauses: readonly { label: string; atSeconds: number }[];
};

/** Preview segment for a topic, or null. A preview is never the
 * full film — the manifest stays pending and the player labels it
 * a preview. */
export function soilFilmPreview(topicId: string): SoilFilmPreview | null {
  if (topicId === PILOT_SEGMENT.topicId)
    return { segment: PILOT_SEGMENT, lines: PILOT_SEGMENT_LINES, chapters: PILOT_CHAPTERS, pauses: PILOT_PAUSES };
  if (topicId === TEXTURE_SEGMENT.topicId)
    return { segment: TEXTURE_SEGMENT, lines: TEXTURE_SEGMENT_LINES, chapters: TEXTURE_CHAPTERS, pauses: TEXTURE_PAUSES };
  return null;
}

/** Cut-5-aligned chapters/pauses (generic template timings land
 * mid-sentence on this cut). */
export const PILOT_CHAPTERS = [
  { label: "Wonder", startSeconds: 0 },
  { label: "Discover", startSeconds: 27 },
  { label: "Try It", startSeconds: 75 },
] as const;
export const PILOT_PAUSES = [
  { label: "Predict where the water carries the bits", atSeconds: 41 },
  { label: "Choose what to check next", atSeconds: 85 },
] as const;
