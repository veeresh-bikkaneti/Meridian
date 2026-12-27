/**
 * Animated cause-and-effect flow diagrams, one per lesson.
 * Data-driven: nodes, edges, and steps that reveal one cause at a
 * time. Friendly illustrated scenes in the UI; a text list carries
 * the same chain for reduced motion and screen readers.
 */

export interface DiagramNode { id: string; label: string; icon: string; x: number; y: number }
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
      { id: "rain", label: "Rain on high ground", icon: "🌧️", x: 60, y: 40 },
      { id: "divide", label: "Divide splits the flow", icon: "⛰️", x: 180, y: 40 },
      { id: "creek", label: "Creek gathers runoff", icon: "💧", x: 300, y: 40 },
      { id: "outlet", label: "Outlet: the gauge", icon: "🎯", x: 420, y: 40 },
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
      { id: "a", label: "Headwater, order 1", icon: "🌱", x: 60, y: 30 },
      { id: "b", label: "Headwater, order 1", icon: "🌱", x: 60, y: 110 },
      { id: "c", label: "Joined stream, order 2", icon: "💧", x: 240, y: 70 },
      { id: "d", label: "Small order 1 joins", icon: "🌿", x: 240, y: 150 },
      { id: "e", label: "Still order 2", icon: "🌊", x: 420, y: 110 },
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
      { id: "rain", label: "Rain on bare or paved land", icon: "🌧️", x: 60, y: 40 },
      { id: "runoff", label: "Runoff carries soil and nutrients", icon: "🟤", x: 200, y: 40 },
      { id: "cloudy", label: "Cloudy water and sediment", icon: "☁️", x: 340, y: 40 },
      { id: "oxygen", label: "Decay and warmth lower oxygen", icon: "🫧", x: 340, y: 140 },
      { id: "life", label: "Sensitive mayflies decline", icon: "🪰", x: 200, y: 140 },
      { id: "buffer", label: "Vegetated buffer slows runoff", icon: "🌿", x: 60, y: 140 },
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
      { id: "riffle", label: "Shallow riffle", icon: "🪨", x: 60, y: 70 },
      { id: "net", label: "Kick net downstream", icon: "🥅", x: 200, y: 70 },
      { id: "tray", label: "Sorting tray", icon: "🔍", x: 340, y: 70 },
      { id: "score", label: "Tolerance groups tell the story", icon: "📋", x: 340, y: 150 },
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
      { id: "pool", label: "Deep pool refuge", icon: "🐟", x: 60, y: 70 },
      { id: "riffle", label: "Gravel riffle to spawn", icon: "🪨", x: 220, y: 70 },
      { id: "dam", label: "Dam blocks the path", icon: "🧱", x: 380, y: 70 },
      { id: "larvae", label: "Larvae drift downstream", icon: "🥚", x: 220, y: 150 },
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
      { id: "nutrients", label: "Extra nitrogen and phosphorus", icon: "🌾", x: 60, y: 40 },
      { id: "bloom", label: "Algal bloom grows", icon: "🟢", x: 220, y: 40 },
      { id: "die", label: "Algae die and sink", icon: "🍂", x: 380, y: 40 },
      { id: "decay", label: "Decomposers use oxygen", icon: "🦠", x: 380, y: 140 },
      { id: "fish", label: "Low oxygen harms fish", icon: "🐠", x: 220, y: 140 },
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
      { id: "sample", label: "Sample the creek", icon: "🧪", x: 60, y: 70 },
      { id: "list", label: "Impaired list if standards fail", icon: "📋", x: 220, y: 70 },
      { id: "budget", label: "Pollutant budget (TMDL)", icon: "⚖️", x: 380, y: 70 },
      { id: "act", label: "Buffers and permits cut loads", icon: "🌿", x: 220, y: 150 },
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
