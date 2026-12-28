/**
 * Animated cause-and-effect flow diagrams, one per lesson.
 * Data-driven: nodes, edges, and steps that reveal one cause at a
 * time. Friendly illustrated scenes in the UI; a text list carries
 * the same chain for reduced motion and screen readers.
 */

/** Illustrated scene kinds drawn by FlowDiagram (no emoji nodes). */
export type DiagramArt =
  | "rain" | "divide" | "drop" | "gauge" | "sprout" | "stream" | "leaf"
  | "runoff" | "cloudy" | "bubbles" | "mayfly" | "riffle" | "net" | "tray"
  | "clipboard" | "fish" | "dam" | "eggs" | "wheat" | "bloom" | "fallleaf"
  | "microbes" | "flask" | "scale";
export interface DiagramNode { id: string; label: string; art: DiagramArt; x: number; y: number }
export interface DiagramEdge { from: string; to: string }
export interface DiagramStep { title: string; caption: string; nodes: string[]; edges: string[] }
export interface FlowDiagram {
  lessonId: string; title: string;
  nodes: DiagramNode[]; edges: DiagramEdge[]; steps: DiagramStep[];
}

const edgeKey = (e: DiagramEdge) => `${e.from}->${e.to}`;
export { edgeKey };

export const WATER_DIAGRAMS: FlowDiagram[] = [
  {
    lessonId: "water-lesson-1", title: "One drop's journey",
    nodes: [
      { id: "rain", label: "Rain on high ground", art: "rain", x: 70, y: 66 },
      { id: "divide", label: "Divide splits the flow", art: "divide", x: 190, y: 66 },
      { id: "creek", label: "Creek gathers runoff", art: "drop", x: 310, y: 66 },
      { id: "outlet", label: "Outlet: the gauge", art: "gauge", x: 430, y: 66 },
    ],
    edges: [{ from: "rain", to: "divide" }, { from: "divide", to: "creek" }, { from: "creek", to: "outlet" }],
    steps: [
      { title: "Rain lands", caption: "Rain falls on all the land around a creek.", nodes: ["rain"], edges: [] },
      { title: "The divide decides", caption: "High ground splits rain between two valleys.", nodes: ["rain", "divide"], edges: ["rain->divide"] },
      { title: "Water gathers", caption: "Runoff and small streams join into the creek.", nodes: ["rain", "divide", "creek"], edges: ["rain->divide", "divide->creek"] },
      { title: "One outlet", caption: "All that land draining to the gauge is its watershed.", nodes: ["rain", "divide", "creek", "outlet"], edges: ["rain->divide", "divide->creek", "creek->outlet"] },
    ],
  },
  {
    lessonId: "water-lesson-2", title: "Stream order: how streams join",
    nodes: [
      { id: "a", label: "Headwater, order 1", art: "sprout", x: 70, y: 58 },
      { id: "b", label: "Headwater, order 1", art: "sprout", x: 70, y: 192 },
      { id: "c", label: "Joined stream, order 2", art: "stream", x: 250, y: 92 },
      { id: "d", label: "Small order 1 joins", art: "leaf", x: 250, y: 206 },
      { id: "e", label: "Still order 2", art: "stream", x: 430, y: 140 },
    ],
    edges: [{ from: "a", to: "c" }, { from: "b", to: "c" }, { from: "c", to: "e" }, { from: "d", to: "e" }],
    steps: [
      { title: "Headwaters start at 1", caption: "A stream with no tributaries is order 1.", nodes: ["a", "b"], edges: [] },
      { title: "Equal orders step up", caption: "Two order-1 streams join and make order 2.", nodes: ["a", "b", "c"], edges: ["a->c", "b->c"] },
      { title: "Unequal keeps the higher", caption: "An order-1 joining an order-2 stays order 2.", nodes: ["a", "b", "c", "d", "e"], edges: ["a->c", "b->c", "c->e", "d->e"] },
    ],
  },
  {
    lessonId: "water-lesson-3", title: "Runoff, oxygen and stream life",
    nodes: [
      { id: "rain", label: "Rain on bare or paved land", art: "rain", x: 70, y: 58 },
      { id: "runoff", label: "Runoff carries soil and nutrients", art: "runoff", x: 250, y: 58 },
      { id: "cloudy", label: "Cloudy water and sediment", art: "cloudy", x: 430, y: 58 },
      { id: "oxygen", label: "Decay and warmth lower oxygen", art: "bubbles", x: 430, y: 192 },
      { id: "life", label: "Sensitive mayflies decline", art: "mayfly", x: 250, y: 192 },
      { id: "buffer", label: "Vegetated buffer slows runoff", art: "leaf", x: 70, y: 192 },
    ],
    edges: [
      { from: "rain", to: "runoff" }, { from: "runoff", to: "cloudy" },
      { from: "cloudy", to: "oxygen" }, { from: "oxygen", to: "life" },
      { from: "buffer", to: "runoff" },
    ],
    steps: [
      { title: "Rain runs off", caption: "Rain on bare or paved land tends to run off fast.", nodes: ["rain", "runoff"], edges: ["rain->runoff"] },
      { title: "Water turns cloudy", caption: "Runoff often carries soil and nutrients into the creek.", nodes: ["rain", "runoff", "cloudy"], edges: ["rain->runoff", "runoff->cloudy"] },
      { title: "Oxygen drops", caption: "Decaying matter and warmer water tend to lower dissolved oxygen.", nodes: ["rain", "runoff", "cloudy", "oxygen"], edges: ["rain->runoff", "runoff->cloudy", "cloudy->oxygen"] },
      { title: "Sensitive life struggles", caption: "Mayflies and stoneflies often decline when oxygen stays low.", nodes: ["rain", "runoff", "cloudy", "oxygen", "life"], edges: ["rain->runoff", "runoff->cloudy", "cloudy->oxygen", "oxygen->life"] },
      { title: "A buffer helps", caption: "A vegetated stream buffer can slow runoff and trap sediment.", nodes: ["rain", "runoff", "cloudy", "oxygen", "life", "buffer"], edges: ["rain->runoff", "runoff->cloudy", "cloudy->oxygen", "oxygen->life", "buffer->runoff"] },
    ],
  },
  {
    lessonId: "water-lesson-4", title: "Kick-net detectives",
    nodes: [
      { id: "riffle", label: "Shallow riffle", art: "riffle", x: 70, y: 66 },
      { id: "net", label: "Kick net downstream", art: "net", x: 250, y: 66 },
      { id: "tray", label: "Sorting tray", art: "tray", x: 430, y: 66 },
      { id: "score", label: "Tolerance groups tell the story", art: "clipboard", x: 430, y: 196 },
    ],
    edges: [{ from: "riffle", to: "net" }, { from: "net", to: "tray" }, { from: "tray", to: "score" }],
    steps: [
      { title: "Pick a riffle", caption: "Shallow, fast water over stones is rich habitat.", nodes: ["riffle"], edges: [] },
      { title: "Shuffle and catch", caption: "Feet shuffle the bed; the net catches what drifts.", nodes: ["riffle", "net"], edges: ["riffle->net"] },
      { title: "Sort the tray", caption: "Count tails and gills to name each animal.", nodes: ["riffle", "net", "tray"], edges: ["riffle->net", "net->tray"] },
      { title: "Read the groups", caption: "Sensitive groups present usually means healthier water.", nodes: ["riffle", "net", "tray", "score"], edges: ["riffle->net", "net->tray", "tray->score"] },
    ],
  },
  {
    lessonId: "water-lesson-5", title: "Fish need connected homes",
    nodes: [
      { id: "pool", label: "Deep pool refuge", art: "fish", x: 70, y: 66 },
      { id: "riffle", label: "Gravel riffle to spawn", art: "riffle", x: 250, y: 66 },
      { id: "dam", label: "Dam blocks the path", art: "dam", x: 430, y: 66 },
      { id: "larvae", label: "Larvae drift downstream", art: "eggs", x: 250, y: 196 },
    ],
    edges: [{ from: "pool", to: "riffle" }, { from: "riffle", to: "dam" }, { from: "riffle", to: "larvae" }],
    steps: [
      { title: "Pools shelter", caption: "Deep pools are refuges when flow runs low.", nodes: ["pool"], edges: [] },
      { title: "Gravel to spawn", caption: "Some fish lay eggs on clean gravel in riffles.", nodes: ["pool", "riffle"], edges: ["pool->riffle"] },
      { title: "Barriers block", caption: "A dam can block spawning trips and strand drifting larvae.", nodes: ["pool", "riffle", "dam", "larvae"], edges: ["pool->riffle", "riffle->dam", "riffle->larvae"] },
    ],
  },
  {
    lessonId: "water-lesson-6", title: "Too much of a good thing: eutrophication",
    nodes: [
      { id: "nutrients", label: "Extra nitrogen and phosphorus", art: "wheat", x: 70, y: 58 },
      { id: "bloom", label: "Algal bloom grows", art: "bloom", x: 250, y: 58 },
      { id: "die", label: "Algae die and sink", art: "fallleaf", x: 430, y: 58 },
      { id: "decay", label: "Decomposers use oxygen", art: "microbes", x: 430, y: 192 },
      { id: "fish", label: "Low oxygen harms fish", art: "fish", x: 250, y: 192 },
    ],
    edges: [
      { from: "nutrients", to: "bloom" }, { from: "bloom", to: "die" },
      { from: "die", to: "decay" }, { from: "decay", to: "fish" },
    ],
    steps: [
      { title: "Nutrients wash in", caption: "Excess nitrogen and phosphorus reach the water.", nodes: ["nutrients"], edges: [] },
      { title: "Bloom", caption: "Algae grow fast with extra food.", nodes: ["nutrients", "bloom"], edges: ["nutrients->bloom"] },
      { title: "Die-off", caption: "The bloom dies and sinks.", nodes: ["nutrients", "bloom", "die"], edges: ["nutrients->bloom", "bloom->die"] },
      { title: "Oxygen is spent", caption: "Decomposers consume oxygen as they break algae down.", nodes: ["nutrients", "bloom", "die", "decay"], edges: ["nutrients->bloom", "bloom->die", "die->decay"] },
      { title: "Fish suffer", caption: "Low dissolved oxygen harms fish and other aquatic life.", nodes: ["nutrients", "bloom", "die", "decay", "fish"], edges: ["nutrients->bloom", "bloom->die", "die->decay", "decay->fish"] },
    ],
  },
  {
    lessonId: "water-lesson-7", title: "From sample to stewardship",
    nodes: [
      { id: "sample", label: "Sample the creek", art: "flask", x: 70, y: 66 },
      { id: "list", label: "Impaired list if standards fail", art: "clipboard", x: 250, y: 66 },
      { id: "budget", label: "Pollutant budget (TMDL)", art: "scale", x: 430, y: 66 },
      { id: "act", label: "Buffers and permits cut loads", art: "leaf", x: 250, y: 196 },
    ],
    edges: [{ from: "sample", to: "list" }, { from: "list", to: "budget" }, { from: "budget", to: "act" }],
    steps: [
      { title: "Measure first", caption: "Chemistry and biosurveys show how the creek is doing.", nodes: ["sample"], edges: [] },
      { title: "List what fails", caption: "Waters not meeting standards join the impaired list.", nodes: ["sample", "list"], edges: ["sample->list"] },
      { title: "Budget the load", caption: "A TMDL sets the maximum pollutant load the water can take.", nodes: ["sample", "list", "budget"], edges: ["sample->list", "list->budget"] },
      { title: "Act and recheck", caption: "Permits, buffers and detention cut loads; sampling checks progress.", nodes: ["sample", "list", "budget", "act"], edges: ["sample->list", "list->budget", "budget->act"] },
    ],
  },
];

export function diagramFor(lessonId: string): FlowDiagram | null {
  return WATER_DIAGRAMS.find((d) => d.lessonId === lessonId) ?? null;
}
