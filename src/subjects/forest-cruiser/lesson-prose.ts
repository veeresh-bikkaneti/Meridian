/** Longer Forest lesson prose, keyed by lesson id (schema v1 stays strict).
 * Learner-facing only: no source URLs or verification material here. */
export interface ForestFlowStep { title: string; caption: string }
export interface ForestLessonProse {
  hook: string; story: string; demo: string; recap: string;
  checklist: string[]; flow: ForestFlowStep[];
  filmScript: { chapter: string; script: string }[]; storyboard: string[];
}
export const FOREST_LESSON_PROSE: Record<string, ForestLessonProse> = {
 "forest-lesson-meet-the-forest": {
  "hook": "Maya the explorer and Ranger Fern step under tall trees. Sunlight sparkles through the leaves like gold coins.",
  "story": "Fern points up: the canopy is the leafy roof. Below it, smaller trees and shrubs grow in the understory. Fallen leaves cover the forest floor, where tiny creatures hide. Roots drink water underground, the trunk holds the tree up, branches spread the leaves to catch sunlight, and leaves make food for the tree.",
  "demo": "Look at the plate with each question and touch each part: roots, trunk, branches, leaves. Then look for the three layers: canopy, understory and forest floor. Notice where sunlight lands and where shade keeps the ground cool and damp.",
  "recap": "Explorer recap: shade-tolerant plants can grow with little light, while sun-loving plants need bright openings. Field-ready recap: a habitat must supply food, water, shelter and space. Master recap: changing one layer, such as removing canopy trees, changes light, water and homes in the layers below.",
  "checklist": [
   "parts of a tree",
   "forest layers",
   "sunlight and water",
   "habitat homes"
  ],
  "flow": [
   {
    "title": "Sunlight arrives",
    "caption": "Sunlight first reaches the leafy canopy."
   },
   {
    "title": "Leaves catch light",
    "caption": "Leaves use sunlight and water to make food for the tree."
   },
   {
    "title": "Shade falls below",
    "caption": "The canopy shades the understory and forest floor."
   },
   {
    "title": "Homes in every layer",
    "caption": "Different living things find food and shelter in each layer."
   }
  ],
  "filmScript": [
   {
    "chapter": "wonder",
    "script": "Maya asks why the forest feels like a tall green house with many floors."
   },
   {
    "chapter": "discover",
    "script": "Ranger Fern tours roots, trunk, branches, leaves, canopy, understory and forest floor."
   },
   {
    "chapter": "try-it",
    "script": "Pause and point to the layer where you would look for a nesting bird, then tap to continue."
   }
  ],
  "storyboard": [
   "Warm storybook scene: Maya and Ranger Fern explore meet the forest \u2014 Maya asks why the forest feels like a tall green house with many floors.",
   "Warm storybook scene: Maya and Ranger Fern explore meet the forest \u2014 Ranger Fern tours roots, trunk, branches, leaves, canopy, understory and forest floor.",
   "Warm storybook scene: Maya and Ranger Fern explore meet the forest \u2014 Pause and point to the layer where you would look for a nesting bird, then tap to continue."
  ]
 },
 "forest-lesson-trunk-diameter": {
  "hook": "Maya hugs a trunk but cannot reach around it. Ranger Fern smiles: foresters have clever tools for that.",
  "story": "The distance around a trunk is its circumference. The straight distance across is its diameter, and diameter equals circumference divided by pi, about 3.14. Foresters measure diameter at breast height, 4.5 feet or 1.37 metres above the ground, so everyone measures at the same place. A diameter tape wraps around and reads diameter directly. A Biltmore stick is held at a set distance from the eye; align one edge with one side of the trunk and read where the other side crosses the marks.",
  "demo": "Wrap a string around a cup, measure the string, then divide by 3.14 to estimate the width across. Then hold a ruler at arm's length and sight across the cup to feel how a Biltmore stick works.",
  "recap": "Explorer recap: a diameter tape is marked so the around-reading already shows the across-width. Field-ready recap: on a slope, measure from the uphill side so the 4.5-foot height is consistent. Master recap: a Biltmore reading is an estimate; a tape is more exact for an uneven trunk, and averaging two sides helps.",
  "checklist": [
   "around versus across",
   "measuring at breast height",
   "using a Biltmore stick",
   "reading a diameter tape"
  ],
  "flow": [
   {
    "title": "Hold at set distance",
    "caption": "Hold the Biltmore stick the calibrated distance from your eye."
   },
   {
    "title": "Align one edge",
    "caption": "Line one edge up with the left side of the trunk at breast height."
   },
   {
    "title": "Sight the other side",
    "caption": "Without moving your head, see where the right side crosses the stick."
   },
   {
    "title": "Read the diameter",
    "caption": "The mark there estimates diameter \u2014 unlike a tape, nothing wraps around."
   }
  ],
  "filmScript": [
   {
    "chapter": "wonder",
    "script": "Maya cannot hug the whole trunk, so how can anyone measure its width?"
   },
   {
    "chapter": "discover",
    "script": "Ranger Fern shows circumference, diameter, breast height, tape and Biltmore stick."
   },
   {
    "chapter": "try-it",
    "script": "Pause and predict the diameter of a trunk that measures 31.4 inches around."
   }
  ],
  "storyboard": [
   "Warm storybook scene: Maya and Ranger Fern explore trunk diameter \u2014 Maya cannot hug the whole trunk, so how can anyone measure its width?",
   "Warm storybook scene: Maya and Ranger Fern explore trunk diameter \u2014 Ranger Fern shows circumference, diameter, breast height, tape and Biltmore stick.",
   "Warm storybook scene: Maya and Ranger Fern explore trunk diameter \u2014 Pause and predict the diameter of a trunk that measures 31.4 inches around."
  ]
 },
 "forest-lesson-tree-height": {
  "hook": "The treetop is far above Maya's head. Ranger Fern unrolls a tape on level ground: triangles will do the climbing.",
  "story": "Stand on level ground and measure the horizontal distance to the trunk. Sight the top: the sight line, the ground and the trunk form a right triangle. At a 45 degree angle the sight line climbs one foot for each foot forward, so height above your eyes equals your distance. A clinometer reads that angle. Its percent scale reads rise per hundred feet of horizontal distance: height above eye level equals distance times percent divided by 100. On level ground only, add your eye height at the end. The tangent of an angle is how much the sight line climbs for each foot forward, so height above your eyes is distance times that tangent.",
  "demo": "Walk back until the treetop sights at 45 degrees on level ground. Your horizontal distance plus eye height estimates the tree height. Then read the percent scale to the top and to the base.",
  "recap": "Explorer recap: bigger angle at the same distance means a taller tree. Field-ready recap: keep signs \u2014 a base reading below eye level is negative and adds height. Master recap: on a slope, height equals horizontal distance times top percent minus base percent, divided by 100.",
  "checklist": [
   "similar triangles",
   "clinometer angles",
   "percent slope readings",
   "height on a slope"
  ],
  "flow": [
   {
    "title": "Measure horizontal distance",
    "caption": "On level ground, measure the horizontal distance to the trunk."
   },
   {
    "title": "Draw the eye-level line",
    "caption": "Imagine a flat line from your eyes to the trunk."
   },
   {
    "title": "Sight the top",
    "caption": "The clinometer sight line climbs to the treetop."
   },
   {
    "title": "Compute and add eye height",
    "caption": "Distance times the tangent of the angle, plus eye height, gives tree height."
   },
   {
    "title": "On a slope",
    "caption": "Use signed top and base percents: distance times their difference over 100, and do not add eye height again."
   }
  ],
  "filmScript": [
   {
    "chapter": "wonder",
    "script": "How tall is that tree if nobody can climb it with a tape?"
   },
   {
    "chapter": "discover",
    "script": "Ranger Fern builds the triangle: level ground, horizontal distance, clinometer, eye height."
   },
   {
    "chapter": "try-it",
    "script": "Pause and work out the height from a 45 degree sighting 40 feet away."
   }
  ],
  "storyboard": [
   "Warm storybook scene: Maya and Ranger Fern explore tree height \u2014 How tall is that tree if nobody can climb it with a tape?",
   "Warm storybook scene: Maya and Ranger Fern explore tree height \u2014 Ranger Fern builds the triangle: level ground, horizontal distance, clinometer, eye height.",
   "Warm storybook scene: Maya and Ranger Fern explore tree height \u2014 Pause and work out the height from a 45 degree sighting 40 feet away."
  ]
 },
 "forest-lesson-succession": {
  "hook": "Maya finds a sunny clearing full of flowers where tall trees once stood. Is the forest gone, or beginning again?",
  "story": "After a disturbance such as fire, wind or harvest, sun-loving grasses and flowers often arrive first. Shrubs and young trees follow, then taller trees shade the ground and a mature forest can develop. This gradual change is succession. Primary succession starts where there is no soil, such as bare rock. Secondary succession starts where soil remains after a disturbance. The path is not fixed: seeds nearby, soil, water, climate and new disturbances all change what grows.",
  "demo": "Line up picture cards: clearing, grasses, shrubs, young trees, mature forest. Then shuffle one card \u2014 a new storm \u2014 and discuss how the path changes.",
  "recap": "Explorer recap: early plants love sun; later trees can tolerate shade when young. Field-ready recap: leftover soil, roots and seeds make secondary succession faster than primary. Master recap: managers predict succession but keep checking, because site conditions steer the path.",
  "checklist": [
   "disturbance",
   "stages of regrowth",
   "primary and secondary succession",
   "paths differ by site"
  ],
  "flow": [
   {
    "title": "Disturbance opens space",
    "caption": "Fire, wind or harvest lets sunlight reach the ground."
   },
   {
    "title": "Early plants arrive",
    "caption": "Grasses and flowers that love sun grow first."
   },
   {
    "title": "Shrubs and young trees",
    "caption": "Woody plants rise and begin to shade the ground."
   },
   {
    "title": "Mature forest",
    "caption": "Tall trees form a canopy; the path still varies by site."
   }
  ],
  "filmScript": [
   {
    "chapter": "wonder",
    "script": "A clearing full of flowers \u2014 is the forest gone or starting over?"
   },
   {
    "chapter": "discover",
    "script": "Ranger Fern walks the stages from disturbance to mature forest."
   },
   {
    "chapter": "try-it",
    "script": "Pause and put the stage cards in order before the answer appears."
   }
  ],
  "storyboard": [
   "Warm storybook scene: Maya and Ranger Fern explore forest succession \u2014 A clearing full of flowers \u2014 is the forest gone or starting over?",
   "Warm storybook scene: Maya and Ranger Fern explore forest succession \u2014 Ranger Fern walks the stages from disturbance to mature forest.",
   "Warm storybook scene: Maya and Ranger Fern explore forest succession \u2014 Pause and put the stage cards in order before the answer appears."
  ]
 },
 "forest-lesson-spacing-and-plots": {
  "hook": "Counting every tree in a whole forest would take forever. Ranger Fern marks one small plot instead.",
  "story": "Trees planted in rows have spacing between them. If trees stand 10 feet apart in a square pattern, each tree has 100 square feet. One acre holds 43,560 square feet, so trees per acre equals 43,560 divided by spacing squared. Foresters also count trees in a sample plot and expand: a tenth-acre plot count times 10 estimates trees per acre. The expansion factor is 1 divided by the plot size in acres.",
  "demo": "Count chairs in one marked square of the classroom, then expand to estimate chairs in the whole room. Check by counting all of them.",
  "recap": "Explorer recap: closer spacing means more trees per acre. Field-ready recap: a bigger plot needs a smaller expansion factor. Master recap: plots must be spread fairly across the stand, or the estimate can mislead.",
  "checklist": [
   "rows and spacing",
   "sample plots",
   "trees per acre",
   "expanding a plot count"
  ],
  "flow": [
   {
    "title": "Mark a plot",
    "caption": "Measure a small sample plot inside the stand."
   },
   {
    "title": "Count the trees",
    "caption": "Count every tree inside the plot boundary."
   },
   {
    "title": "Find the factor",
    "caption": "A tenth-acre plot has an expansion factor of 10."
   },
   {
    "title": "Estimate per acre",
    "caption": "Multiply the count by the factor to estimate trees per acre."
   }
  ],
  "filmScript": [
   {
    "chapter": "wonder",
    "script": "Must we count every single tree in the forest?"
   },
   {
    "chapter": "discover",
    "script": "Ranger Fern marks a plot, counts, and expands to per-acre estimates."
   },
   {
    "chapter": "try-it",
    "script": "Pause and expand a plot count of 12 on a tenth-acre plot."
   }
  ],
  "storyboard": [
   "Warm storybook scene: Maya and Ranger Fern explore spacing and plots \u2014 Must we count every single tree in the forest?",
   "Warm storybook scene: Maya and Ranger Fern explore spacing and plots \u2014 Ranger Fern marks a plot, counts, and expands to per-acre estimates.",
   "Warm storybook scene: Maya and Ranger Fern explore spacing and plots \u2014 Pause and expand a plot count of 12 on a tenth-acre plot."
  ]
 },
 "forest-lesson-basal-area-and-volume": {
  "hook": "Two forests have the same number of trees, but one feels much fuller. Ranger Fern measures trunk thickness to explain why.",
  "story": "Basal area is the cross-section area of a trunk at breast height. In square feet it is about 0.005454 times diameter in inches squared. Add the basal areas in a plot and expand to per acre to compare how fully stocked stands are. A log is roughly a cylinder, so volume grows with diameter squared and length. The International quarter-inch log rule estimates board feet in each 4-foot section from the small-end diameter inside the bark.",
  "demo": "Compare paper circles of different diameters: doubling diameter makes area about four times bigger. Then stack short cylinders to see volume grow with length.",
  "recap": "Explorer recap: basal area uses diameter squared, so thick trunks count much more. Field-ready recap: per-acre basal area combines plot sums with expansion. Master recap: log rules allow for taper and saw kerf, so estimates differ by rule; name the rule you used.",
  "checklist": [
   "basal area of a trunk",
   "basal area per acre",
   "log volume",
   "International quarter-inch log rule"
  ],
  "flow": [
   {
    "title": "Measure diameter",
    "caption": "Measure diameter at breast height."
   },
   {
    "title": "Square it",
    "caption": "Basal area grows with diameter squared."
   },
   {
    "title": "Sum the plot",
    "caption": "Add trunk basal areas inside the sample plot."
   },
   {
    "title": "Expand to per acre",
    "caption": "Multiply by the expansion factor, then estimate log volume by rule."
   }
  ],
  "filmScript": [
   {
    "chapter": "wonder",
    "script": "Same tree count, different fullness \u2014 what are we missing?"
   },
   {
    "chapter": "discover",
    "script": "Ranger Fern turns diameter into basal area and logs into board feet."
   },
   {
    "chapter": "try-it",
    "script": "Pause and estimate the basal area of a 20-inch trunk."
   }
  ],
  "storyboard": [
   "Warm storybook scene: Maya and Ranger Fern explore basal area and volume \u2014 Same tree count, different fullness \u2014 what are we missing?",
   "Warm storybook scene: Maya and Ranger Fern explore basal area and volume \u2014 Ranger Fern turns diameter into basal area and logs into board feet.",
   "Warm storybook scene: Maya and Ranger Fern explore basal area and volume \u2014 Pause and estimate the basal area of a 20-inch trunk."
  ]
 },
 "forest-lesson-fire-and-stewardship": {
  "hook": "Smoke curls through the pines, but Ranger Fern is calm. A trained crew is using fire on purpose, with a careful plan.",
  "story": "Prescribed fire is planned and controlled by trained crews under chosen weather conditions. A low fire can consume surface fuels like fallen needles and small brush, lowering the chance of a severe wildfire. It does not always open the canopy; where openings already exist or are created, more sunlight reaches the floor and light-loving seedlings can grow. Stewards combine measurements \u2014 diameter, height, spacing, basal area \u2014 with succession and fire to plan care for each site.",
  "demo": "Sort cards into helps and harms for a pine stand: thick brush, a planned low fire, seedlings in sunlight, a severe wildfire. Discuss why timing and training matter.",
  "recap": "Explorer recap: surface fuels are the burnable material on the ground. Field-ready recap: goals differ by site, so plans differ. Master recap: measure first, state the goal, choose tools, then monitor regrowth and adjust.",
  "checklist": [
   "prescribed fire",
   "canopy light",
   "regrowth after fire",
   "planning forest care"
  ],
  "flow": [
   {
    "title": "Trained crew plans",
    "caption": "Crews check weather, goals and safety before any fire."
   },
   {
    "title": "Controlled low fire",
    "caption": "The planned fire consumes surface fuels."
   },
   {
    "title": "Sunlight reaches floor",
    "caption": "Through existing or created openings, light reaches seedlings."
   },
   {
    "title": "Regrowth is monitored",
    "caption": "Stewards measure regrowth and adjust the plan."
   }
  ],
  "filmScript": [
   {
    "chapter": "wonder",
    "script": "Why would anyone light a fire in a forest on purpose?"
   },
   {
    "chapter": "discover",
    "script": "Ranger Fern follows a trained crew through a prescribed fire and regrowth."
   },
   {
    "chapter": "try-it",
    "script": "Pause and choose the safest plan for a stand with heavy surface fuel."
   }
  ],
  "storyboard": [
   "Warm storybook scene: Maya and Ranger Fern explore fire and stewardship \u2014 Why would anyone light a fire in a forest on purpose?",
   "Warm storybook scene: Maya and Ranger Fern explore fire and stewardship \u2014 Ranger Fern follows a trained crew through a prescribed fire and regrowth.",
   "Warm storybook scene: Maya and Ranger Fern explore fire and stewardship \u2014 Pause and choose the safest plan for a stand with heavy surface fuel."
  ]
 }
};
