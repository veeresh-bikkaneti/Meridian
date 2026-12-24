/**
 * Water & Watershed clue scenes — one drawing per question,
 * built only from that question's own givens.
 *
 * Every description is answer-blind by construction: the
 * creek shows three stretches and no readings, the join
 * shows stream widths and never an order number, the gauge
 * shows a jar, a strip or a meter with no digits, and the
 * labels carry no digits and no choice text in the setup
 * phase. The solved beat only sets the water flowing — it
 * never adds the answer. No scene carries a narrated
 * summary in this wave: summaries and audio are owed to
 * the release flip, not to this dark landing. Bespoke
 * scenes are likewise owed before the flip for the 16
 * aquatic items still drawing the generic creek:
 * watersheds:3, streams-wetlands:2-3,
 * macroinvertebrates:4-5, fish:6-8,
 * pollution-ogallala:1 and :3, monitoring-policy:1, :2,
 * :3, :5, :7 and :8 (rock re-review, 2026-12-24).
 *
 * The descriptions are module-owned (WaterFilmDescription):
 * nothing here touches the shared clue-scene renderer, the
 * shared scene kinds, or the kit types. film/WaterFilm.tsx
 * draws them; the case config passes the scene hook.
 */
type FilmLabels = {
  labelSetup: string;
  labelSolved: string;
};

export type WaterFilmDescription =
  | ({ scene: "creek" } & FilmLabels)
  | ({ scene: "divide" } & FilmLabels)
  | ({ scene: "runoff" } & FilmLabels)
  | ({
      scene: "join";
      left: "thin" | "wide";
      right: "thin" | "wide";
      junctions: 1 | 2;
    } & FilmLabels)
  | ({ scene: "gauge"; reading: "cloudy" | "ph" | "oxygen" } & FilmLabels)
  | ({ scene: "basin" } & FilmLabels)
  | ({ scene: "buffer" } & FilmLabels);

