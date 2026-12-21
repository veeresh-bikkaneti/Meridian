/** Coursework display helpers — split from coursework.ts so the
 * shared end-screen components import these two pure functions
 * without pulling the whole COURSEWORK record into their chunk;
 * the record stays in the lazy per-subject case configs. */
/** Certificate lines: the name is typed on-device, shown only on
 * the certificate the learner saves — never stored or sent. */
export function certificateLines(name: string, stationLabel: string): string[] {
  const shown = name.trim().slice(0, 40) || "A Meridian explorer";
  return ["Certificate of completion", shown, `finished the ${stationLabel} station`, "Meridian — free for kids"];
}

/** Tap-to-load embed: nocookie host, captions on, no autoplay
 * until the tap that creates the iframe. */
export function videoEmbedUrl(youtubeId: string): string {
  return `https://www.youtube-nocookie.com/embed/${youtubeId}?cc_load_policy=1&rel=0`;
}
