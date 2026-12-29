/** Clue scenes — one answer-blind plate per question (plates are
 * reused across the topic ladder until unique plates land; see PR
 * Open list). Alt/label text never reveals the answer. */
export type FilmDescription = { scene: string; labelSetup: string; labelSolved: string };
export const CURRENT_ISSUE_FILMS: Record<string, FilmDescription> = {
  "current-issue:healthy-soil:crumbly-handful": {
    "scene": "healthy-soil-crumbly-handful",
    "labelSetup": "Maya holds a dark handful of soil that forms a soft ball and then crumbles in her fingers.",
    "labelSolved": "A painted storybook scene for healthy soil practice."
  },
  "current-issue:healthy-soil:sponge-and-roots": {
    "scene": "healthy-soil-sponge-and-roots",
    "labelSetup": "Two garden beds get the same rain, and a week later one is still moist with deep roots while the other is dry with shallow roots.",
    "labelSolved": "A painted storybook scene for healthy soil practice."
  },
  "current-issue:healthy-soil:two-beds-evidence": {
    "scene": "healthy-soil-two-beds-evidence",
    "labelSetup": "Bed A is dark and crumbly, soaks up rain in minutes, and roots reach deep; Bed B is pale, crusts over, sheds water, and roots stay shallow.",
    "labelSolved": "A painted storybook scene for healthy soil practice."
  },
  "current-issue:healthy-soil:defend-soil-plan": {
    "scene": "healthy-soil-defend-soil-plan",
    "labelSetup": "A grower must raise a thirsty crop on soil that is crumbly but low in organic matter, with limited irrigation and a dry spell forecast.",
    "labelSolved": "A painted storybook scene for healthy soil practice."
  },
  "current-issue:living-soil:worm-tunnels": {
    "scene": "living-soil-worm-tunnels",
    "labelSetup": "Leo finds worm tunnels and bits of leaf pulled down into damp soil under a log.",
    "labelSolved": "A painted storybook scene for living soil practice."
  },
  "current-issue:living-soil:leaf-to-plant-food": {
    "scene": "living-soil-leaf-to-plant-food",
    "labelSetup": "Fallen leaves in a moist corner slowly shrink, white threads spread through them, and nearby plants grow greener.",
    "labelSolved": "A painted storybook scene for living soil practice."
  },
  "current-issue:living-soil:compare-soil-life": {
    "scene": "living-soil-compare-soil-life",
    "labelSetup": "Field A has many worms, fast leaf decay, and roots laced with fungal threads; Field B has few worms, leaves that sit unchanged, and sparse roots, though both got the same fertilizer.",
    "labelSolved": "A painted storybook scene for living soil practice."
  },
  "current-issue:living-soil:protect-food-web": {
    "scene": "living-soil-protect-food-web",
    "labelSetup": "A farmer wants higher yields next season but soil life is declining after years of bare fallow and frequent deep tillage, and the budget allows only gradual change.",
    "labelSolved": "A painted storybook scene for living soil practice."
  },
  "current-issue:runoff:rain-carries": {
    "scene": "water-nutrients-runoff-rain-carries",
    "labelSetup": "Rain runs down a driveway toward a drain.",
    "labelSolved": "A painted storybook scene for runoff practice."
  },
  "current-issue:home:leaves-off-drive": {
    "scene": "water-nutrients-runoff-leaves-off-drive",
    "labelSetup": "Autumn leaves pile up on hard ground near a drain.",
    "labelSolved": "A painted storybook scene for home practice."
  },
  "current-issue:source:point-vs-nonpoint": {
    "scene": "water-nutrients-runoff-point-vs-nonpoint",
    "labelSetup": "One pipe drips; a whole hillside washes after rain.",
    "labelSolved": "A painted storybook scene for source practice."
  },
  "current-issue:water-nutrients-runoff:revise-the-plan": {
    "scene": "water-nutrients-runoff-revise-the-plan",
    "labelSetup": "A farm plan worked for a year. A wet spring changed things.",
    "labelSolved": "A painted storybook scene for water nutrients runoff practice."
  },
  "current-issue:soil-principles:bare-winter-bed": {
    "scene": "soil-principles-bare-winter-bed",
    "labelSetup": "Priya sees a garden bed sitting bare through winter rain while the bed beside it wears a thick layer of leaves.",
    "labelSolved": "A painted storybook scene for soil principles practice."
  },
  "current-issue:soil-principles:roots-and-cover": {
    "scene": "soil-principles-roots-and-cover",
    "labelSetup": "A field stays green with mixed cover plants between cash crops and is plowed only rarely, and its soil grows softer over time.",
    "labelSolved": "A painted storybook scene for soil principles practice."
  },
  "current-issue:soil-principles:judge-two-fields": {
    "scene": "soil-principles-judge-two-fields",
    "labelSetup": "Field A uses cover crops but tills deeply every season; Field B uses cover, diverse rotations, and minimal tillage, and shows better infiltration and more worms.",
    "labelSolved": "A painted storybook scene for soil principles practice."
  },
  "current-issue:soil-principles:adapt-principles-dryland": {
    "scene": "soil-principles-adapt-principles-dryland",
    "labelSetup": "On dry land, a cover crop can protect soil but may use moisture the cash crop needs, and grazing animals are available only part of the year.",
    "labelSolved": "A painted storybook scene for soil principles practice."
  },
  "current-issue:runoff:buffer-strip": {
    "scene": "cover-crops-tillage-buffer-strip",
    "labelSetup": "A bare field slopes down to a creek bank.",
    "labelSolved": "A painted storybook scene for runoff practice."
  },
  "current-issue:soil:cover-crop": {
    "scene": "cover-crops-tillage-cover-crop",
    "labelSetup": "A winter field stays green while neighbours sit bare.",
    "labelSolved": "A painted storybook scene for soil practice."
  },
  "current-issue:cover-crops-tillage:rye-vs-plow-tradeoff": {
    "scene": "cover-crops-tillage-rye-vs-plow-tradeoff",
    "labelSetup": "One slope planted to winter rye holds soil with living roots, but the growing rye uses soil moisture and planting is slower in spring; after rye is ended, its residue shades soil and helps hold moisture. The plowed slope plants easily yet shows rills and crusting.",
    "labelSolved": "A painted storybook scene for cover crops tillage practice."
  },
  "current-issue:source:fertilizer-timing": {
    "scene": "cover-crops-tillage-fertilizer-timing",
    "labelSetup": "A storm forecast arrives the morning of a lawn treatment.",
    "labelSolved": "A painted storybook scene for source practice."
  },
  "current-issue:water:wetland-filter": {
    "scene": "stewardship-plan-wetland-filter",
    "labelSetup": "Slow water spreads through reeds before a lake.",
    "labelSolved": "A painted storybook scene for water practice."
  },
  "current-issue:tradeoff:cost-share": {
    "scene": "stewardship-plan-cost-share",
    "labelSetup": "Two farms weigh planting strips along their creeks.",
    "labelSolved": "A painted storybook scene for tradeoff practice."
  },
  "current-issue:tradeoff:upstream-downstream": {
    "scene": "stewardship-plan-upstream-downstream",
    "labelSetup": "Two towns share one river, one above the other.",
    "labelSolved": "A painted storybook scene for tradeoff practice."
  },
  "current-issue:stewardship-plan:defend-farm-plan": {
    "scene": "stewardship-plan-defend-farm-plan",
    "labelSetup": "A farm has a steep creek-side field, flat productive fields, tight labor, and a goal of cutting soil loss without cutting income sharply.",
    "labelSolved": "A painted storybook scene for stewardship plan practice."
  },
  "current-issue:plan:monitor-first": {
    "scene": "test-measure-improve-monitor-first",
    "labelSetup": "A town argues about fixes before measuring anything.",
    "labelSolved": "A painted storybook scene for plan practice."
  },
  "current-issue:test-measure-improve:test-before-feeding": {
    "scene": "test-measure-improve-test-before-feeding",
    "labelSetup": "Theo's mixed sample test shows plenty of potassium but low phosphorus, and the farmer had planned to spread a blend containing both.",
    "labelSolved": "A painted storybook scene for test measure improve practice."
  },
  "current-issue:test-measure-improve:fair-trend": {
    "scene": "test-measure-improve-fair-trend",
    "labelSetup": "Organic matter readings rise over several tests taken the same way each time, while a single test from a different depth and season jumps oddly.",
    "labelSolved": "A painted storybook scene for test measure improve practice."
  },
  "current-issue:test-measure-improve:monitoring-design": {
    "scene": "test-measure-improve-monitoring-design",
    "labelSetup": "A grower adopts cover crops to build organic matter but has limited testing budget and needs to know within a few seasons whether the practice is paying off.",
    "labelSolved": "A painted storybook scene for test measure improve practice."
  }
};
export function clueSceneFor(itemId: string) { return CURRENT_ISSUE_FILMS[itemId] ?? null; }
