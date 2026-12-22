/** Current Issue clue scenes — one answer-blind plate per question. */
export type CurrentIssueFilmDescription = { scene: string; labelSetup: string; labelSolved: string };
export const CURRENT_ISSUE_FILMS: Record<string, CurrentIssueFilmDescription> = {
  "current-issue:runoff:rain-carries": { scene: "rain-carries", labelSetup: "Rain runs down a driveway toward a drain.", labelSolved: "The field plate rests" },
  "current-issue:runoff:buffer-strip": { scene: "buffer-strip", labelSetup: "A bare field slopes down to a creek bank.", labelSolved: "The field plate rests" },
  "current-issue:home:leaves-off-drive": { scene: "leaves-off-drive", labelSetup: "Autumn leaves pile up on hard ground near a drain.", labelSolved: "The field plate rests" },
  "current-issue:source:point-vs-nonpoint": { scene: "point-vs-nonpoint", labelSetup: "One pipe drips; a whole hillside washes after rain.", labelSolved: "The field plate rests" },
  "current-issue:source:fertilizer-timing": { scene: "fertilizer-timing", labelSetup: "A storm forecast arrives the morning of a lawn treatment.", labelSolved: "The field plate rests" },
  "current-issue:soil:cover-crop": { scene: "cover-crop", labelSetup: "A winter field stays green while neighbours sit bare.", labelSolved: "The field plate rests" },
  "current-issue:water:wetland-filter": { scene: "wetland-filter", labelSetup: "Slow water spreads through reeds before a lake.", labelSolved: "The field plate rests" },
  "current-issue:plan:monitor-first": { scene: "monitor-first", labelSetup: "A town argues about fixes before measuring anything.", labelSolved: "The field plate rests" },
  "current-issue:tradeoff:cost-share": { scene: "cost-share", labelSetup: "Two farms weigh planting strips along their creeks.", labelSolved: "The field plate rests" },
  "current-issue:tradeoff:upstream-downstream": { scene: "upstream-downstream", labelSetup: "Two towns share one river, one above the other.", labelSolved: "The field plate rests" },
};
export function clueSceneFor(itemId: string) { return CURRENT_ISSUE_FILMS[itemId] ?? null; }