export const WATER_WATERSHED_FILMS: Record<string, WaterFilmDescription> = {
  "water-watershed:watershed:divide": {
    scene: "divide",
    labelSetup: "High ground between two valleys",
    labelSolved: "Rain splits two ways",
  },
  "water-watershed:watershed:rain-path": {
    scene: "runoff",
    labelSetup: "Hard ground and soft ground side by side",
    labelSolved: "The rain runs off the hard ground",
  },
  "water-watershed:stream-order:first": {
    scene: "join",
    left: "thin",
    right: "thin",
    junctions: 1,
    labelSetup: "Two small streams meet",
    labelSolved: "One stream flows on",
  },
  "water-watershed:readings:cloudy": {
    scene: "gauge",
    reading: "cloudy",
    labelSetup: "A jar of creek water",
    labelSolved: "The water runs cloudy",
  },
  "water-watershed:detective:field": {
    scene: "creek",
    labelSetup: "A creek past three stretches",
    labelSolved: "The reading climbs mid-creek",
  },
  "water-watershed:detective:road": {
    scene: "creek",
    labelSetup: "A creek past three stretches",
    labelSolved: "The reading jumps mid-creek",
  },
  "water-watershed:stream-order:unequal": {
    scene: "join",
    left: "wide",
    right: "thin",
    junctions: 1,
    labelSetup: "A wide stream meets a thin one",
    labelSolved: "One stream flows on",
  },
  "water-watershed:stream-order:three-level": {
    scene: "join",
    left: "wide",
    right: "wide",
    junctions: 2,
    labelSetup: "Streams join in pairs, then again",
    labelSolved: "One stream flows out",
  },
  "water-watershed:watershed:two-outlets": {
    scene: "divide",
    labelSetup: "A ridge with a valley on each side",
    labelSolved: "The rain finds its valley",
  },
  "water-watershed:readings:ph": {
    scene: "gauge",
    reading: "ph",
    labelSetup: "A paper strip waiting for a drop",
    labelSolved: "The strip shows its colour",
  },
  "water-watershed:readings:oxygen": {
    scene: "gauge",
    reading: "oxygen",
    labelSetup: "A meter with a needle",
    labelSolved: "The needle rests low",
  },
  "water-watershed:detective:construction": {
    scene: "creek",
    labelSetup: "A creek past three stretches",
    labelSolved: "The water clouds mid-creek",
  },
  "water-watershed:stewardship:detention": {
    scene: "basin",
    labelSetup: "A wide hollow beside the creek",
    labelSolved: "The hollow holds the storm water",
  },
  "water-watershed:watersheds:1": { scene: "divide", labelSetup: "Fields and hills around a creek gauge", labelSolved: "Rain finds its way to the gauge" },
  "water-watershed:watersheds:2": { scene: "runoff", labelSetup: "A cornfield under a hot sun", labelSolved: "Water leaves soil and leaves together" },
  "water-watershed:watersheds:3": { scene: "creek", labelSetup: "Cool dawn air over a quiet field", labelSolved: "Tiny droplets gather overhead" },
  "water-watershed:watersheds:4": { scene: "divide", labelSetup: "A small valley inside a great river valley", labelSolved: "The little creek joins the big river" },
  "water-watershed:watersheds:5": { scene: "gauge", reading: "cloudy", labelSetup: "A year of rain over one basin", labelSolved: "The basin keeps its balance" },
  "water-watershed:watersheds:6": { scene: "runoff", labelSetup: "Two grass plots under one storm", labelSolved: "The soaked plot sheds the rain" },
  "water-watershed:watersheds:7": { scene: "runoff", labelSetup: "Rolling sand hills after rain", labelSolved: "The sand drinks the rain down" },
  "water-watershed:watersheds:8": { scene: "divide", labelSetup: "A measuring point moved downstream", labelSolved: "More land drains to the new point" },
  "water-watershed:streams-wetlands:1": { scene: "basin", labelSetup: "A marsh beside a flooding creek", labelSolved: "The marsh holds, then releases slowly" },
  "water-watershed:streams-wetlands:2": { scene: "creek", labelSetup: "A creek running long after rain", labelSolved: "Groundwater feeds the quiet flow" },
  "water-watershed:streams-wetlands:3": { scene: "creek", labelSetup: "Dry soil above soaked ground", labelSolved: "The soaked ground has a top" },
  "water-watershed:streams-wetlands:4": { scene: "creek", labelSetup: "A well through tight rock layers", labelSolved: "Water climbs the pipe on its own" },
  "water-watershed:streams-wetlands:5": { scene: "basin", labelSetup: "Shallow basins on the spring plains", labelSolved: "Flocks rest on the shallow water" },
  "water-watershed:streams-wetlands:6": { scene: "creek", labelSetup: "Fast shallows, then a deep bend", labelSolved: "Shallows and pools take turns" },
  "water-watershed:streams-wetlands:7": { scene: "creek", labelSetup: "Cobbles half-buried in silt", labelSolved: "The gaps between stones are filled" },
  "water-watershed:streams-wetlands:8": { scene: "basin", labelSetup: "A soggy site under survey", labelSolved: "Three signs name the wet ground" },
  "water-watershed:quality:1": { scene: "gauge", reading: "oxygen", labelSetup: "A probe in icy spring water", labelSolved: "Cold water carries more air" },
  "water-watershed:quality:2": { scene: "gauge", reading: "ph", labelSetup: "A test strip from the creek", labelSolved: "The strip rests on the basic side" },
  "water-watershed:quality:3": { scene: "gauge", reading: "cloudy", labelSetup: "A farmhouse well sample bottle", labelSolved: "The lab number tops the limit" },
  "water-watershed:quality:4": { scene: "gauge", reading: "oxygen", labelSetup: "A probe in warm dock water", labelSolved: "The warm water holds extra air" },
  "water-watershed:quality:5": { scene: "gauge", reading: "cloudy", labelSetup: "Clear water above, cloudy below", labelSolved: "The cloudiness jumps downstream" },
  "water-watershed:quality:6": { scene: "gauge", reading: "oxygen", labelSetup: "A green pond at afternoon and dawn", labelSolved: "The pond breathes with the day" },
  "water-watershed:quality:7": { scene: "gauge", reading: "cloudy", labelSetup: "A lake greening in summer", labelSolved: "One scarce food sets the pace" },
  "water-watershed:quality:8": { scene: "gauge", reading: "oxygen", labelSetup: "A warm creek at first light", labelSolved: "Dawn shows the lowest reading" },
  "water-watershed:macroinvertebrates:1": { scene: "creek", labelSetup: "A three-tailed nymph under a stone", labelSolved: "Feathery gills line its belly" },
  "water-watershed:macroinvertebrates:2": { scene: "creek", labelSetup: "A two-tailed nymph on a cobble", labelSolved: "Strong claws grip the fast water" },
  "water-watershed:macroinvertebrates:3": { scene: "creek", labelSetup: "A snail among the creek stones", labelSolved: "Only hardy kinds remain" },
  "water-watershed:macroinvertebrates:4": { scene: "creek", labelSetup: "Three delicate orders in a tray", labelSolved: "The delicate kinds are counted together" },
  "water-watershed:macroinvertebrates:5": { scene: "creek", labelSetup: "Two case-building larvae side by side", labelSolved: "One kind spins a net, one does not" },
  "water-watershed:macroinvertebrates:6": { scene: "creek", labelSetup: "A hooked larva in a sand case", labelSolved: "No tails on this larva" },
  "water-watershed:macroinvertebrates:7": { scene: "creek", labelSetup: "A dragonfly nymph from a creek sample", labelSolved: "Variety tells the healthier story" },
  "water-watershed:macroinvertebrates:8": { scene: "gauge", reading: "cloudy", labelSetup: "Delicate and hardy animals in one tray", labelSolved: "The scores are averaged fairly" },
  "water-watershed:fish:1": { scene: "creek", labelSetup: "Weeds swaying in a clear backwater", labelSolved: "An ambush hunter hangs in cover" },
  "water-watershed:fish:2": { scene: "creek", labelSetup: "A nest hollow in a clean river", labelSolved: "The male stands guard" },
  "water-watershed:fish:3": { scene: "basin", labelSetup: "Weed beds around sunken islands", labelSolved: "A panfish shelters in the shade" },
  "water-watershed:fish:4": { scene: "creek", labelSetup: "A pale giant over a muddy bottom", labelSolved: "The great river fish cruises on" },
  "water-watershed:fish:5": { scene: "creek", labelSetup: "Cold clear water in a raceway", labelSolved: "This fish needs the chill" },
  "water-watershed:fish:6": { scene: "creek", labelSetup: "Deep bends in a shrinking creek", labelSolved: "Big fish crowd the deep water" },
  "water-watershed:fish:7": { scene: "creek", labelSetup: "A dam wall across a great river", labelSolved: "The spawning run is blocked" },
  "water-watershed:fish:8": { scene: "creek", labelSetup: "A straight reach, one depth throughout", labelSolved: "No snags, no cover, no variety" },
  "water-watershed:pollution-ogallala:1": { scene: "creek", labelSetup: "One pipe pouring into the creek", labelSolved: "The outflow has a single source" },
  "water-watershed:pollution-ogallala:2": { scene: "basin", labelSetup: "Plant food washing into a lake", labelSolved: "Green water loses its air" },
  "water-watershed:pollution-ogallala:3": { scene: "creek", labelSetup: "A vast buried store under the plains", labelSolved: "Sand and gravel hold the water" },
  "water-watershed:pollution-ogallala:4": { scene: "runoff", labelSetup: "Rain soaking into dune sand", labelSolved: "The buried store refills" },
  "water-watershed:pollution-ogallala:5": { scene: "buffer", labelSetup: "A living blanket over bare ground", labelSolved: "The blanket holds soil and food" },
  "water-watershed:pollution-ogallala:6": { scene: "buffer", labelSetup: "Muddy runoff leaving a field", labelSolved: "Plant food rides the soil" },
  "water-watershed:pollution-ogallala:7": { scene: "creek", labelSetup: "Irrigation pumps over deep wells", labelSolved: "The buried water level falls" },
  "water-watershed:pollution-ogallala:8": { scene: "runoff", labelSetup: "A farmer planning fertiliser carefully", labelSolved: "Amount, kind, place and timing" },
  "water-watershed:monitoring-policy:1": { scene: "creek", labelSetup: "A creek failing its promised uses", labelSolved: "The creek joins the federal list" },
  "water-watershed:monitoring-policy:2": { scene: "creek", labelSetup: "A discharge pipe awaiting permission", labelSolved: "Limits and reporting attach" },
  "water-watershed:monitoring-policy:3": { scene: "creek", labelSetup: "Volunteers naming animals at the bank", labelSolved: "The lab names them finer" },
  "water-watershed:monitoring-policy:4": { scene: "basin", labelSetup: "An overfed lake under a budget", labelSolved: "The lake gets a pollution budget" },
  "water-watershed:monitoring-policy:5": { scene: "creek", labelSetup: "One combined report on state waters", labelSolved: "Two reports join in one" },
  "water-watershed:monitoring-policy:6": { scene: "creek", labelSetup: "Net sweeps through rocky shallows", labelSolved: "The sweeps are mixed together" },
  "water-watershed:monitoring-policy:7": { scene: "creek", labelSetup: "Promised uses for a Nebraska creek", labelSolved: "Recreation, farms and aquatic life" },
  "water-watershed:monitoring-policy:8": { scene: "creek", labelSetup: "A fine sample, a hardy net", labelSolved: "The animals remember what samples miss" },
  "water-watershed:stewardship:buffer": {
    scene: "buffer",
    labelSetup: "A strip of rough ground by the bank",
    labelSolved: "The water slows through the strip",
  },
};

export const clueSceneFor = (itemId: string): WaterFilmDescription | null =>
  WATER_WATERSHED_FILMS[itemId] ?? null;
