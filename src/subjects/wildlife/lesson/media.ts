/**
 * Wildlife media sidecar — film and narration status per
 * lesson, keyed by lesson id. The frozen LessonFilmSchema
 * stores captions/transcript paths but no video path, so
 * video paths belong here.
 *
 * Honest state (2026-12-29): recorded narration is 7 of 7 —
 * natural-tone US male voiceover (Kokoro am_michael, en-US)
 * rendered locally from the lesson prose, with WebVTT
 * captions, a transcript, and measured word timings for
 * follow-along highlighting (narration-timings.ts, pinned
 * to assets/wildlife/manifest.json by test). The 7 MP4s
 * are DARK PREVIEWS, not finished films: the narration is
 * muxed in and the true-motion opening scene (12-15 s)
 * loops under it (39.8-68.5 s), with a silent 4 s card
 * loop beside each. No new scenes are to be generated
 * until the owner decides how the full films will be made
 * (2026-12-29), so AC-3 stays incomplete on scene
 * coverage/length and nothing is locked behind a preview.
 * habitat, id and populations are native 854x480 again
 * (restored from the pre-mux sources in git history,
 * re-muxed with the same narration); the other four
 * previews are native 640x360. Migration pilot
 * (owner-chosen 2026-12-29, awaiting owner quality
 * approval before other topics follow): five generated
 * true-motion scenes (dawn departure, stopover wetlands,
 * four flyways, road/corridor, succession/recap) cut to
 * the 61.2 s narration with US female TTS (Kokoro af_heart) muxed in — casting match for the female avatar, mouths closed voiceover, owner correction 2026-12-29 superseding the male narrator for this character;
 * 854x480, no looped scene. It stays labelled a dark
 * preview until the owner approves the pilot. Owner
 * ruling 2026-12-30: film cap raised 1.16 MB -> 8 MB
 * for quality (1.16 MB at 61 s forced ~97 kbps video,
 * visibly pixelated) and lip sync required for the
 * speaking avatar. Muse weekly video limit hit;
 * Wan 2.2 + MuseTalk ZeroGPU fallback tested
 * 2026-12-30: anonymous calls error (ZeroGPU quota is
 * charged to a signed-in account), so regeneration
 * awaits signed-in free quota. The beta waiver covers
 * educator sign-off only, not films. Loads on tap only.
 */
export interface LessonMedia {
  film: "present" | "missing";
  /** Every wired MP4 is a labelled dark preview, not a finished film. */
  filmKind: "dark-preview";
  /** Same-origin relative video path once produced. */
  videoPath: string | null;
  /** Silent 4 s card loop beside the film, once produced. */
  cardPath: string | null;
  captionsVtt: string;
  transcript: string;
  /** Recorded narration audio (Opus), all 7 topics. */
  narrationPath: string;
  narration: "recorded";
  /** Word-timing manifest shared by every topic. */
  manifest: string;
}

const MANIFEST = "assets/wildlife/manifest.json";
const FILMS_PRESENT = new Set([
  "wildlife-lesson-habitat",
  "wildlife-lesson-signs",
  "wildlife-lesson-id",
  "wildlife-lesson-food-webs",
  "wildlife-lesson-populations",
  "wildlife-lesson-migration",
  "wildlife-lesson-management",
]);

function mediaFor(slug: string): LessonMedia {
  const present = FILMS_PRESENT.has(slug);
  return {
    film: present ? "present" : "missing",
    filmKind: "dark-preview",
    videoPath: present ? `assets/wildlife/${slug}.mp4` : null,
    cardPath: present ? `assets/wildlife/${slug}-card.mp4` : null,
    captionsVtt: `assets/wildlife/${slug}.vtt`,
    transcript: `assets/wildlife/${slug}.transcript.txt`,
    narrationPath: `assets/wildlife/${slug}.opus`,
    narration: "recorded",
    manifest: MANIFEST,
  };
}

