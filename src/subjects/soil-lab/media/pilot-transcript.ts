/** Pilot segment transcript — must match the shipped WebVTT word for
 * word (proved in pilot-captions.test.ts). Segment only (hook+story);
 * the full 84s film stays pending until demo+recap motion lands. */
export const PILOT_SEGMENT_LINES = [
  { speaker: "CHILD", text: "Who stacked the stripes under the prairie?" },
  { speaker: "EXPERT", text: "Time did, with help. Climate, living things, land shape, parent material, and time make soil, layer by layer. Each band is a horizon." },
] as const;
export const PILOT_SEGMENT = {
  topicId: "soil:formation-horizons",
  status: "segment",
  filmSrc: "/media/soil/formation-horizons-pilot-cut1.mp4",
  cardLoopSrc: "/media/soil/formation-horizons-card-loop-cut1.mp4",
  captionsSrc: "/media/soil/formation-horizons-pilot-cut1.vtt",
  seconds: 24,
} as const;

/** Preview segment for a topic, or null: only formation-horizons
 * has one today. A preview is never the full film — the manifest
 * stays pending and the player labels it a preview. */
export function soilFilmPreview(topicId: string): typeof PILOT_SEGMENT | null {
  return topicId === PILOT_SEGMENT.topicId ? PILOT_SEGMENT : null;
}
