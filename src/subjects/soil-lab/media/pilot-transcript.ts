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
 * for word. 28s Pixar-style 3D HD insert, natural US narration voiceover (mouths not lip-synced; narration over action) (1280x720, rock media
 * ticket 2026-12-28) + 4s HD card loop, labelled a preview;
 * the full 75-90s film stays pending. */
export const TEXTURE_SEGMENT_LINES = [
  { speaker: "CHILD", text: "Can your fingers read soil like a book?" },
  { speaker: "EXPERT", text: "They can. Sand feels gritty, silt smooth like flour, and clay sticks." },
  { speaker: "EXPERT", text: "Wet a pinch, roll a ball, squeeze a ribbon. Longer ribbon, more clay." },
  { speaker: "CHILD", text: "It ribbons and ribbons — lots of clay?" },
  { speaker: "EXPERT", text: "Exactly. The triangle plots your mix." },
  { speaker: "CHILD", text: "Half sand, some silt, some clay — sandy clay loam!" },
  { speaker: "EXPERT", text: "Your fingers just read the soil." },
] as const;
export const TEXTURE_SEGMENT = {
  topicId: "soil:texture-feel",
  status: "segment",
  filmSrc: "/media/soil/texture-feel-insert-cut2.mp4",
  cardLoopSrc: "/media/soil/texture-feel-card-loop-cut2.mp4",
  captionsSrc: "/media/soil/texture-feel-insert-cut2.vtt",
  seconds: 28,
} as const;
export const TEXTURE_CHAPTERS = [
  { label: "Wonder", startSeconds: 0 },
  { label: "Discover", startSeconds: 9 },
  { label: "Try It", startSeconds: 17 },
] as const;
export const TEXTURE_PAUSES = [
  { label: "Predict which pinch ribbons longest", atSeconds: 14 },
] as const;


export const FORMATION_HORIZONS_OWNER_LINES = [
  { speaker: "CHILD", text: "Who stacked the stripes under the prairie?" },
  { speaker: "EXPERT", text: "Time did, with help. Climate, living things, land shape, parent material, and time make soil, layer by layer." },
  { speaker: "EXPERT", text: "Each band is a horizon. Loose dark top, dark topsoil where roots feed." },
  { speaker: "CHILD", text: "Pale band washed out. Browner band where bits gather." },
  { speaker: "EXPERT", text: "Broken rock, then bedrock, solid rock. Digging stops." },
  { speaker: "CHILD", text: "So the pale one is where things washed away?" },
  { speaker: "EXPERT", text: "Exactly. Scientists name each band with a letter: O, A, E, B, C, R." },
  { speaker: "EXPERT", text: "O loose dark top. A dark topsoil. E pale washed band." },
  { speaker: "EXPERT", text: "B browner band. C broken rock. R solid bedrock." },
  { speaker: "EXPERT", text: "Top to bottom, and not every soil has every layer. Ready to read a pit yourself?" },
] as const;
export const FORMATION_HORIZONS_OWNER = {
  topicId: "soil:formation-horizons", status: "segment",
  filmSrc: "/media/soil/formation-horizons-owner.mp4", cardLoopSrc: "",
  captionsSrc: "/media/soil/formation-horizons-owner.vtt", seconds: 80,
} as const;

export const STRUCTURE_COLOR_DRAINAGE_OWNER_LINES = [
  { speaker: "CHILD", text: "Why is one pit rusty and the other grey?" },
  { speaker: "EXPERT", text: "Colour is a witness. Bright crumbly soil breathes air." },
  { speaker: "EXPERT", text: "Grey soil with rusty spots stayed wet; drainage was slow." },
  { speaker: "CHILD", text: "Match a moist clod to the colour chart." },
  { speaker: "EXPERT", text: "Read hue, value, chroma aloud." },
  { speaker: "EXPERT", text: "Then pour water and time the drink." },
  { speaker: "CHILD", text: "The grey one drinks so slowly!" },
  { speaker: "EXPERT", text: "Exactly. Slow drainage left its colours behind." },
  { speaker: "EXPERT", text: "Dark and dull: low value, weak chroma." },
  { speaker: "EXPERT", text: "You read the witness well." },
] as const;
export const STRUCTURE_COLOR_DRAINAGE_OWNER = {
  topicId: "soil:structure-color-drainage", status: "segment",
  filmSrc: "/media/soil/structure-color-drainage-owner.mp4", cardLoopSrc: "",
  captionsSrc: "/media/soil/structure-color-drainage-owner.vtt", seconds: 80,
} as const;

