/**
 * Wildlife media sidecar — film and narration status per
 * lesson, keyed by lesson id. The frozen LessonFilmSchema
 * stores captions/transcript paths but no video path, so
 * video paths belong here once films exist. Today every
 * film is honestly MISSING (0 of 7): the lesson renders an
 * honest still-being-made note with the story, diagram and
 * text standing on their own — no fake player, no slideshow
 * passed off as a film, nothing locked behind the film.
 * The beta waiver covers educator sign-off only, not films;
 * AC-3 stays incomplete until each topic's animated film
 * (Wonder / Discover / Try It, two untimed pauses, captions,
 * matching transcript) is produced and wired here.
 */
export interface LessonMedia {
  film: "missing";
  /** Same-origin relative video path once produced. */
  videoPath: string | null;
  captionsVtt: string | null;
  transcript: string | null;
  /** Narration runs through the injected voice port; see voice-port.ts. */
  narration: "voice-port";
}

const MISSING: LessonMedia = {
  film: "missing",
  videoPath: null,
  captionsVtt: null,
  transcript: null,
  narration: "voice-port",
};

export const WILDLIFE_MEDIA: Record<string, LessonMedia> = {
  "wildlife-lesson-habitat": MISSING,
  "wildlife-lesson-signs": MISSING,
  "wildlife-lesson-id": MISSING,
  "wildlife-lesson-food-webs": MISSING,
  "wildlife-lesson-populations": MISSING,
  "wildlife-lesson-migration": MISSING,
  "wildlife-lesson-management": MISSING,
};

/** Films delivered / owed, for the packet and board — never player copy. */
export const WILDLIFE_FILMS_DELIVERED = 0;
export const WILDLIFE_FILMS_OWED = Object.keys(WILDLIFE_MEDIA).length;

export function mediaForLesson(lessonId: string): LessonMedia {
  return WILDLIFE_MEDIA[lessonId] ?? MISSING;
}

/** Same-origin relative path guard for future media assets. */
export function isSameOriginPath(path: string): boolean {
  return (
    path.length > 0 &&
    !path.startsWith("//") &&
    !/^[a-z][a-z0-9+.-]*:/i.test(path) &&
    !path.split("/").includes("..") &&
    !/[\s\\]/.test(path)
  );
}
