/** Lesson-film media manifest. Film status stays "pending" until the
 * landed true-motion film passes panel + owner eye/ear; narration
 * audio, captions, word timings and keyframe may land ahead of it.
 * One natural US female voice matching Ranger Fern (owner correction
 * 2026-12-28), speaking lip-sync required in final films (owner 2026-12-28/29); sequences PARKED 2026-12-29 (static+VO and layered pilots rejected, local 3D not viable); generated films 2-7 owed on video quota reset. Recorded narration for
 * every topic landed 2026-12-29; only meet-the-forest has a film.
 * Word timings are measured from the recorded audio (owner
 * direction 2026-12-29), never interpolated guesses: forced
 * alignment, with defective spans re-measured at waveform
 * energy valleys. A test rejects zero-width/interpolated spans. */
export interface ForestNarrationBlock {
  text: string;
  start: number;
  end: number;
  /** Measured [start, end] seconds per word in `text`, in order. */
  words: readonly (readonly [number, number])[];
}
export interface ForestLessonMedia {
  status: "pending";
  keyframeSrc?: string;
  filmSrc?: string;
  cardLoopSrc?: string;
  /** Interim sequences PARKED 2026-12-29: rejected pilots unwired;
   * generated film owed on video quota reset. */
  sequenceStatus?: "parked";
  /** 3D pilot segment: INCOMPLETE, never final film. */
  pilotIncomplete?: true;
  narrationSrc: string;
  captionsSrc: string;
  narrationTimingSrc: string;
  transcript: readonly ForestNarrationBlock[];
}
/** Honest kid-facing label for an unfinished pilot segment. */
export const FOREST_PILOT_PREVIEW_LABEL =
  "Sneak peek: this short preview is not the finished film yet.";

