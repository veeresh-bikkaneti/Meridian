/** Lesson-film media manifest. Film status stays "pending" until the
 * landed true-motion film passes panel + owner eye/ear; narration
 * audio, captions, word timings and keyframe may land ahead of it.
 * One natural US female voice matching Ranger Fern (owner correction
 * 2026-12-28), mouths closed, voiceover only. Recorded narration for
 * every topic landed 2026-12-29; only meet-the-forest has a film. */
export interface ForestNarrationBlock {
  text: string;
  start: number;
  end: number;
}
export interface ForestLessonMedia {
  status: "pending";
  keyframeSrc?: string;
  filmSrc?: string;
  cardLoopSrc?: string;
  narrationSrc: string;
  captionsSrc: string;
  narrationTimingSrc: string;
  transcript: readonly ForestNarrationBlock[];
}
export const FOREST_LESSON_MEDIA: Record<string, ForestLessonMedia> = {
  "forest:meet-the-forest": {
    status: "pending",
    keyframeSrc: "/media/forest/meet-the-forest-keyframe.webp",
    filmSrc: "/media/forest/meet-the-forest.mp4",
    cardLoopSrc: "/media/forest/meet-the-forest-card-loop.mp4",
    narrationSrc: "/media/forest/meet-the-forest.opus",
    captionsSrc: "/media/forest/meet-the-forest.vtt",
    narrationTimingSrc: "/media/forest/meet-the-forest.narration.json",
    transcript: [
      { text: "Maya the explorer and Ranger Fern step under tall trees.", start: 0.5, end: 5.22 },
      { text: "Sunlight sparkles through the leaves like gold coins.", start: 8.0, end: 11.24 },
      { text: "Fern points up: the canopy is the leafy roof.", start: 15.0, end: 18.4 },
      { text: "Below it, smaller trees and shrubs grow in the understory.", start: 22.0, end: 25.6 },
      { text: "Fallen leaves cover the forest floor, where tiny creatures hide.", start: 29.0, end: 33.44 },
      { text: "Roots drink water underground, the trunk holds the tree up, branches spread the leaves to catch sunlight, and leaves make food for the tree.", start: 37.0, end: 44.16 },
      { text: "Look at the plate with each question and touch each part: roots, trunk, branches, leaves.", start: 49.0, end: 55.12 },
      { text: "Then look for the three layers: canopy, understory and forest floor.", start: 58.0, end: 62.6 },
      { text: "Notice where sunlight lands and where shade keeps the ground cool and damp.", start: 66.0, end: 70.52 },
    ],
  },
  "forest:trunk-diameter": {
    status: "pending",
    narrationSrc: "/media/forest/trunk-diameter.opus",
    captionsSrc: "/media/forest/trunk-diameter.vtt",
    narrationTimingSrc: "/media/forest/trunk-diameter.narration.json",
    transcript: [
      { text: "Maya hugs a trunk but cannot reach around it.", start: 0, end: 2.562 },
      { text: "Ranger Fern smiles: foresters have clever tools for that.", start: 2.912, end: 6.659 },
      { text: "The distance around a trunk is its circumference.", start: 7.009, end: 9.623 },
      { text: "The straight distance across is its diameter, and diameter equals circumference divided by pi, about 3.14.", start: 9.973, end: 17.966 },
      { text: "Foresters measure diameter at breast height, 4.5 feet or 1.37 metres above the ground, so everyone measures at the same place.", start: 18.316, end: 27.953 },
      { text: "A diameter tape wraps around and reads diameter directly.", start: 28.303, end: 32.048 },
      { text: "A Biltmore stick is held at a set distance from the eye; align one edge with one side of the trunk and read where the other side crosses the marks.", start: 32.398, end: 41.112 },
      { text: "Wrap a string around a cup, measure the string, then divide by 3.14 to estimate the width across.", start: 41.462, end: 48.184 },
      { text: "Then hold a ruler at arm's length and sight across the cup to feel how a Biltmore stick works.", start: 48.534, end: 53.852 },
    ],
  },
  "forest:tree-height": {
    status: "pending",
    narrationSrc: "/media/forest/tree-height.opus",
    captionsSrc: "/media/forest/tree-height.vtt",
    narrationTimingSrc: "/media/forest/tree-height.narration.json",
    transcript: [
      { text: "The treetop is far above Maya's head.", start: 0, end: 2.177 },
      { text: "Ranger Fern unrolls a tape on level ground: triangles will do the climbing.", start: 2.527, end: 7.407 },
      { text: "Stand on level ground and measure the horizontal distance to the trunk.", start: 7.757, end: 11.847 },
      { text: "Sight the top: the sight line, the ground and the trunk form a right triangle.", start: 12.197, end: 16.759 },
      { text: "At a 45 degree angle the sight line climbs one foot for each foot forward, so height above your eyes equals your distance.", start: 17.109, end: 24.581 },
      { text: "A clinometer reads that angle.", start: 24.931, end: 26.826 },
      { text: "Its percent scale reads rise per hundred feet of horizontal distance: height above eye level equals distance times percent divided by 100.", start: 27.176, end: 36.717 },
      { text: "On level ground only, add your eye height at the end.", start: 37.067, end: 40.075 },
      { text: "The tangent of an angle is how much the sight line climbs for each foot forward, so height above your eyes is distance times that tangent.", start: 40.425, end: 48.699 },
      { text: "Walk back until the treetop sights at 45 degrees on level ground.", start: 49.049, end: 53.159 },
      { text: "Your horizontal distance plus eye height estimates the tree height.", start: 53.509, end: 57.244 },
      { text: "Then read the percent scale to the top and to the base.", start: 57.594, end: 60.652 },
    ],
  },
  "forest:succession": {
    status: "pending",
    narrationSrc: "/media/forest/succession.opus",
    captionsSrc: "/media/forest/succession.vtt",
    narrationTimingSrc: "/media/forest/succession.narration.json",
    transcript: [
      { text: "Maya finds a sunny clearing full of flowers where tall trees once stood.", start: 0, end: 4.156 },
      { text: "Is the forest gone, or beginning again?", start: 4.506, end: 6.74 },
      { text: "After a disturbance such as fire, wind or harvest, sun-loving grasses and flowers often arrive first.", start: 7.09, end: 13.869 },
      { text: "Shrubs and young trees follow, then taller trees shade the ground and a mature forest can develop.", start: 14.219, end: 20.014 },
      { text: "This gradual change is succession.", start: 20.364, end: 22.391 },
      { text: "Primary succession starts where there is no soil, such as bare rock.", start: 22.741, end: 26.572 },
      { text: "Secondary succession starts where soil remains after a disturbance.", start: 26.922, end: 31.06 },
      { text: "The path is not fixed: seeds nearby, soil, water, climate and new disturbances all change what grows.", start: 31.41, end: 38.3 },
      { text: "Line up picture cards: clearing, grasses, shrubs, young trees, mature forest.", start: 38.65, end: 43.458 },
      { text: "Then shuffle one card \u2014 a new storm \u2014 and discuss how the path changes.", start: 43.808, end: 48.204 },
    ],
  },
  "forest:spacing-and-plots": {
    status: "pending",
    narrationSrc: "/media/forest/spacing-and-plots.opus",
    captionsSrc: "/media/forest/spacing-and-plots.vtt",
    narrationTimingSrc: "/media/forest/spacing-and-plots.narration.json",
    transcript: [
      { text: "Counting every tree in a whole forest would take forever.", start: 0, end: 3.009 },
      { text: "Ranger Fern marks one small plot instead.", start: 3.359, end: 6.187 },
      { text: "Trees planted in rows have spacing between them.", start: 6.537, end: 9.432 },
      { text: "If trees stand 10 feet apart in a square pattern, each tree has 100 square feet.", start: 9.782, end: 15.014 },
      { text: "One acre holds 43,560 square feet, so trees per acre equals 43,560 divided by spacing squared.", start: 15.364, end: 25.595 },
      { text: "Foresters also count trees in a sample plot and expand: a tenth-acre plot count times 10 estimates trees per acre.", start: 25.945, end: 33.784 },
      { text: "The expansion factor is 1 divided by the plot size in acres.", start: 34.134, end: 38.355 },
      { text: "Count chairs in one marked square of the classroom, then expand to estimate chairs in the whole room.", start: 38.705, end: 44.294 },
      { text: "Check by counting all of them.", start: 44.644, end: 46.308 },
    ],
  },
  "forest:basal-area-and-volume": {
    status: "pending",
    narrationSrc: "/media/forest/basal-area-and-volume.opus",
    captionsSrc: "/media/forest/basal-area-and-volume.vtt",
    narrationTimingSrc: "/media/forest/basal-area-and-volume.narration.json",
    transcript: [
      { text: "Two forests have the same number of trees, but one feels much fuller.", start: 0, end: 3.854 },
      { text: "Ranger Fern measures trunk thickness to explain why.", start: 4.204, end: 7.371 },
      { text: "Basal area is the cross-section area of a trunk at breast height.", start: 7.721, end: 11.643 },
      { text: "In square feet it is about 0.005454 times diameter in inches squared.", start: 11.993, end: 18.871 },
      { text: "Add the basal areas in a plot and expand to per acre to compare how fully stocked stands are.", start: 19.221, end: 25.041 },
      { text: "A log is roughly a cylinder, so volume grows with diameter squared and length.", start: 25.391, end: 30.175 },
      { text: "The International quarter-inch log rule estimates board feet in each 4-foot section from the small-end diameter inside the bark.", start: 30.525, end: 38.385 },
      { text: "Compare paper circles of different diameters: doubling diameter makes area about four times bigger.", start: 38.735, end: 44.981 },
      { text: "Then stack short cylinders to see volume grow with length.", start: 45.331, end: 48.569 },
    ],
  },
  "forest:fire-and-stewardship": {
    status: "pending",
    narrationSrc: "/media/forest/fire-and-stewardship.opus",
    captionsSrc: "/media/forest/fire-and-stewardship.vtt",
    narrationTimingSrc: "/media/forest/fire-and-stewardship.narration.json",
    transcript: [
      { text: "Smoke curls through the pines, but Ranger Fern is calm.", start: 0, end: 3.442 },
      { text: "A trained crew is using fire on purpose, with a careful plan.", start: 3.792, end: 7.558 },
      { text: "Prescribed fire is planned and controlled by trained crews under chosen weather conditions.", start: 7.908, end: 13.58 },
      { text: "A low fire can consume surface fuels like fallen needles and small brush, lowering the chance of a severe wildfire.", start: 13.93, end: 21.346 },
      { text: "It does not always open the canopy; where openings already exist or are created, more sunlight reaches the floor and light-loving seedlings can grow.", start: 21.696, end: 31.126 },
      { text: "Stewards combine measurements \u2014 diameter, height, spacing, basal area \u2014 with succession and fire to plan care for each site.", start: 31.476, end: 39.184 },
      { text: "Sort cards into helps and harms for a pine stand: thick brush, a planned low fire, seedlings in sunlight, a severe wildfire.", start: 39.534, end: 47.901 },
      { text: "Discuss why timing and training matter.", start: 48.251, end: 50.287 },
    ],
  },
};
