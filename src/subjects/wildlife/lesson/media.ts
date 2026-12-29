/**
 * Wildlife media sidecar — film and narration status per
 * lesson, keyed by lesson id. The frozen LessonFilmSchema
 * stores captions/transcript paths but no video path, so
 * video paths belong here.
 *
 * Honest state (2026-12-28): recorded narration is 7 of 7 —
 * natural-tone US male voiceover (Kokoro am_michael, en-US)
 * rendered locally from the lesson prose, with WebVTT
 * captions, a transcript, and word timings for follow-along
 * highlighting in assets/wildlife/manifest.json. Films are
 * 7 of 7: every topic has a true-motion film wired below
 * with a silent 4 s card loop; no fake player, no
 * slideshow passed off as a film, nothing locked behind a
 * film. Since 2026-12-28 the recorded narration is muxed
 * INTO each film MP4 (the film itself speaks; captions and
 * word timings unchanged), and the true-motion opening
 * scene loops forward under the full narration, so films
 * run 39.8-68.5 s. They are not yet the full 75-90 s
 * multi-scene Wonder/Discover/Try It films, so AC-3 stays
 * incomplete on scene coverage/length. The beta waiver covers educator
 * sign-off only, not films. Everything loads on tap only.
 */
export interface LessonMedia {
  film: "present" | "missing";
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

/** Films delivered / still owed, for the packet and board — never player copy. */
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