export const FOREST_LESSON_MEDIA: Record<string, ForestLessonMedia> = {
  "forest:meet-the-forest": {
    status: "pending",
    // Preview only until the finished film lands: never present
    // this player as the final film (blackbox 2026-12-31).
    pilotIncomplete: true,
    keyframeSrc: "/media/forest/meet-the-forest-keyframe.webp",
    filmSrc: "/media/forest/meet-the-forest.mp4",
    cardLoopSrc: "/media/forest/meet-the-forest-card-loop.mp4",
    narrationSrc: "/media/forest/meet-the-forest.opus",
    captionsSrc: "/media/forest/meet-the-forest.vtt",
    narrationTimingSrc: "/media/forest/meet-the-forest.narration.json",
    transcript: [
      { text: "Maya the explorer and Ranger Fern step under tall trees.", start: 0.36, end: 5.22, words: [[0.36,1.02],[1.02,1.44],[1.44,1.82],[1.82,2.66],[2.66,3.06],[3.06,3.48],[3.48,3.92],[3.92,4.26],[4.26,4.68],[4.68,6.44]] },
      { text: "Sunlight sparkles through the leaves like gold coins.", start: 8.0, end: 11.24, words: [[8.2,8.68],[8.68,9.18],[9.18,9.42],[9.42,9.62],[9.62,9.86],[9.86,10.28],[10.28,10.6],[10.6,12.08]] },
      { text: "Fern points up: the canopy is the leafy roof.", start: 15.0, end: 18.4, words: [[15.08,15.36],[15.36,15.68],[15.68,16.26],[16.36,16.56],[16.56,16.82],[16.82,17.3],[17.3,17.58],[17.58,18.02],[18.02,19.36]] },
      { text: "Below it, smaller trees and shrubs grow in the understory.", start: 22.0, end: 25.6, words: [[22.16,22.48],[22.48,22.96],[23.04,23.38],[23.38,23.68],[23.68,23.92],[23.92,24.18],[24.18,24.52],[24.52,24.68],[24.68,24.98],[24.98,26.7]] },
      { text: "Fallen leaves cover the forest floor, where tiny creatures hide.", start: 29.0, end: 33.44, words: [[29.08,29.38],[29.38,29.82],[29.82,30.22],[30.22,30.74],[30.74,30.8],[30.8,31.22],[31.22,31.94],[31.94,32.42],[32.42,32.86],[32.86,34.26]] },
      { text: "Roots drink water underground, the trunk holds the tree up, branches spread the leaves to catch sunlight, and leaves make food for the tree.", start: 37.0, end: 44.16, words: [[37.12,37.42],[37.42,37.7],[37.7,38],[38,38.58],[38.58,39.04],[39.04,39.28],[39.28,39.52],[39.52,39.7],[39.7,39.84],[39.84,40.09],[40.09,40.7],[40.7,41.18],[41.18,41.38],[41.38,41.58],[41.58,41.76],[41.76,42],[42,42.34],[42.34,42.98],[42.98,43.22],[43.22,43.44],[43.44,43.64],[43.64,43.8],[43.8,43.94],[43.94,49.14]] },
      { text: "Look at the plate with each question and touch each part: roots, trunk, branches, leaves.", start: 49.0, end: 55.12, words: [[49.14,49.3],[49.3,49.44],[49.44,49.62],[49.62,49.84],[49.84,50.08],[50.08,50.32],[50.32,50.8],[50.8,51.34],[51.34,51.62],[51.62,52.02],[52.02,52.52],[52.52,53.13],[53.13,53.79],[53.79,55.13],[55.13,55.5]] },
      { text: "Then look for the three layers: canopy, understory and forest floor.", start: 58.0, end: 62.6, words: [[58.08,58.5],[58.5,58.72],[58.72,58.9],[58.9,59.08],[59.08,59.28],[59.28,59.7],[60.12,60.58],[60.82,61.52],[61.74,61.98],[61.98,62.22],[62.22,62.8]] },
      { text: "Notice where sunlight lands and where shade keeps the ground cool and damp.", start: 66.0, end: 70.52, words: [[66.14,66.4],[66.4,66.7],[66.7,67.04],[67.04,67.6],[67.6,68.06],[68.06,68.38],[68.38,68.7],[68.7,69],[69,69.18],[69.18,69.46],[69.46,69.9],[69.9,70.14],[70.14,70.54]] },
    ],
  },
  "forest:trunk-diameter": {
    status: "pending",
    narrationSrc: "/media/forest/trunk-diameter.opus",
    captionsSrc: "/media/forest/trunk-diameter.vtt",
    narrationTimingSrc: "/media/forest/trunk-diameter.narration.json",
    transcript: [
      { text: "Maya hugs a trunk but cannot reach around it.", start: 0, end: 2.562, words: [[0,0.46],[0.46,0.68],[0.68,0.88],[0.88,1.2],[1.3,1.52],[1.52,1.76],[1.76,2.02],[2.02,2.28],[2.28,2.82]] },
      { text: "Ranger Fern smiles: foresters have clever tools for that.", start: 2.912, end: 6.659, words: [[2.912,3.53],[3.53,3.88],[3.88,4.4],[5.08,5.28],[5.28,5.66],[5.66,5.88],[5.88,6.24],[6.24,6.46],[6.46,6.92]] },
      { text: "The distance around a trunk is its circumference.", start: 7.009, end: 9.623, words: [[7.2,7.3],[7.3,7.68],[7.68,7.96],[7.96,8.2],[8.2,8.5],[8.5,8.74],[8.74,8.96],[8.96,9.32]] },
      { text: "The straight distance across is its diameter, and diameter equals circumference divided by pi, about 3.14.", start: 9.973, end: 17.966, words: [[10.12,10.3],[10.3,10.6],[10.6,11.02],[11.02,11.52],[11.52,11.8],[11.8,12.06],[12.06,12.46],[13.08,13.32],[13.32,13.7],[13.7,14.22],[14.22,14.86],[14.86,15.3],[15.3,15.62],[15.62,16.16],[16.44,16.74],[17.18,17.8]] },
      { text: "Foresters measure diameter at breast height, 4.5 feet or 1.37 metres above the ground, so everyone measures at the same place.", start: 18.316, end: 27.953, words: [[18.52,19.02],[19.02,19.34],[19.34,19.84],[19.84,20.16],[20.16,20.42],[20.42,20.72],[21.52,22.1],[22.1,22.42],[22.42,22.86],[23.28,24],[24,24.52],[24.52,24.82],[24.82,25],[25,25.36],[25.82,25.98],[25.98,26.44],[26.44,26.8],[26.8,27.14],[27.14,27.28],[27.28,27.52],[27.52,27.94]] },
      { text: "A diameter tape wraps around and reads diameter directly.", start: 28.303, end: 32.048, words: [[28.5,28.64],[28.64,29.02],[29.02,29.52],[29.52,29.8],[29.8,30.32],[30.32,30.68],[30.68,30.96],[30.96,31.38],[31.38,31.94]] },
      { text: "A Biltmore stick is held at a set distance from the eye; align one edge with one side of the trunk and read where the other side crosses the marks.", start: 32.398, end: 41.112, words: [[32.62,32.74],[32.96,33.22],[33.22,33.42],[33.42,33.72],[33.72,33.88],[33.88,34.16],[34.16,34.24],[34.24,34.46],[34.46,34.84],[34.84,35.1],[35.1,35.28],[35.28,35.68],[36.2,36.48],[36.48,36.82],[36.82,37.06],[37.06,37.34],[37.34,37.58],[37.58,37.78],[37.78,37.98],[37.98,38.08],[38.08,38.34],[38.34,38.84],[38.84,39.12],[39.12,39.34],[39.34,39.46],[39.46,39.72],[39.72,40.08],[40.08,40.38],[40.38,40.72],[40.72,41.02]] },
      { text: "Wrap a string around a cup, measure the string, then divide by 3.14 to estimate the width across.", start: 41.462, end: 48.184, words: [[41.66,41.84],[41.84,42.1],[42.1,42.32],[42.32,42.6],[42.6,42.78],[42.78,43.06],[43.46,43.56],[43.56,43.86],[43.86,44.2],[44.64,44.94],[44.94,45.16],[45.16,45.52],[45.9,46.46],[46.46,47.04],[47.04,47.16],[47.16,47.42],[47.42,47.56],[47.56,48.1]] },
      { text: "Then hold a ruler at arm's length and sight across the cup to feel how a Biltmore stick works.", start: 48.534, end: 53.852, words: [[48.68,48.86],[48.86,49.04],[49.04,49.26],[49.26,49.46],[49.46,49.74],[49.74,50.08],[50.08,50.4],[50.4,50.68],[50.68,50.9],[50.9,51.24],[51.24,51.46],[51.46,51.74],[51.74,52.14],[52.14,52.4],[52.4,52.62],[52.62,52.74],[52.92,53.18],[53.18,53.38],[53.38,53.82]] },
    ],
  },
  "forest:tree-height": {
    status: "pending",
    sequenceStatus: "parked",
    pilotIncomplete: true,
    filmSrc: "/media/forest/tree-height-pilot.mp4",
    cardLoopSrc: "/media/forest/tree-height-card-loop.mp4",
    narrationSrc: "/media/forest/tree-height.opus",
    captionsSrc: "/media/forest/tree-height.vtt",
    narrationTimingSrc: "/media/forest/tree-height.narration.json",
    transcript: [
      { text: "The treetop is far above Maya's head.", start: 0, end: 2.177, words: [[0,0.28],[0.5,0.68],[0.68,0.96],[0.96,1.22],[1.22,1.46],[1.46,1.92],[1.92,2.4]] },
      { text: "Ranger Fern unrolls a tape on level ground: triangles will do the climbing.", start: 2.527, end: 7.407, words: [[2.98,3.38],[3.38,3.64],[3.64,4.28],[4.28,4.4],[4.4,4.54],[4.54,4.76],[4.76,5.02],[5.02,5.56],[5.9,6.38],[6.38,6.66],[6.66,6.8],[6.8,6.98],[6.98,7.3]] },
      { text: "Stand on level ground and measure the horizontal distance to the trunk.", start: 7.757, end: 11.847, words: [[7.98,8.26],[8.26,8.52],[8.52,8.76],[8.76,9.24],[9.24,9.7],[9.7,9.96],[9.96,10.12],[10.12,10.71],[10.71,11.14],[11.14,11.42],[11.42,11.54],[11.54,11.86]] },
      { text: "Sight the top: the sight line, the ground and the trunk form a right triangle.", start: 12.197, end: 16.759, words: [[12.42,12.6],[12.6,12.8],[12.8,13.18],[13.56,13.68],[13.68,13.92],[13.92,14.28],[14.52,14.62],[14.62,14.92],[14.92,15.12],[15.12,15.24],[15.24,15.5],[15.5,15.74],[15.74,15.94],[15.94,16.2],[16.2,16.62]] },
      { text: "At a 45 degree angle the sight line climbs one foot for each foot forward, so height above your eyes equals your distance.", start: 17.109, end: 24.581, words: [[17.26,17.42],[17.42,17.74],[17.74,17.96],[17.96,18.36],[18.36,18.76],[18.94,19.02],[19.02,19.24],[19.24,19.56],[19.56,19.92],[19.92,20.32],[20.32,20.56],[20.56,20.78],[20.78,21.02],[21.02,21.26],[21.26,21.66],[22.08,22.34],[22.34,22.58],[22.58,22.82],[22.82,23.04],[23.04,23.38],[23.38,23.8],[23.8,24.06],[24.06,24.5]] },
      { text: "A clinometer reads that angle.", start: 24.931, end: 26.826, words: [[25.18,25.26],[25.26,25.7],[25.7,26.18],[26.18,26.46],[26.46,26.86]] },
      { text: "Its percent scale reads rise per hundred feet of horizontal distance: height above eye level equals distance times percent divided by 100.", start: 27.176, end: 36.717, words: [[27.46,27.54],[27.54,27.9],[27.9,28.38],[28.38,28.78],[28.78,29.26],[29.26,29.46],[29.46,29.78],[29.78,30.1],[30.1,30.62],[30.62,30.72],[30.72,31.5],[31.5,31.82],[31.82,32.44],[32.44,32.78],[32.78,33.1],[33.1,33.48],[33.48,34.04],[34.04,34.68],[34.68,35.28],[35.28,35.7],[35.7,36.14],[36.14,36.66]] },
      { text: "On level ground only, add your eye height at the end.", start: 37.067, end: 40.075, words: [[37.24,37.42],[37.42,37.7],[37.7,38.06],[38.06,38.48],[38.74,38.88],[38.88,39.06],[39.06,39.3],[39.3,39.46],[39.46,39.62],[39.62,39.74],[39.74,40]] },
      { text: "The tangent of an angle is how much the sight line climbs for each foot forward, so height above your eyes is distance times that tangent.", start: 40.425, end: 48.699, words: [[40.66,40.76],[40.76,41.16],[41.16,41.28],[41.28,41.48],[41.48,41.74],[41.74,42.2],[42.2,42.42],[42.42,42.64],[42.64,42.88],[42.88,43.08],[43.08,43.38],[43.38,43.7],[43.7,44],[44,44.26],[44.26,44.54],[44.54,44.86],[45.38,45.62],[45.62,45.86],[45.86,46.12],[46.12,46.34],[46.34,46.68],[46.68,47.12],[47.12,47.42],[47.42,47.88],[47.88,48.18],[48.18,48.9]] },
      { text: "Walk back until the treetop sights at 45 degrees on level ground.", start: 49.049, end: 53.159, words: [[49.24,49.46],[49.46,49.84],[49.84,50.08],[50.08,50.3],[50.42,50.66],[50.66,50.96],[50.96,51.32],[51.32,51.7],[51.7,52.2],[52.2,52.46],[52.46,52.68],[52.68,53.16]] },
      { text: "Your horizontal distance plus eye height estimates the tree height.", start: 53.509, end: 57.244, words: [[53.68,53.88],[53.88,54.34],[54.34,54.9],[54.9,55.32],[55.32,55.6],[55.6,56.06],[56.06,56.46],[56.46,56.76],[56.76,56.94],[56.94,57.28]] },
      { text: "Then read the percent scale to the top and to the base.", start: 57.594, end: 60.652, words: [[57.74,58],[58,58.26],[58.26,58.46],[58.46,58.66],[58.66,59],[59,59.18],[59.18,59.34],[59.34,59.7],[59.7,60.02],[60.02,60.12],[60.12,60.24],[60.24,60.56]] },
    ],
  },
  "forest:succession": {
    status: "pending",
    narrationSrc: "/media/forest/succession.opus",
    captionsSrc: "/media/forest/succession.vtt",
    narrationTimingSrc: "/media/forest/succession.narration.json",
    transcript: [
      { text: "Maya finds a sunny clearing full of flowers where tall trees once stood.", start: 0, end: 4.156, words: [[0,0.48],[0.48,0.82],[0.82,1.2],[1.2,1.34],[1.34,1.74],[1.74,1.88],[1.88,2.06],[2.06,2.4],[2.4,2.92],[2.92,3.22],[3.22,3.44],[3.44,3.82],[3.82,4.14]] },
      { text: "Is the forest gone, or beginning again?", start: 4.506, end: 6.74, words: [[4.51,4.73],[4.73,5.04],[5.04,5.32],[5.32,5.74],[5.74,6.02],[6.02,6.3],[6.3,6.92]] },
      { text: "After a disturbance such as fire, wind or harvest, sun-loving grasses and flowers often arrive first.", start: 7.09, end: 13.869, words: [[7.44,7.6],[7.6,7.67],[7.67,8.08],[8.08,8.42],[8.42,8.6],[8.6,9.11],[9.11,9.61],[9.61,9.92],[9.92,10.42],[11.14,11.42],[11.42,11.96],[11.96,12.16],[12.16,12.54],[12.54,12.98],[12.98,13.34],[13.34,14]] },
      { text: "Shrubs and young trees follow, then taller trees shade the ground and a mature forest can develop.", start: 14.0, end: 20.014, words: [[14,14.86],[14.86,15.02],[15.02,15.3],[15.3,15.56],[15.56,16],[16.44,16.7],[16.7,16.94],[16.94,17.3],[17.3,17.58],[17.58,17.8],[17.8,18.14],[18.14,18.46],[18.46,18.64],[18.64,18.98],[18.98,19.38],[19.38,19.64],[19.64,20.02]] },
      { text: "This gradual change is succession.", start: 20.364, end: 22.391, words: [[20.48,20.74],[20.74,21.1],[21.1,21.52],[21.52,21.78],[21.78,22.2]] },
      { text: "Primary succession starts where there is no soil, such as bare rock.", start: 22.741, end: 26.572, words: [[23.14,23.28],[23.28,23.76],[23.76,24.26],[24.26,24.4],[24.4,24.68],[24.68,24.79],[24.79,24.9],[24.9,25.28],[25.62,25.78],[25.78,25.98],[25.98,26.2],[26.2,26.54]] },
      { text: "Secondary succession starts where soil remains after a disturbance.", start: 26.922, end: 31.06, words: [[27.32,27.5],[27.5,28.24],[28.24,28.82],[28.82,29.06],[29.06,29.38],[29.38,29.82],[29.82,30.3],[30.3,30.5],[30.5,30.8]] },
      { text: "The path is not fixed: seeds nearby, soil, water, climate and new disturbances all change what grows.", start: 31.41, end: 38.3, words: [[31.56,31.7],[31.7,31.88],[31.88,32.04],[32.04,32.32],[32.32,32.87],[32.87,33.08],[33.08,33.96],[34.42,34.72],[34.96,35.24],[35.58,35.88],[36,36.2],[36.2,36.32],[36.32,36.76],[36.76,37.3],[37.3,37.58],[37.58,37.82],[37.82,38.26]] },
      { text: "Line up picture cards: clearing, grasses, shrubs, young trees, mature forest.", start: 38.65, end: 43.458, words: [[39.04,39.2],[39.2,39.28],[39.28,39.5],[39.5,39.92],[40.64,40.76],[40.76,41.48],[41.64,41.78],[41.96,42.18],[42.18,42.5],[42.78,42.88],[42.88,43.38]] },
      { text: "Then shuffle one card \u2014 a new storm \u2014 and discuss how the path changes.", start: 43.808, end: 48.204, words: [[43.92,44.2],[44.2,44.4],[44.4,44.78],[44.78,45.1],[45.1,45.42],[45.42,45.56],[45.56,45.78],[45.78,46.16],[46.16,46.28],[46.28,46.64],[46.64,46.84],[46.84,47.16],[47.16,47.46],[47.46,47.52],[47.52,48.02]] },
    ],
  },
  "forest:spacing-and-plots": {
    status: "pending",
    narrationSrc: "/media/forest/spacing-and-plots.opus",
    captionsSrc: "/media/forest/spacing-and-plots.vtt",
    narrationTimingSrc: "/media/forest/spacing-and-plots.narration.json",
    transcript: [
      { text: "Counting every tree in a whole forest would take forever.", start: 0, end: 3.009, words: [[0,0.66],[0.66,1],[1,1.28],[1.28,1.48],[1.48,1.58],[1.58,1.84],[1.84,2.1],[2.1,2.34],[2.34,2.58],[2.58,3.18]] },
      { text: "Ranger Fern marks one small plot instead.", start: 3.359, end: 6.187, words: [[3.36,4],[4,4.44],[4.44,4.8],[4.8,5.14],[5.14,5.38],[5.38,5.64],[5.64,6.36]] },
      { text: "Trees planted in rows have spacing between them.", start: 6.537, end: 9.432, words: [[6.54,7],[7,7.36],[7.36,7.64],[7.64,8],[8,8.5],[8.5,8.8],[8.8,9.18],[9.18,9.72]] },
      { text: "If trees stand 10 feet apart in a square pattern, each tree has 100 square feet.", start: 9.782, end: 15.014, words: [[9.92,10.16],[10.16,10.46],[10.46,10.68],[10.68,11.06],[11.06,11.26],[11.26,11.64],[11.64,11.88],[11.88,11.96],[11.96,12.18],[12.18,12.68],[13.08,13.34],[13.34,13.54],[13.54,13.8],[13.8,14.2],[14.2,14.68],[14.68,15.08]] },
      { text: "One acre holds 43,560 square feet, so trees per acre equals 43,560 divided by spacing squared.", start: 15.364, end: 25.595, words: [[15.6,15.82],[15.82,16.08],[16.08,16.62],[17.36,18.28],[18.28,18.98],[18.98,19.42],[19.7,19.92],[19.92,20.22],[20.22,20.46],[20.46,20.8],[20.8,21.56],[22.28,23.46],[23.46,24.34],[24.34,24.74],[24.74,25.1],[25.1,25.64]] },
      { text: "Foresters also count trees in a sample plot and expand: a tenth-acre plot count times 10 estimates trees per acre.", start: 25.945, end: 33.784, words: [[26.38,26.56],[26.56,27.02],[27.02,27.3],[27.3,27.58],[27.58,27.8],[27.8,27.96],[27.96,28.08],[28.08,28.6],[28.6,28.88],[28.88,29.48],[30.1,30.29],[30.29,30.89],[30.89,31],[31,31.44],[31.44,31.74],[31.74,32.32],[32.32,32.76],[32.76,33.18],[33.18,33.4],[33.4,33.82]] },
      { text: "The expansion factor is 1 divided by the plot size in acres.", start: 34.134, end: 38.355, words: [[34.34,34.54],[34.54,34.88],[34.88,35.4],[35.4,35.96],[35.96,36.2],[36.2,36.56],[36.56,36.86],[36.86,36.96],[36.96,37.22],[37.22,37.64],[37.64,37.92],[37.92,38.26]] },
      { text: "Count chairs in one marked square of the classroom, then expand to estimate chairs in the whole room.", start: 38.705, end: 44.294, words: [[38.88,39.2],[39.2,39.54],[39.54,39.8],[39.8,40.04],[40.04,40.26],[40.26,40.54],[40.54,40.7],[40.7,40.84],[40.84,41.28],[41.8,41.96],[41.96,42.3],[42.3,42.76],[42.76,42.96],[42.96,43.38],[43.38,43.62],[43.62,43.76],[43.76,43.96],[43.96,44.42]] },
      { text: "Check by counting all of them.", start: 44.644, end: 46.308, words: [[44.88,45.1],[45.1,45.34],[45.34,45.7],[45.7,45.98],[45.98,46.08],[46.08,46.54]] },
    ],
  },
  "forest:basal-area-and-volume": {
    status: "pending",
    narrationSrc: "/media/forest/basal-area-and-volume.opus",
    captionsSrc: "/media/forest/basal-area-and-volume.vtt",
    narrationTimingSrc: "/media/forest/basal-area-and-volume.narration.json",
    transcript: [
      { text: "Two forests have the same number of trees, but one feels much fuller.", start: 0, end: 3.854, words: [[0,0.42],[0.42,0.76],[0.76,1.04],[1.04,1.26],[1.26,1.48],[1.48,1.66],[1.66,1.85],[1.85,2.42],[2.42,2.7],[2.7,2.94],[2.94,3.14],[3.14,3.48],[3.48,3.94]] },
      { text: "Ranger Fern measures trunk thickness to explain why.", start: 4.204, end: 7.371, words: [[4.62,4.86],[4.86,5.02],[5.02,5.44],[5.7,5.92],[5.92,6.22],[6.22,6.6],[6.6,6.92],[6.92,7.6]] },
      { text: "Basal area is the cross-section area of a trunk at breast height.", start: 7.721, end: 11.643, words: [[8.06,8.26],[8.26,8.58],[8.58,9.04],[9.04,9.2],[9.48,9.78],[9.78,10.08],[10.08,10.28],[10.28,10.51],[10.51,10.75],[10.75,11.02],[11.02,11.28],[11.28,11.78]] },
      { text: "In square feet it is about 0.005454 times diameter in inches squared.", start: 11.993, end: 18.871, words: [[12.12,12.38],[12.38,12.6],[12.6,13],[13,13.07],[13.07,13.42],[13.42,13.72],[14.24,15.9],[15.9,17.18],[17.18,17.74],[17.74,18.12],[18.12,18.36],[18.36,18.9]] },
      { text: "Add the basal areas in a plot and expand to per acre to compare how fully stocked stands are.", start: 19.221, end: 25.041, words: [[19.36,19.6],[19.6,19.76],[19.76,20.04],[20.04,20.46],[20.46,20.7],[20.7,20.76],[20.76,21.06],[21.06,21.66],[21.66,21.92],[21.92,22.14],[22.14,22.32],[22.32,22.62],[22.62,23.14],[23.14,23.38],[23.38,23.76],[23.76,24.1],[24.1,24.42],[24.42,24.78],[24.8,25.3]] },
      { text: "A log is roughly a cylinder, so volume grows with diameter squared and length.", start: 25.391, end: 30.175, words: [[25.58,25.78],[25.78,26],[26,26.26],[26.26,26.56],[26.56,26.8],[26.8,27.08],[27.58,27.78],[27.78,28.1],[28.1,28.52],[28.52,28.82],[28.82,29.2],[29.2,29.68],[29.68,29.9],[29.9,30.24]] },
      { text: "The International quarter-inch log rule estimates board feet in each 4-foot section from the small-end diameter inside the bark.", start: 30.525, end: 38.385, words: [[30.66,30.86],[30.86,31.36],[31.78,32.02],[32.02,32.32],[32.32,32.7],[32.7,33.34],[33.34,33.78],[33.78,34.02],[34.02,34.28],[34.28,34.56],[34.82,34.96],[34.96,35.4],[35.4,35.96],[35.96,36.22],[36.48,36.74],[36.74,37.2],[37.2,37.8],[37.8,38.04],[38.04,38.34]] },
      { text: "Compare paper circles of different diameters: doubling diameter makes area about four times bigger.", start: 38.735, end: 44.981, words: [[39.02,39.24],[39.24,39.58],[39.58,39.98],[39.98,40.36],[40.36,40.68],[40.68,41.36],[42,42.26],[42.26,42.76],[42.76,43.24],[43.24,43.54],[43.54,43.96],[43.96,44.28],[44.28,44.6],[44.6,44.94]] },
      { text: "Then stack short cylinders to see volume grow with length.", start: 45.331, end: 48.569, words: [[45.48,45.76],[45.76,46],[46,46.34],[46.34,46.72],[46.72,47.18],[47.18,47.44],[47.44,47.8],[47.8,48.04],[48.04,48.26],[48.26,48.72]] },
    ],
  },
  "forest:fire-and-stewardship": {
    status: "pending",
    narrationSrc: "/media/forest/fire-and-stewardship.opus",
    captionsSrc: "/media/forest/fire-and-stewardship.vtt",
    narrationTimingSrc: "/media/forest/fire-and-stewardship.narration.json",
    transcript: [
      { text: "Smoke curls through the pines, but Ranger Fern is calm.", start: 0, end: 3.442, words: [[0,0.56],[0.56,0.84],[0.84,1.08],[1.08,1.28],[1.28,1.64],[2.02,2.14],[2.14,2.4],[2.62,2.78],[2.78,3.04],[3.04,3.52]] },
      { text: "A trained crew is using fire on purpose, with a careful plan.", start: 3.792, end: 7.558, words: [[4.06,4.14],[4.14,4.42],[4.42,4.68],[4.68,4.88],[4.88,5.18],[5.18,5.46],[5.46,5.66],[5.66,6.12],[6.4,6.58],[6.58,6.74],[6.74,6.98],[6.98,7.64]] },
      { text: "Prescribed fire is planned and controlled by trained crews under chosen weather conditions.", start: 7.908, end: 13.58, words: [[8.2,8.54],[8.54,8.96],[8.96,9.42],[9.42,9.8],[9.8,10.2],[10.2,10.58],[10.58,10.92],[10.92,11.2],[11.2,11.72],[11.72,12.22],[12.22,12.54],[12.54,12.88],[12.88,13.5]] },
      { text: "A low fire can consume surface fuels like fallen needles and small brush, lowering the chance of a severe wildfire.", start: 13.93, end: 21.346, words: [[14.16,14.26],[14.26,14.54],[14.54,14.88],[14.88,15.2],[15.2,15.5],[15.5,15.86],[15.86,16.22],[16.22,16.8],[16.8,17.16],[17.16,17.48],[17.48,17.9],[17.9,18.18],[18.18,18.68],[19.18,19.3],[19.3,19.6],[19.6,19.92],[19.92,20.2],[20.2,20.32],[20.32,20.56],[20.56,21.18]] },
      { text: "It does not always open the canopy; where openings already exist or are created, more sunlight reaches the floor and light-loving seedlings can grow.", start: 21.696, end: 31.126, words: [[21.8,21.98],[21.98,22.24],[22.24,22.5],[22.5,22.8],[22.8,23.1],[23.1,23.36],[23.36,23.66],[24.26,24.52],[24.52,24.94],[24.96,25.46],[25.46,25.98],[25.98,26.34],[26.34,26.56],[26.56,27.02],[27.48,27.72],[27.72,28.04],[28.04,28.5],[28.5,28.86],[28.86,29.18],[29.18,29.46],[29.72,30.02],[30.02,30.5],[30.5,30.78],[30.78,31.14]] },
      { text: "Stewards combine measurements \u2014 diameter, height, spacing, basal area \u2014 with succession and fire to plan care for each site.", start: 31.476, end: 39.184, words: [[31.72,32.12],[32.12,32.52],[32.52,33.08],[33.08,33.5],[33.5,33.86],[34.2,34.64],[34.64,35.51],[35.51,36.12],[36.12,36.32],[36.32,36.6],[36.6,36.82],[36.82,37.24],[37.24,37.58],[37.58,37.78],[37.78,38.06],[38.06,38.32],[38.32,38.58],[38.58,38.72],[38.72,38.92],[38.92,39.34]] },
      { text: "Sort cards into helps and harms for a pine stand: thick brush, a planned low fire, seedlings in sunlight, a severe wildfire.", start: 39.534, end: 47.901, words: [[39.94,40.06],[40.06,40.22],[40.22,40.54],[40.54,40.8],[40.8,41.04],[41.04,41.28],[41.28,41.56],[41.56,41.82],[41.82,41.88],[41.88,42.38],[43,43.1],[43.1,43.52],[43.8,43.96],[43.96,44.24],[44.24,44.52],[44.52,44.94],[45.24,45.66],[45.66,45.92],[45.92,46.28],[46.68,46.88],[46.88,47.08],[47.08,47.78]] },
      { text: "Discuss why timing and training matter.", start: 48.251, end: 50.287, words: [[48.52,48.72],[48.72,49.08],[49.08,49.44],[49.44,49.72],[49.72,49.92],[49.92,50.28]] },
    ],
  },
};