export const PH_NUTRIENTS_FERTILITY_OWNER_LINES = [
  { speaker: "CHILD", text: "Why did one garden bed sulk?" },
  { speaker: "EXPERT", text: "Same seeds, same sun. The difference is pH, how acid the soil is." },
  { speaker: "EXPERT", text: "Too acid, and roots cannot reach their food." },
  { speaker: "CHILD", text: "Dip a test strip in each sample." },
  { speaker: "EXPERT", text: "Match the colour." },
  { speaker: "EXPERT", text: "Spread lime on the acid bed to lift its pH." },
  { speaker: "CHILD", text: "This strip says five, really acid?" },
  { speaker: "EXPERT", text: "Lime on, pH up, dinner served." },
  { speaker: "EXPERT", text: "That bed will stop sulking." },
] as const;
export const PH_NUTRIENTS_FERTILITY_OWNER = {
  topicId: "soil:ph-nutrients-fertility", status: "segment",
  filmSrc: "/media/soil/ph-nutrients-fertility-owner.mp4", cardLoopSrc: "",
  captionsSrc: "/media/soil/ph-nutrients-fertility-owner.vtt", seconds: 72,
} as const;

export type SoilFilmPreview = {
  segment: typeof PILOT_SEGMENT | typeof TEXTURE_SEGMENT | typeof FORMATION_HORIZONS_OWNER | typeof STRUCTURE_COLOR_DRAINAGE_OWNER | typeof PH_NUTRIENTS_FERTILITY_OWNER;
  lines: readonly { speaker: string; text: string }[];
  chapters: readonly { label: string; startSeconds: number }[];
  pauses: readonly { label: string; atSeconds: number }[];
};

/** Preview segment for a topic, or null. A preview is never the
 * full film — the manifest stays pending and the player labels it
 * a preview. */
export function soilFilmPreview(topicId: string): SoilFilmPreview | null {
  if (topicId === FORMATION_HORIZONS_OWNER.topicId)
    return { segment: FORMATION_HORIZONS_OWNER, lines: FORMATION_HORIZONS_OWNER_LINES, chapters: FORMATION_OWNER_CHAPTERS, pauses: FORMATION_OWNER_PAUSES };
  if (topicId === STRUCTURE_COLOR_DRAINAGE_OWNER.topicId)
    return { segment: STRUCTURE_COLOR_DRAINAGE_OWNER, lines: STRUCTURE_COLOR_DRAINAGE_OWNER_LINES, chapters: STRUCTURE_OWNER_CHAPTERS, pauses: STRUCTURE_OWNER_PAUSES };
  if (topicId === PH_NUTRIENTS_FERTILITY_OWNER.topicId)
    return { segment: PH_NUTRIENTS_FERTILITY_OWNER, lines: PH_NUTRIENTS_FERTILITY_OWNER_LINES, chapters: PH_OWNER_CHAPTERS, pauses: PH_OWNER_PAUSES };
  if (topicId === TEXTURE_SEGMENT.topicId)
    return { segment: TEXTURE_SEGMENT, lines: TEXTURE_SEGMENT_LINES, chapters: TEXTURE_CHAPTERS, pauses: TEXTURE_PAUSES };
  return null;
}

/** Owner-film chapters/pauses, one set per film, on its own
 * 8.04s scene boundaries and inside its own length. The cut-5
 * pilot timings (pause at 85s) outlived the 80s owner cut, and
 * structure/pH borrowed the texture insert's pinch pause —
 * both wrong on screen (council+blackbox 2026-12-31). */
export const FORMATION_OWNER_CHAPTERS = [
  { label: "Wonder", startSeconds: 0 },
  { label: "Discover", startSeconds: 24 },
  { label: "Try It", startSeconds: 56 },
] as const;
export const FORMATION_OWNER_PAUSES = [
  { label: "Predict: where did the pale band's bits go?", atSeconds: 40 },
  { label: "Choose what to check next", atSeconds: 72 },
] as const;
export const STRUCTURE_OWNER_CHAPTERS = [
  { label: "Wonder", startSeconds: 0 },
  { label: "Discover", startSeconds: 24 },
  { label: "Try It", startSeconds: 56 },
] as const;
export const STRUCTURE_OWNER_PAUSES = [
  { label: "Predict which pit drinks faster", atSeconds: 40 },
  { label: "Choose what to check next", atSeconds: 72 },
] as const;
export const PH_OWNER_CHAPTERS = [
  { label: "Wonder", startSeconds: 0 },
  { label: "Discover", startSeconds: 24 },
  { label: "Try It", startSeconds: 48 },
] as const;
export const PH_OWNER_PAUSES = [
  { label: "Predict which bed is too acid", atSeconds: 32 },
  { label: "Predict what the lime does next", atSeconds: 48 },
] as const;
