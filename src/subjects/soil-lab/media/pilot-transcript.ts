/** Pilot segment transcript — must match the shipped WebVTT word for
 * word (proved in pilot-captions.test.ts). Cut 5 (hook+story+rain/roots+demo+water-travel+letter-band
 * teaching+recap+closing, 89s, rebuilt from raw segments). Full length, still a preview: manifest stays pending until
 * panel + human ear pass. */
export const PILOT_SEGMENT_LINES = [
  { speaker: "CHILD", text: "Who stacked the stripes under the prairie?" },
  { speaker: "EXPERT", text: "Time did, with help. Climate, living things, land shape, parent material, and time make soil, layer by layer. Each band is a horizon." },
  { speaker: "EXPERT", text: "Rain and roots do the slow work. Water carries tiny bits downward. Living things mix the top. Given enough time, bands appear." },
  { speaker: "EXPERT", text: "Loose dark top. Dark topsoil, where roots feed. Pale band, washed out. Browner band, where bits gather. Broken rock. Then bedrock — solid rock. Digging stops." },
  { speaker: "EXPERT", text: "Watch the water travel. It washes the pale band clean, then drops its load in the browner band below." },
  { speaker: "CHILD", text: "So the bands are a story water wrote?" },
  { speaker: "CHILD", text: "So the pale one is where things washed away?" },
  { speaker: "EXPERT", text: "Exactly." },
  { speaker: "EXPERT", text: "Scientists name each band with a letter. O, loose dark top. A, dark topsoil. E, pale washed band. B, browner band. C, broken rock — parent material, what soil forms from. R, solid bedrock." },
  { speaker: "CHILD", text: "Top to bottom: O, A, E, B, C, R — and not every soil has every layer." },
  { speaker: "EXPERT", text: "Ready to read a pit yourself?" },
  { speaker: "CHILD", text: "Let's dig in!" },
] as const;
export const PILOT_SEGMENT = {
  topicId: "soil:formation-horizons",
  status: "segment",
  filmSrc: "/media/soil/formation-horizons-pilot-cut5.mp4",
  cardLoopSrc: "/media/soil/formation-horizons-card-loop-cut1.mp4",
  captionsSrc: "/media/soil/formation-horizons-pilot-cut5.vtt",
  seconds: 89,
} as const;

/** Preview segment for a topic, or null: only formation-horizons
 * has one today. A preview is never the full film — the manifest
 * stays pending and the player labels it a preview. */
export function soilFilmPreview(topicId: string): typeof PILOT_SEGMENT | null {
  return topicId === PILOT_SEGMENT.topicId ? PILOT_SEGMENT : null;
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
