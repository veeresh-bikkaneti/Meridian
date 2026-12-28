/**
 * Wildlife clue scenes — one painted storybook plate per
 * puzzle, built only from that question's own givens.
 * Answer-blind: the sign or scene is shown, never its maker
 * when the maker is a choice; labels carry no digits and no
 * choice text. Plates are original layered SVG storybook
 * scenes in film/plates/ (gradients, shading and depth —
 * painted storybook style, not 3D renders), each one distinct
 * and matched to its alt text, with identification plates
 * showing the deciding feature large (toes, teeth, beak,
 * webbed feet, claw marks). Lazy-loaded through the case
 * config chunk; scenes.test.ts pins all 70 distinct.
 */
export interface WildlifeFilmDescription {
  scene: string; labelSetup: string; labelSolved: string;
  alt: string; bytes: number;
}
export const WILDLIFE_FILMS: Record<string, WildlifeFilmDescription> = {
  "wildlife:habitat:needs": {
    "scene": "needs-habitat",
    "labelSetup": "A pond beside a meadow with trees and tall grass in warm light",
    "labelSolved": "The storybook scene rests in warm light",
    "alt": "A pond beside a meadow with trees and tall grass in warm light",
    "bytes": 42878
  },
  "wildlife:habitat:edge": {
    "scene": "edge-habitat",
    "labelSetup": "A sunny meadow meeting a green forest along a winding border",
    "labelSolved": "The storybook scene rests in warm light",
    "alt": "A sunny meadow meeting a green forest along a winding border",
    "bytes": 29984
  },
  "wildlife:habitat:shelter": {
    "scene": "shelter-habitat",
    "labelSetup": "A tangled brush pile in tall grass under a wide blue sky",
    "labelSolved": "The storybook scene rests in warm light",
    "alt": "A tangled brush pile in tall grass under a wide blue sky",
    "bytes": 39227
  },
  "wildlife:habitat:water": {
    "scene": "water-habitat",
    "labelSetup": "A small creek winding through grass with muddy banks",
    "labelSolved": "The storybook scene rests in warm light",
    "alt": "A small creek winding through grass with muddy banks",
    "bytes": 36228
  },
  "wildlife:habitat:arrangement": {
    "scene": "arrangement-habitat",
    "labelSetup": "Two green meadows divided by a path, one with a pond and brush",
    "labelSolved": "The storybook scene rests in warm light",
    "alt": "Two green meadows divided by a path, one with a pond and brush",
    "bytes": 43217
  },
  "wildlife:habitat:home-range": {
    "scene": "home-range-habitat",
    "labelSetup": "Rolling fields and woods with a winding animal path",
    "labelSolved": "The storybook scene rests in warm light",
    "alt": "Rolling fields and woods with a winding animal path",
    "bytes": 31712
  },
  "wildlife:habitat:territory": {
    "scene": "territory-habitat",
    "labelSetup": "A wooden fence across a meadow with trees behind it",
    "labelSolved": "The storybook scene rests in warm light",
    "alt": "A wooden fence across a meadow with trees behind it",
    "bytes": 37561
  },
  "wildlife:habitat:missing-need": {
    "scene": "missing-need-habitat",
    "labelSetup": "A dry golden field with brush piles and cracked earth",
    "labelSolved": "The storybook scene rests in warm light",
    "alt": "A dry golden field with brush piles and cracked earth",
    "bytes": 33859
  },
  "wildlife:habitat:edge-tradeoff": {
    "scene": "edge-tradeoff-habitat",
    "labelSetup": "A sunlit path cutting through tall green forest",
    "labelSolved": "The storybook scene rests in warm light",
    "alt": "A sunlit path cutting through tall green forest",
    "bytes": 28266
  },
  "wildlife:habitat:plan-tradeoff": {
    "scene": "plan-tradeoff-habitat",
    "labelSetup": "A farm corner with a creek, grass and brush beside fields",
    "labelSolved": "The storybook scene rests in warm light",
    "alt": "A farm corner with a creek, grass and brush beside fields",
    "bytes": 42799
  },
  "wildlife:signs:tracks": {
    "scene": "tracks-signs",
    "labelSetup": "A muddy hand-like print with five long toes beside a stream",
    "labelSolved": "The storybook scene rests in warm light",
    "alt": "A muddy hand-like print with five long toes beside a stream",
    "bytes": 34158
  },
  "wildlife:signs:scat-and-pellets": {
    "scene": "scat-and-pellets-signs",
    "labelSetup": "Small round pellets scattered on a forest trail among leaves",
    "labelSolved": "The storybook scene rests in warm light",
    "alt": "Small round pellets scattered on a forest trail among leaves",
    "bytes": 34493
  },
  "wildlife:signs:bed": {
    "scene": "bed-signs",
    "labelSetup": "An oval of flattened grass in a green meadow",
    "labelSolved": "The storybook scene rests in warm light",
    "alt": "An oval of flattened grass in a green meadow",
    "bytes": 36734
  },
  "wildlife:signs:safe-look": {
    "scene": "safe-look-signs",
    "labelSetup": "A forest trail with leaves and soft morning light",
    "labelSolved": "The storybook scene rests in warm light",
    "alt": "A forest trail with leaves and soft morning light",
    "bytes": 34144
  },
  "wildlife:signs:rub-and-scrape": {
    "scene": "rub-and-scrape-signs",
    "labelSetup": "A young sapling with rubbed bark and bare earth beneath",
    "labelSolved": "The storybook scene rests in warm light",
    "alt": "A young sapling with rubbed bark and bare earth beneath",
    "bytes": 28887
  },
  "wildlife:signs:feeding": {
    "scene": "feeding-signs",
    "labelSetup": "Cut stems and muddy prints at the edge of a pond",
    "labelSolved": "The storybook scene rests in warm light",
    "alt": "Cut stems and muddy prints at the edge of a pond",
    "bytes": 33626
  },
  "wildlife:signs:trail": {
    "scene": "trail-signs",
    "labelSetup": "A narrow worn path threading through green brush",
    "labelSolved": "The storybook scene rests in warm light",
    "alt": "A narrow worn path threading through green brush",
    "bytes": 44203
  },
  "wildlife:signs:two-clues": {
    "scene": "two-clues-signs",
    "labelSetup": "A hard dry trail with scattered pellets and stones",
    "labelSolved": "The storybook scene rests in warm light",
    "alt": "A hard dry trail with scattered pellets and stones",
    "bytes": 22021
  },
  "wildlife:signs:order": {
    "scene": "order-signs",
    "labelSetup": "Two sets of animal prints crossing in wet mud",
    "labelSolved": "The storybook scene rests in warm light",
    "alt": "Two sets of animal prints crossing in wet mud",
    "bytes": 25956
  },
  "wildlife:signs:survey-plan": {
    "scene": "survey-plan-signs",
    "labelSetup": "A quiet woodland path with dappled sunlight",
    "labelSolved": "The storybook scene rests in warm light",
    "alt": "A quiet woodland path with dappled sunlight",
    "bytes": 31855
  },
  "wildlife:id:beak": {
    "scene": "beak-id",
    "labelSetup": "A mudflat at low tide with shallow pools and reeds",
    "labelSolved": "The storybook scene rests in warm light",
    "alt": "A mudflat at low tide with shallow pools and reeds",
    "bytes": 22843
  },
  "wildlife:id:camouflage": {
    "scene": "camouflage-id",
    "labelSetup": "Brown bark and leaf litter in soft forest light",
    "labelSolved": "The storybook scene rests in warm light",
    "alt": "Brown bark and leaf litter in soft forest light",
    "bytes": 31075
  },
  "wildlife:id:webbed-feet": {
    "scene": "webbed-feet-id",
    "labelSetup": "A calm pond with ripples and lily pads at dawn",
    "labelSolved": "The storybook scene rests in warm light",
    "alt": "A calm pond with ripples and lily pads at dawn",
    "bytes": 34456
  },
  "wildlife:id:big-eyes": {
    "scene": "big-eyes-id",
    "labelSetup": "Woods at dusk with a pale evening sky",
    "labelSolved": "The storybook scene rests in warm light",
    "alt": "Woods at dusk with a pale evening sky",
    "bytes": 32208
  },
  "wildlife:id:tracks-claws": {
    "scene": "tracks-claws-id",
    "labelSetup": "A four-toed print with claw marks in pale dust",
    "labelSolved": "The storybook scene rests in warm light",
    "alt": "A four-toed print with claw marks in pale dust",
    "bytes": 18856
  },
  "wildlife:id:skulls-teeth": {
    "scene": "skulls-teeth-id",
    "labelSetup": "A pale animal skull with flat back teeth on a shelf",
    "labelSolved": "The storybook scene rests in warm light",
    "alt": "A pale animal skull with flat back teeth on a shelf",
    "bytes": 19433
  },
  "wildlife:id:eyes-forward": {
    "scene": "eyes-forward-id",
    "labelSetup": "Sunlit forest clearing with ferns and tall trees",
    "labelSolved": "The storybook scene rests in warm light",
    "alt": "Sunlit forest clearing with ferns and tall trees",
    "bytes": 43238
  },
  "wildlife:id:key-step": {
    "scene": "key-step-id",
    "labelSetup": "A marsh with tall reeds and still shallow water",
    "labelSolved": "The storybook scene rests in warm light",
    "alt": "A marsh with tall reeds and still shallow water",
    "bytes": 31678
  },
  "wildlife:id:conflicting": {
    "scene": "conflicting-id",
    "labelSetup": "Soft wet mud with a round four-toed print",
    "labelSolved": "The storybook scene rests in warm light",
    "alt": "Soft wet mud with a round four-toed print",
    "bytes": 28508
  },
  "wildlife:id:key-work": {
    "scene": "key-work-id",
    "labelSetup": "A marsh path forking in two among tall reeds",
    "labelSolved": "The storybook scene rests in warm light",
    "alt": "A marsh path forking in two among tall reeds",
    "bytes": 43363
  },
  "wildlife:food-webs:producer": {
    "scene": "producer-food-webs",
    "labelSetup": "A sunny meadow of green shoots and wildflowers",
    "labelSolved": "The storybook scene rests in warm light",
    "alt": "A sunny meadow of green shoots and wildflowers",
    "bytes": 40330
  },
  "wildlife:food-webs:chain-order": {
    "scene": "chain-order-food-webs",
    "labelSetup": "A meadow at dusk with tall grass and a barn silhouette",
    "labelSolved": "The storybook scene rests in warm light",
    "alt": "A meadow at dusk with tall grass and a barn silhouette",
    "bytes": 30914
  },
  "wildlife:food-webs:decomposer": {
    "scene": "decomposer-food-webs",
    "labelSetup": "A mossy fallen log in green forest shade",
    "labelSolved": "The storybook scene rests in warm light",
    "alt": "A mossy fallen log in green forest shade",
    "bytes": 29906
  },
  "wildlife:food-webs:herbivore": {
    "scene": "herbivore-food-webs",
    "labelSetup": "A patch of clover and grass at a field edge",
    "labelSolved": "The storybook scene rests in warm light",
    "alt": "A patch of clover and grass at a field edge",
    "bytes": 39609
  },
  "wildlife:ecology:food-web": {
    "scene": "food-web-food-webs",
    "labelSetup": "An owl flying away over a grassy meadow at dusk",
    "labelSolved": "The storybook scene rests in warm light",
    "alt": "An owl flying away over a grassy meadow at dusk",
    "bytes": 33434
  },
  "wildlife:food-webs:arrow": {
    "scene": "arrow-food-webs",
    "labelSetup": "A meadow scene with grass, seeds and evening light",
    "labelSolved": "The storybook scene rests in warm light",
    "alt": "A meadow scene with grass, seeds and evening light",
    "bytes": 32951
  },
  "wildlife:food-webs:web-vs-chain": {
    "scene": "web-vs-chain-food-webs",
    "labelSetup": "A rich meadow with flowers, grass and a pond edge",
    "labelSolved": "The storybook scene rests in warm light",
    "alt": "A rich meadow with flowers, grass and a pond edge",
    "bytes": 41374
  },
  "wildlife:food-webs:cascade": {
    "scene": "cascade-food-webs",
    "labelSetup": "A meadow heavy with grass seed heads in late light",
    "labelSolved": "The storybook scene rests in warm light",
    "alt": "A meadow heavy with grass seed heads in late light",
    "bytes": 37386
  },
  "wildlife:food-webs:otter": {
    "scene": "otter-food-webs",
    "labelSetup": "Kelp fronds swaying in blue coastal water",
    "labelSolved": "The storybook scene rests in warm light",
    "alt": "Kelp fronds swaying in blue coastal water",
    "bytes": 23601
  },
  "wildlife:food-webs:manage-web": {
    "scene": "manage-web-food-webs",
    "labelSetup": "Deer grazing at the edge of a misty meadow",
    "labelSolved": "The storybook scene rests in warm light",
    "alt": "Deer grazing at the edge of a misty meadow",
    "bytes": 29821
  },
  "wildlife:populations:what-is": {
    "scene": "what-is-populations",
    "labelSetup": "A meadow at dawn with grass and wildflowers",
    "labelSolved": "The storybook scene rests in warm light",
    "alt": "A meadow at dawn with grass and wildflowers",
    "bytes": 35581
  },
  "wildlife:populations:limit-food": {
    "scene": "limit-food-populations",
    "labelSetup": "Short winter grass under a pale sky",
    "labelSolved": "The storybook scene rests in warm light",
    "alt": "Short winter grass under a pale sky",
    "bytes": 15993
  },
  "wildlife:populations:more-deer": {
    "scene": "more-deer-populations",
    "labelSetup": "A green spring meadow with fresh shoots",
    "labelSolved": "The storybook scene rests in warm light",
    "alt": "A green spring meadow with fresh shoots",
    "bytes": 38487
  },
  "wildlife:populations:count-sign": {
    "scene": "count-sign-populations",
    "labelSetup": "A snowy field crossed by animal tracks",
    "labelSolved": "The storybook scene rests in warm light",
    "alt": "A snowy field crossed by animal tracks",
    "bytes": 22693
  },
  "wildlife:ecology:carrying-capacity": {
    "scene": "carrying-capacity-populations",
    "labelSetup": "Many deer in a snowy meadow with little food left",
    "labelSolved": "The storybook scene rests in warm light",
    "alt": "Many deer in a snowy meadow with little food left",
    "bytes": 26432
  },
  "wildlife:populations:seasonal": {
    "scene": "seasonal-populations",
    "labelSetup": "Woods with green summer leaves and bare branches",
    "labelSolved": "The storybook scene rests in warm light",
    "alt": "Woods with green summer leaves and bare branches",
    "bytes": 18060
  },
  "wildlife:populations:density": {
    "scene": "density-populations",
    "labelSetup": "A pond with lily pads and reeds in summer",
    "labelSolved": "The storybook scene rests in warm light",
    "alt": "A pond with lily pads and reeds in summer",
    "bytes": 36128
  },
  "wildlife:populations:mark-recapture": {
    "scene": "mark-recapture-populations",
    "labelSetup": "A calm lake with reeds and a wooden dock",
    "labelSolved": "The storybook scene rests in warm light",
    "alt": "A calm lake with reeds and a wooden dock",
    "bytes": 33273
  },
  "wildlife:populations:survey-limits": {
    "scene": "survey-limits-populations",
    "labelSetup": "A snowy woodland route with tracks and pines",
    "labelSolved": "The storybook scene rests in warm light",
    "alt": "A snowy woodland route with tracks and pines",
    "bytes": 19636
  },
  "wildlife:populations:manage-herd": {
    "scene": "manage-herd-populations",
    "labelSetup": "Woods with a browse line on shrubs and young trees",
    "labelSolved": "The storybook scene rests in warm light",
    "alt": "Woods with a browse line on shrubs and young trees",
    "bytes": 34588
  },
  "wildlife:migration:why-travel": {
    "scene": "why-travel-migration",
    "labelSetup": "A marsh at dawn with birds rising over reeds",
    "labelSolved": "The storybook scene rests in warm light",
    "alt": "A marsh at dawn with birds rising over reeds",
    "bytes": 33938
  },
  "wildlife:migration:stopover-rest": {
    "scene": "stopover-rest-migration",
    "labelSetup": "A quiet wetland with reeds and shallow water",
    "labelSolved": "The storybook scene rests in warm light",
    "alt": "A quiet wetland with reeds and shallow water",
    "bytes": 31766
  },
  "wildlife:migration:seasons-return": {
    "scene": "seasons-return-migration",
    "labelSetup": "Spring fields with fresh green growth",
    "labelSolved": "The storybook scene rests in warm light",
    "alt": "Spring fields with fresh green growth",
    "bytes": 37306
  },
  "wildlife:migration:old-field": {
    "scene": "old-field-migration",
    "labelSetup": "An old field with grasses, shrubs and young trees",
    "labelSolved": "The storybook scene rests in warm light",
    "alt": "An old field with grasses, shrubs and young trees",
    "bytes": 48450
  },
  "wildlife:ecology:succession": {
    "scene": "succession-migration",
    "labelSetup": "An old field changing into young forest over years",
    "labelSolved": "The storybook scene rests in warm light",
    "alt": "An old field changing into young forest over years",
    "bytes": 29273
  },
  "wildlife:migration:flyways": {
    "scene": "flyways-migration",
    "labelSetup": "A wide sky over wetlands and distant hills",
    "labelSolved": "The storybook scene rests in warm light",
    "alt": "A wide sky over wetlands and distant hills",
    "bytes": 32443
  },
  "wildlife:migration:fragmentation": {
    "scene": "fragmentation-migration",
    "labelSetup": "A road cutting between a wetland and woods",
    "labelSolved": "The storybook scene rests in warm light",
    "alt": "A road cutting between a wetland and woods",
    "bytes": 36297
  },
  "wildlife:migration:broken-chain": {
    "scene": "broken-chain-migration",
    "labelSetup": "A dry wetland basin under a wide sky",
    "labelSolved": "The storybook scene rests in warm light",
    "alt": "A dry wetland basin under a wide sky",
    "bytes": 20101
  },
  "wildlife:migration:corridor-fix": {
    "scene": "corridor-fix-migration",
    "labelSetup": "A green corridor of grass and shrubs linking pond and woods",
    "labelSolved": "The storybook scene rests in warm light",
    "alt": "A green corridor of grass and shrubs linking pond and woods",
    "bytes": 43881
  },
  "wildlife:migration:landscape-plan": {
    "scene": "landscape-plan-migration",
    "labelSetup": "Fields, wetland and woods in one wide landscape",
    "labelSolved": "The storybook scene rests in warm light",
    "alt": "Fields, wetland and woods in one wide landscape",
    "bytes": 34786
  },
  "wildlife:management:buffer-help": {
    "scene": "buffer-help-management",
    "labelSetup": "A stream with grass and trees along its bank",
    "labelSolved": "The storybook scene rests in warm light",
    "alt": "A stream with grass and trees along its bank",
    "bytes": 39103
  },
  "wildlife:management:leave-brush": {
    "scene": "leave-brush-management",
    "labelSetup": "A brushy field corner full of shrubs and grass",
    "labelSolved": "The storybook scene rests in warm light",
    "alt": "A brushy field corner full of shrubs and grass",
    "bytes": 37541
  },
  "wildlife:management:new-plant": {
    "scene": "new-plant-management",
    "labelSetup": "A prairie with one spreading plant among native flowers",
    "labelSolved": "The storybook scene rests in warm light",
    "alt": "A prairie with one spreading plant among native flowers",
    "bytes": 42596
  },
  "wildlife:management:watch-return": {
    "scene": "watch-return-management",
    "labelSetup": "Young trees and grass planted along a creek",
    "labelSolved": "The storybook scene rests in warm light",
    "alt": "Young trees and grass planted along a creek",
    "bytes": 32531
  },
  "wildlife:management:buffers": {
    "scene": "buffers-management",
    "labelSetup": "A wide strip of grass and trees along a stream bank",
    "labelSolved": "The storybook scene rests in warm light",
    "alt": "A wide strip of grass and trees along a stream bank",
    "bytes": 52590
  },
  "wildlife:management:invasives": {
    "scene": "invasives-management",
    "labelSetup": "One new plant spreading seeds across a prairie",
    "labelSolved": "The storybook scene rests in warm light",
    "alt": "One new plant spreading seeds across a prairie",
    "bytes": 39496
  },
  "wildlife:management:endangered": {
    "scene": "endangered-management",
    "labelSetup": "A wetland and meadow in soft evening light",
    "labelSolved": "The storybook scene rests in warm light",
    "alt": "A wetland and meadow in soft evening light",
    "bytes": 39389
  },
  "wildlife:management:monitor-evidence": {
    "scene": "monitor-evidence-management",
    "labelSetup": "A field edge with shrubs and tall grass",
    "labelSolved": "The storybook scene rests in warm light",
    "alt": "A field edge with shrubs and tall grass",
    "bytes": 36664
  },
  "wildlife:management:introduced-not-invasive": {
    "scene": "introduced-not-invasive-management",
    "labelSetup": "A garden fence with flowers and grass",
    "labelSolved": "The storybook scene rests in warm light",
    "alt": "A garden fence with flowers and grass",
    "bytes": 37170
  },
  "wildlife:management:plan-order": {
    "scene": "plan-order-management",
    "labelSetup": "A farm seen from above with fields, creek and woods",
    "labelSolved": "The storybook scene rests in warm light",
    "alt": "A farm seen from above with fields, creek and woods",
    "bytes": 11094
  }
};
export const clueSceneFor = (itemId: string): WildlifeFilmDescription | null =>
  WILDLIFE_FILMS[itemId] ?? null;
