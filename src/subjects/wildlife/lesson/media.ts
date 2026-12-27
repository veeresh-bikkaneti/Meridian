/**
 * Wildlife media sidecar — film and narration status per
 * lesson, keyed by lesson id. The frozen LessonFilmSchema
 * stores captions/transcript paths but no video path, so
 * video paths belong here once films exist. Today every
 * film is honestly MISSING: the player hook renders a
 * storyboard fallback and the packet marks AC-3 incomplete.
 * The beta waiver covers educator sign-off only, not films.
 */
export interface LessonMedia {
  film: "missing";
  /** Same-origin relative video path once produced. */
  videoPath: string | null;
  captionsVtt: string | null;
  transcript: string | null;
  narration: "browser-voice-fallback";
}

const MISSING: LessonMedia = {
  film: "missing",
  videoPath: null,
  captionsVtt: null,
  transcript: null,
  narration: "browser-voice-fallback",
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
