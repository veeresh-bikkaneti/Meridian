/** Pilot segment transcript — must match the shipped WebVTT word for
 * word (proved in pilot-captions.test.ts). Cut 2 (hook+story+demo+recap+closing, 55s, dead air trimmed);
 * the full 84s film stays pending until two more motion segments land. */
export const PILOT_SEGMENT_LINES = [
  { speaker: "CHILD", text: "Who stacked the stripes under the prairie?" },
  { speaker: "EXPERT", text: "Time did, with help. Climate, living things, land shape, parent material, and time make soil, layer by layer. Each band is a horizon." },
  { speaker: "EXPERT", text: "Loose dark top. Dark topsoil, where roots feed. Pale band, washed out. Browner band, where bits gather. Broken rock. Then bedrock — solid rock. Digging stops." },
  { speaker: "CHILD", text: "So the pale one is where things washed away?" },
  { speaker: "EXPERT", text: "Exactly." },
  { speaker: "CHILD", text: "Top to bottom: O, A, E, B, C, R — and not every soil has every layer." },
  { speaker: "EXPERT", text: "Ready to read a pit yourself?" },
  { speaker: "CHILD", text: "Let's dig in!" },
] as const;
export const PILOT_SEGMENT = {
  topicId: "soil:formation-horizons",
  status: "segment",
  filmSrc: "/media/soil/formation-horizons-pilot-cut2.mp4",
  cardLoopSrc: "/media/soil/formation-horizons-card-loop-cut1.mp4",
  captionsSrc: "/media/soil/formation-horizons-pilot-cut2.vtt",
  seconds: 52,
} as const;

/** Preview segment for a topic, or null: only formation-horizons
 * has one today. A preview is never the full film — the manifest
 * stays pending and the player labels it a preview. */
export function soilFilmPreview(topicId: string): typeof PILOT_SEGMENT | null {
  return topicId === PILOT_SEGMENT.topicId ? PILOT_SEGMENT : null;
}
