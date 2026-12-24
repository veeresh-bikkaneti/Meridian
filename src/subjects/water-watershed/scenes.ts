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
 * the release flip, not to this dark landing.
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
  "water-watershed:watersheds:1": { scene: "creek", labelSetup: "A creek in the field", labelSolved: "The water flows on" },
  "water-watershed:watersheds:2": { scene: "creek", labelSetup: "A creek in the field", labelSolved: "The water flows on" },
  "water-watershed:watersheds:3": { scene: "creek", labelSetup: "A creek in the field", labelSolved: "The water flows on" },
  "water-watershed:watersheds:4": { scene: "creek", labelSetup: "A creek in the field", labelSolved: "The water flows on" },
  "water-watershed:watersheds:5": { scene: "creek", labelSetup: "A creek in the field", labelSolved: "The water flows on" },
  "water-watershed:watersheds:6": { scene: "creek", labelSetup: "A creek in the field", labelSolved: "The water flows on" },
  "water-watershed:watersheds:7": { scene: "creek", labelSetup: "A creek in the field", labelSolved: "The water flows on" },
  "water-watershed:watersheds:8": { scene: "creek", labelSetup: "A creek in the field", labelSolved: "The water flows on" },
  "water-watershed:streams-wetlands:1": { scene: "creek", labelSetup: "A creek in the field", labelSolved: "The water flows on" },
  "water-watershed:streams-wetlands:2": { scene: "creek", labelSetup: "A creek in the field", labelSolved: "The water flows on" },
  "water-watershed:streams-wetlands:3": { scene: "creek", labelSetup: "A creek in the field", labelSolved: "The water flows on" },
  "water-watershed:streams-wetlands:4": { scene: "creek", labelSetup: "A creek in the field", labelSolved: "The water flows on" },
  "water-watershed:streams-wetlands:5": { scene: "creek", labelSetup: "A creek in the field", labelSolved: "The water flows on" },
  "water-watershed:streams-wetlands:6": { scene: "creek", labelSetup: "A creek in the field", labelSolved: "The water flows on" },
  "water-watershed:streams-wetlands:7": { scene: "creek", labelSetup: "A creek in the field", labelSolved: "The water flows on" },
  "water-watershed:streams-wetlands:8": { scene: "creek", labelSetup: "A creek in the field", labelSolved: "The water flows on" },
  "water-watershed:quality:1": { scene: "creek", labelSetup: "A creek in the field", labelSolved: "The water flows on" },
  "water-watershed:quality:2": { scene: "creek", labelSetup: "A creek in the field", labelSolved: "The water flows on" },
  "water-watershed:quality:3": { scene: "creek", labelSetup: "A creek in the field", labelSolved: "The water flows on" },
  "water-watershed:quality:4": { scene: "creek", labelSetup: "A creek in the field", labelSolved: "The water flows on" },
  "water-watershed:quality:5": { scene: "creek", labelSetup: "A creek in the field", labelSolved: "The water flows on" },
  "water-watershed:quality:6": { scene: "creek", labelSetup: "A creek in the field", labelSolved: "The water flows on" },
  "water-watershed:quality:7": { scene: "creek", labelSetup: "A creek in the field", labelSolved: "The water flows on" },
  "water-watershed:quality:8": { scene: "creek", labelSetup: "A creek in the field", labelSolved: "The water flows on" },
  "water-watershed:macroinvertebrates:1": { scene: "creek", labelSetup: "A creek in the field", labelSolved: "The water flows on" },
  "water-watershed:macroinvertebrates:2": { scene: "creek", labelSetup: "A creek in the field", labelSolved: "The water flows on" },
  "water-watershed:macroinvertebrates:3": { scene: "creek", labelSetup: "A creek in the field", labelSolved: "The water flows on" },
  "water-watershed:macroinvertebrates:4": { scene: "creek", labelSetup: "A creek in the field", labelSolved: "The water flows on" },
  "water-watershed:macroinvertebrates:5": { scene: "creek", labelSetup: "A creek in the field", labelSolved: "The water flows on" },
  "water-watershed:macroinvertebrates:6": { scene: "creek", labelSetup: "A creek in the field", labelSolved: "The water flows on" },
  "water-watershed:macroinvertebrates:7": { scene: "creek", labelSetup: "A creek in the field", labelSolved: "The water flows on" },
  "water-watershed:macroinvertebrates:8": { scene: "creek", labelSetup: "A creek in the field", labelSolved: "The water flows on" },
  "water-watershed:fish:1": { scene: "creek", labelSetup: "A creek in the field", labelSolved: "The water flows on" },
  "water-watershed:fish:2": { scene: "creek", labelSetup: "A creek in the field", labelSolved: "The water flows on" },
  "water-watershed:fish:3": { scene: "creek", labelSetup: "A creek in the field", labelSolved: "The water flows on" },
  "water-watershed:fish:4": { scene: "creek", labelSetup: "A creek in the field", labelSolved: "The water flows on" },
  "water-watershed:fish:5": { scene: "creek", labelSetup: "A creek in the field", labelSolved: "The water flows on" },
  "water-watershed:fish:6": { scene: "creek", labelSetup: "A creek in the field", labelSolved: "The water flows on" },
  "water-watershed:fish:7": { scene: "creek", labelSetup: "A creek in the field", labelSolved: "The water flows on" },
  "water-watershed:fish:8": { scene: "creek", labelSetup: "A creek in the field", labelSolved: "The water flows on" },
  "water-watershed:pollution-ogallala:1": { scene: "creek", labelSetup: "A creek in the field", labelSolved: "The water flows on" },
  "water-watershed:pollution-ogallala:2": { scene: "creek", labelSetup: "A creek in the field", labelSolved: "The water flows on" },
  "water-watershed:pollution-ogallala:3": { scene: "creek", labelSetup: "A creek in the field", labelSolved: "The water flows on" },
  "water-watershed:pollution-ogallala:4": { scene: "creek", labelSetup: "A creek in the field", labelSolved: "The water flows on" },
  "water-watershed:pollution-ogallala:5": { scene: "creek", labelSetup: "A creek in the field", labelSolved: "The water flows on" },
  "water-watershed:pollution-ogallala:6": { scene: "creek", labelSetup: "A creek in the field", labelSolved: "The water flows on" },
  "water-watershed:pollution-ogallala:7": { scene: "creek", labelSetup: "A creek in the field", labelSolved: "The water flows on" },
  "water-watershed:pollution-ogallala:8": { scene: "creek", labelSetup: "A creek in the field", labelSolved: "The water flows on" },
  "water-watershed:monitoring-policy:1": { scene: "creek", labelSetup: "A creek in the field", labelSolved: "The water flows on" },
  "water-watershed:monitoring-policy:2": { scene: "creek", labelSetup: "A creek in the field", labelSolved: "The water flows on" },
  "water-watershed:monitoring-policy:3": { scene: "creek", labelSetup: "A creek in the field", labelSolved: "The water flows on" },
  "water-watershed:monitoring-policy:4": { scene: "creek", labelSetup: "A creek in the field", labelSolved: "The water flows on" },
  "water-watershed:monitoring-policy:5": { scene: "creek", labelSetup: "A creek in the field", labelSolved: "The water flows on" },
  "water-watershed:monitoring-policy:6": { scene: "creek", labelSetup: "A creek in the field", labelSolved: "The water flows on" },
  "water-watershed:monitoring-policy:7": { scene: "creek", labelSetup: "A creek in the field", labelSolved: "The water flows on" },
  "water-watershed:monitoring-policy:8": { scene: "creek", labelSetup: "A creek in the field", labelSolved: "The water flows on" },
  "water-watershed:stewardship:buffer": {
    scene: "buffer",
    labelSetup: "A strip of rough ground by the bank",
    labelSolved: "The water slows through the strip",
  },
};

export const clueSceneFor = (itemId: string): WaterFilmDescription | null =>
  WATER_WATERSHED_FILMS[itemId] ?? null;