export const WILDLIFE_MEDIA: Record<string, LessonMedia> = {
  "wildlife-lesson-habitat": mediaFor("wildlife-lesson-habitat"),
  "wildlife-lesson-signs": mediaFor("wildlife-lesson-signs"),
  "wildlife-lesson-id": mediaFor("wildlife-lesson-id"),
  "wildlife-lesson-food-webs": mediaFor("wildlife-lesson-food-webs"),
  "wildlife-lesson-populations": mediaFor("wildlife-lesson-populations"),
  "wildlife-lesson-migration": mediaFor("wildlife-lesson-migration"),
  "wildlife-lesson-management": mediaFor("wildlife-lesson-management"),
};

/** Owner-approved film size cap (raised 2026-12-30 for quality). */
export const WILDLIFE_FILM_CAP_BYTES = 8_000_000;

/** Player-facing honest label for every preview. */
export const WILDLIFE_FILM_PREVIEW_NOTE =
  "Film preview: the opening scene loops while the lesson is read " +
  "aloud. The full film is still being made — the words and " +
  "narration below are the whole lesson.";

/** Preview clips wired / still owed, for the packet and board. */
export const WILDLIFE_FILMS_DELIVERED = FILMS_PRESENT.size;
export const WILDLIFE_FILMS_OWED =
  Object.keys(WILDLIFE_MEDIA).length - WILDLIFE_FILMS_DELIVERED;
/** Recorded narration topics delivered (of 7). */
export const WILDLIFE_NARRATION_DELIVERED = Object.keys(WILDLIFE_MEDIA).length;

export function mediaForLesson(lessonId: string): LessonMedia {
  return WILDLIFE_MEDIA[lessonId] ?? mediaFor(lessonId);
}

/** Same-origin relative path guard for media assets. */
export function isSameOriginPath(path: string): boolean {
  return (
    path.length > 0 &&
    !path.startsWith("//") &&
    !/^[a-z][a-z0-9+.-]*:/i.test(path) &&
    !path.split("/").includes("..") &&
    !/[\s\\]/.test(path)
  );
}

/**
 * Kokoro narration casting (owner 2026-12-30: keep Kokoro,
 * deliberate clear human tone, distinct voice per character
 * and module, mood via wording/punctuation/pauses/pace).
 * Existing approved recordings are kept, not bulk
 * re-recorded: six topics am_michael (clear US male,
 * unhurried), Migration af_heart (clear US female, casting
 * match for the female avatar). New or corrected audio
 * uses the per-topic voice below, generous grammar pauses
 * (comma < sentence < paragraph), measured word timings.
 * Character voices for dialogue: Dr. Mara af_heart, Kai
 * am_puck (youthful US male) — consistent wherever they
 * speak. Listening check 2026-12-30: no topic sounds
 * rushed (39.8-68.5 s for 4 paragraphs); Migration was
 * the flat/distributed-timing case and is cured by
 * measured alignment, not re-recording.
 */
export const WILDLIFE_NARRATION_VOICES: Record<
  string,
  { voice: string; character: string; mood: string; why: string }
> = {
  "wildlife-lesson-habitat": { voice: "am_michael", character: "narrator", mood: "warm, curious", why: "clear US male, approved recording kept" },
  "wildlife-lesson-signs": { voice: "am_michael", character: "narrator", mood: "quiet, detective-calm", why: "clear US male, approved recording kept" },
  "wildlife-lesson-id": { voice: "am_michael", character: "narrator", mood: "precise, upbeat on discoveries", why: "clear US male, approved recording kept" },
  "wildlife-lesson-food-webs": { voice: "am_michael", character: "narrator", mood: "dusk-calm, slower on cascade", why: "clear US male, approved recording kept" },
  "wildlife-lesson-populations": { voice: "am_michael", character: "narrator", mood: "measured, serious on limits", why: "clear US male, approved recording kept" },
  "wildlife-lesson-migration": { voice: "af_heart", character: "Dr. Mara", mood: "bright, wondering", why: "clear US female, casting match for female avatar" },
  "wildlife-lesson-management": { voice: "am_michael", character: "narrator", mood: "practical, hopeful", why: "clear US male, approved recording kept" },
};
export const WILDLIFE_CHARACTER_VOICES = {
  "Dr. Mara": "af_heart",
  Kai: "am_puck",
} as const;
