/** Lesson-film media manifest. Film status stays "pending" until the
 * landed true-motion film passes panel + owner eye/ear; narration
 * audio, captions, word timings and keyframe may land ahead of it.
 * One natural US female voice matching Ranger Fern (owner correction 2026-12-28), mouths closed, voiceover only. */
export const FOREST_LESSON_MEDIA: Record<string, {
  status: "pending";
  keyframeSrc: string;
  filmSrc: string;
  cardLoopSrc: string;
  narrationSrc: string;
  captionsSrc: string;
  narrationTimingSrc: string;
  transcript: readonly string[];
}> = {
  "forest:meet-the-forest": {
    status: "pending",
    keyframeSrc: "/media/forest/meet-the-forest-keyframe.webp",
    filmSrc: "/media/forest/meet-the-forest.mp4",
    cardLoopSrc: "/media/forest/meet-the-forest-card-loop.mp4",
    narrationSrc: "/media/forest/meet-the-forest.opus",
    captionsSrc: "/media/forest/meet-the-forest.vtt",
    narrationTimingSrc: "/media/forest/meet-the-forest.narration.json",
    transcript: [
      "Maya the explorer and Ranger Fern step under tall trees.",
      "Sunlight sparkles through the leaves like gold coins.",
      "Fern points up: the canopy is the leafy roof.",
      "Below it, smaller trees and shrubs grow in the understory.",
      "Fallen leaves cover the forest floor, where tiny creatures hide.",
      "Roots drink water underground, the trunk holds the tree up, branches spread the leaves to catch sunlight, and leaves make food for the tree.",
      "Look at the plate with each question and touch each part: roots, trunk, branches, leaves.",
      "Then look for the three layers: canopy, understory and forest floor.",
      "Notice where sunlight lands and where shade keeps the ground cool and damp.",
    ],
  },
};
