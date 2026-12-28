/** Lesson-film media manifest. Film status stays "pending" until a
 * true-motion film lands and passes panel + owner eye/ear; narration
 * audio, captions, word timings and keyframe may land ahead of it.
 * One natural US male narrator, mouths closed, voiceover only. */
export const FOREST_LESSON_MEDIA: Record<string, {
  status: "pending";
  keyframeSrc: string;
  narrationSrc: string;
  captionsSrc: string;
  narrationTimingSrc: string;
  transcript: readonly string[];
}> = {
  "forest:meet-the-forest": {
    status: "pending",
    keyframeSrc: "/media/forest/meet-the-forest-keyframe.webp",
    narrationSrc: "/media/forest/meet-the-forest.opus",
    captionsSrc: "/media/forest/meet-the-forest.vtt",
    narrationTimingSrc: "/media/forest/meet-the-forest.narration.json",
    transcript: [
      "Why does the forest feel like a tall green house with many floors?",
      "Look up. The canopy is the leafy roof, where sunlight first lands.",
      "Below it, smaller trees and shrubs grow in the understory, in cool green shade.",
      "Fallen leaves cover the forest floor, where tiny creatures hide and hunt.",
      "Roots drink water underground. The trunk holds the tree up. Branches spread the leaves to catch sunlight, and leaves make food for the tree.",
      "Every layer is a home. A habitat must supply food, water, shelter, and space.",
      "Pause and point: where would you look for a nesting bird?",
      "Sun-loving plants need bright openings. Shade-tolerant plants grow with little light.",
      "Change one layer, and light, water, and homes change below. Ready to explore the forest house?",
    ],
  },
};
