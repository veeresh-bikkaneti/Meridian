/** Texture-feel complete Flow film lines — must match shipped
 * WebVTT word for word. Owner call 2026-12-31: raise the cap and
 * split long films into chapters — every film now plays as
 * per-scene clips re-encoded from the owner originals at source
 * resolution (CRF21, <=6MB/clip lazy), never squeezed into one
 * 3MB file. Scene 8 is a dialogue-free hold, scene 9 a recap
 * ping-pong of existing footage. Manifest pending, dark. */
export const TEXTURE_SEGMENT_LINES = [
  { speaker: "CHILD", text: "Can your fingers read soil like a book?" },
  { speaker: "EXPERT", text: "Soil is a mix of sand, silt, and clay. Sand feels gritty. Clay sticks and will not let go." },
  { speaker: "EXPERT", text: "Squeeze a ribbon between thumb and finger. A longer ribbon means more clay." },
  { speaker: "CHILD", text: "This one ribbons and ribbons — lots of clay?" },
  { speaker: "EXPERT", text: "Exactly. Then the triangle plots your mix." },
  { speaker: "CHILD", text: "Half sand, some silt, some clay — sandy clay loam!" },
  { speaker: "EXPERT", text: "Your fingers just read the soil." },
] as const;
export const TEXTURE_SEGMENT = {
  topicId: "soil:texture-feel", status: "segment",
  filmSrc: "/media/soil/texture-feel-scene01.mp4", cardLoopSrc: "/media/soil/texture-feel-flow-card-loop-cut1.mp4",
  captionsSrc: "/media/soil/texture-feel-scene01.vtt", seconds: 78, clipSrcs: ["/media/soil/texture-feel-scene01.mp4", "/media/soil/texture-feel-scene02.mp4", "/media/soil/texture-feel-scene03.mp4", "/media/soil/texture-feel-scene04.mp4", "/media/soil/texture-feel-scene05.mp4", "/media/soil/texture-feel-scene06.mp4", "/media/soil/texture-feel-scene07.mp4", "/media/soil/texture-feel-scene08.mp4", "/media/soil/texture-feel-scene09.mp4"], clipCaptionsSrcs: ["/media/soil/texture-feel-scene01.vtt", "/media/soil/texture-feel-scene02.vtt", "/media/soil/texture-feel-scene03.vtt", "/media/soil/texture-feel-scene04.vtt", "/media/soil/texture-feel-scene05.vtt", "/media/soil/texture-feel-scene06.vtt", "/media/soil/texture-feel-scene07.vtt", "/media/soil/texture-feel-scene08.vtt", "/media/soil/texture-feel-scene09.vtt"], clipDurations: [10.03,13.03,8.08,8.08,8.08,8.08,8.08,8.04,6.0], clipSourceSizes: [[1280,720],[1280,720],[1280,720],[1280,720],[1280,720],[1280,720],[1280,720],[1280,720],[1280,720]], sourceWidth: 1280, sourceHeight: 720,
} as const;
export const TEXTURE_CHAPTERS = [
  { label: "Wonder", startSeconds: 0 },
  { label: "Discover", startSeconds: 23 },
  { label: "Try It", startSeconds: 48 },
] as const;
export const TEXTURE_PAUSES = [
  { label: "Predict which pinch ribbons longest", atSeconds: 23 },
] as const;


export const FORMATION_HORIZONS_OWNER_LINES = [
  { speaker: "CHILD", text: "Who stacked the stripes under the prairie?" },
  { speaker: "EXPERT", text: "Time did, with help. Climate, living things, land shape, parent material, and time make soil, layer by layer." },
  { speaker: "EXPERT", text: "Each band is a horizon. Loose dark top, dark topsoil where roots feed." },
  { speaker: "CHILD", text: "Pale band washed out. Browner band where bits gather." },
  { speaker: "EXPERT", text: "Broken rock, then bedrock, solid rock. Digging stops." },
  { speaker: "CHILD", text: "So the pale one is where things washed away?" },
  { speaker: "EXPERT", text: "Exactly. Scientists name each band with a letter: O, A, E, B, C, R." },
  { speaker: "EXPERT", text: "O loose dark top. A dark topsoil. E pale washed band." },
  { speaker: "EXPERT", text: "B browner band. C broken rock. R solid bedrock." },
  { speaker: "EXPERT", text: "Top to bottom, and not every soil has every layer. Ready to read a pit yourself?" },
] as const;
export const FORMATION_HORIZONS_OWNER = {
  topicId: "soil:formation-horizons", status: "segment",
  filmSrc: "/media/soil/formation-horizons-scene01.mp4", cardLoopSrc: "/media/soil/formation-horizons-card-loop.mp4",
  captionsSrc: "/media/soil/formation-horizons-scene01.vtt", seconds: 80, clipSrcs: ["/media/soil/formation-horizons-scene01.mp4", "/media/soil/formation-horizons-scene02.mp4", "/media/soil/formation-horizons-scene03.mp4", "/media/soil/formation-horizons-scene04.mp4", "/media/soil/formation-horizons-scene05.mp4", "/media/soil/formation-horizons-scene06.mp4", "/media/soil/formation-horizons-scene07.mp4", "/media/soil/formation-horizons-scene08.mp4", "/media/soil/formation-horizons-scene09.mp4", "/media/soil/formation-horizons-scene10.mp4"], clipCaptionsSrcs: ["/media/soil/formation-horizons-scene01.vtt", "/media/soil/formation-horizons-scene02.vtt", "/media/soil/formation-horizons-scene03.vtt", "/media/soil/formation-horizons-scene04.vtt", "/media/soil/formation-horizons-scene05.vtt", "/media/soil/formation-horizons-scene06.vtt", "/media/soil/formation-horizons-scene07.vtt", "/media/soil/formation-horizons-scene08.vtt", "/media/soil/formation-horizons-scene09.vtt", "/media/soil/formation-horizons-scene10.vtt"], clipDurations: [8.04,8.04,8.04,8.04,8.04,8.04,8.04,8.04,8.04,8.04], clipSourceSizes: [[1280,720],[1280,720],[1280,720],[1280,720],[1280,720],[1280,720],[1280,720],[1280,720],[1280,720],[1280,720]], sourceWidth: 1280, sourceHeight: 720,
} as const;

export const STRUCTURE_COLOR_DRAINAGE_OWNER_LINES = [
  { speaker: "CHILD", text: "Why is one pit rusty and the other gray?" },
  { speaker: "EXPERT", text: "Color is a witness. Bright crumbly soil breathes air." },
  { speaker: "EXPERT", text: "Gray soil with rusty spots stayed wet; drainage was slow." },
  { speaker: "CHILD", text: "Match a moist clod to the color chart." },
  { speaker: "EXPERT", text: "Read hue, value, chroma aloud." },
  { speaker: "EXPERT", text: "Then pour water and time the drink." },
  { speaker: "CHILD", text: "The gray one drinks so slowly!" },
  { speaker: "EXPERT", text: "Exactly. Slow drainage left its colors behind." },
  { speaker: "EXPERT", text: "Dark and dull: low value, weak chroma." },
  { speaker: "EXPERT", text: "You read the witness well." },
] as const;
export const STRUCTURE_COLOR_DRAINAGE_OWNER = {
  topicId: "soil:structure-color-drainage", status: "segment",
  filmSrc: "/media/soil/structure-color-drainage-scene01.mp4", cardLoopSrc: "",
  captionsSrc: "/media/soil/structure-color-drainage-scene01.vtt", seconds: 86, clipSrcs: ["/media/soil/structure-color-drainage-scene01.mp4", "/media/soil/structure-color-drainage-scene02.mp4", "/media/soil/structure-color-drainage-scene03.mp4", "/media/soil/structure-color-drainage-scene04.mp4", "/media/soil/structure-color-drainage-scene05.mp4", "/media/soil/structure-color-drainage-scene06.mp4", "/media/soil/structure-color-drainage-scene07.mp4", "/media/soil/structure-color-drainage-scene08.mp4", "/media/soil/structure-color-drainage-scene09.mp4", "/media/soil/structure-color-drainage-scene10.mp4", "/media/soil/structure-color-drainage-scene11-recap.mp4"], clipCaptionsSrcs: ["/media/soil/structure-color-drainage-scene01.vtt", "/media/soil/structure-color-drainage-scene02.vtt", "/media/soil/structure-color-drainage-scene03.vtt", "/media/soil/structure-color-drainage-scene04.vtt", "/media/soil/structure-color-drainage-scene05.vtt", "/media/soil/structure-color-drainage-scene06.vtt", "/media/soil/structure-color-drainage-scene07.vtt", "/media/soil/structure-color-drainage-scene08.vtt", "/media/soil/structure-color-drainage-scene09.vtt", "/media/soil/structure-color-drainage-scene10.vtt", "/media/soil/structure-color-drainage-scene11-recap.vtt"], clipDurations: [8.04,8.04,8.04,8.04,8.04,8.04,8.04,8.04,8.04,8.04,6.0], clipSourceSizes: [[1280,720],[1280,720],[1280,720],[1280,720],[1280,720],[1280,720],[1280,720],[1280,720],[1280,720],[1280,720],[1280,720]], sourceWidth: 1280, sourceHeight: 720,
} as const;

export const PH_NUTRIENTS_FERTILITY_OWNER_LINES = [
  { speaker: "CHILD", text: "Why did one garden bed sulk?" },
  { speaker: "EXPERT", text: "Same seeds, same sun. The difference is pH, how acid the soil is." },
  { speaker: "EXPERT", text: "Too acid, and roots cannot reach their food." },
  { speaker: "CHILD", text: "Dip a test strip in each sample." },
  { speaker: "EXPERT", text: "Match the color." },
  { speaker: "EXPERT", text: "Spread lime on the acid bed to lift its pH." },
  { speaker: "CHILD", text: "This strip says five, really acid?" },
  { speaker: "EXPERT", text: "At pH five, the soil is ten times more acidic than at pH six, and one hundred times more acidic than at pH seven." },
  { speaker: "EXPERT", text: "Lime on, pH up, dinner served." },
  { speaker: "EXPERT", text: "That bed will stop sulking." },
] as const;
export const PH_NUTRIENTS_FERTILITY_OWNER = {
  topicId: "soil:ph-nutrients-fertility", status: "segment",
  filmSrc: "/media/soil/ph-nutrients-fertility-scene01.mp4", cardLoopSrc: "",
  captionsSrc: "/media/soil/ph-nutrients-fertility-scene01.vtt", seconds: 87, clipSrcs: ["/media/soil/ph-nutrients-fertility-scene01.mp4", "/media/soil/ph-nutrients-fertility-scene02.mp4", "/media/soil/ph-nutrients-fertility-scene03.mp4", "/media/soil/ph-nutrients-fertility-scene04.mp4", "/media/soil/ph-nutrients-fertility-scene05.mp4", "/media/soil/ph-nutrients-fertility-scene06.mp4", "/media/soil/ph-nutrients-fertility-scene07.mp4", "/media/soil/ph-nutrients-fertility-scene08.mp4", "/media/soil/ph-nutrients-fertility-scene09.mp4", "/media/soil/ph-nutrients-fertility-scene10.mp4"], clipCaptionsSrcs: ["/media/soil/ph-nutrients-fertility-scene01.vtt", "/media/soil/ph-nutrients-fertility-scene02.vtt", "/media/soil/ph-nutrients-fertility-scene03.vtt", "/media/soil/ph-nutrients-fertility-scene04.vtt", "/media/soil/ph-nutrients-fertility-scene05.vtt", "/media/soil/ph-nutrients-fertility-scene06.vtt", "/media/soil/ph-nutrients-fertility-scene07.vtt", "/media/soil/ph-nutrients-fertility-scene08.vtt", "/media/soil/ph-nutrients-fertility-scene09.vtt", "/media/soil/ph-nutrients-fertility-scene10.vtt"], clipDurations: [8.04,8.04,8.04,8.04,8.04,8.04,8.04,15.1,8.04,8.04], clipSourceSizes: [[1280,720],[1280,720],[1280,720],[1280,720],[1280,720],[1280,720],[1280,720],[640,360],[1280,720],[1280,720]], sourceWidth: 1280, sourceHeight: 720,
} as const;

/** Complete erosion/land/survey previews: per-scene chapter
 * clips re-encoded from the owner originals at source resolution
 * (owner call 2026-12-31, raise cap + split chapters). Scene 2 of
 * each is a 640x360 supplied source — recorded in clipSourceSizes,
 * named to learners, never upscaled. */
export const EROSION_COMPLETE_LINES = [
  { speaker: "CHILD", text: "Where did the hillside go?" },
  { speaker: "EXPERT", text: "Rain took it. Water racing down bare soil carries the soil away." },
  { speaker: "CHILD", text: "The whole hill is moving?" },
  { speaker: "EXPERT", text: "That loss is erosion." },
  { speaker: "CHILD", text: "Erosion means the soil is leaving its home." },
  { speaker: "EXPERT", text: "We will pour the same water onto three trays: bare soil, covered soil, and rows across the slope." },
  { speaker: "CHILD", text: "Same rain for all three?" },
  { speaker: "EXPERT", text: "Watch which tray keeps its soil." },
  { speaker: "CHILD", text: "The bare one is already muddy!" },
  { speaker: "CHILD", text: "The contour rows kept theirs!" },
  { speaker: "EXPERT", text: "And the bare tray lost its soil." },
  { speaker: "EXPERT", text: "Rows across the slope turn runoff sideways, so water sinks in instead of racing down." },
  { speaker: "CHILD", text: "The water moves sideways and sinks down. It does not race down the hill." },
  { speaker: "CHILD", text: "Cover it, contour it, keep it." },
  { speaker: "EXPERT", text: "Yes. That is the recipe we can trust." },
  { speaker: "EXPERT", text: "That is conservation at work." },
  { speaker: "CHILD", text: "Keep soil on the hill, water in the soil." },
  { speaker: "CHILD", text: "Cover it, and contour it." },
  { speaker: "EXPERT", text: "And keep it. See you in the field!" },
] as const;
export const EROSION_COMPLETE = {
  topicId: "soil:erosion-conservation", status: "segment",
  filmSrc: "/media/soil/erosion-conservation-scene01.mp4", cardLoopSrc: "/media/soil/erosion-conservation-flow-complete-cut1-card-loop.mp4",
  captionsSrc: "/media/soil/erosion-conservation-scene01.vtt", seconds: 138, clipSrcs: ["/media/soil/erosion-conservation-scene01.mp4", "/media/soil/erosion-conservation-scene02.mp4", "/media/soil/erosion-conservation-scene03.mp4", "/media/soil/erosion-conservation-scene04.mp4", "/media/soil/erosion-conservation-scene05.mp4", "/media/soil/erosion-conservation-scene06.mp4", "/media/soil/erosion-conservation-scene07.mp4", "/media/soil/erosion-conservation-scene08.mp4", "/media/soil/erosion-conservation-scene09.mp4", "/media/soil/erosion-conservation-scene10.mp4"], clipCaptionsSrcs: ["/media/soil/erosion-conservation-scene01.vtt", "/media/soil/erosion-conservation-scene02.vtt", "/media/soil/erosion-conservation-scene03.vtt", "/media/soil/erosion-conservation-scene04.vtt", "/media/soil/erosion-conservation-scene05.vtt", "/media/soil/erosion-conservation-scene06.vtt", "/media/soil/erosion-conservation-scene07.vtt", "/media/soil/erosion-conservation-scene08.vtt", "/media/soil/erosion-conservation-scene09.vtt", "/media/soil/erosion-conservation-scene10.vtt"], clipDurations: [10.0,15.04,15.04,15.04,15.04,15.04,15.04,15.04,15.04,8.0], clipSourceSizes: [[1280,720],[640,360],[1280,720],[1280,720],[1280,720],[1280,720],[1280,720],[1280,720],[1280,720],[1280,720]], sourceWidth: 1280, sourceHeight: 720,
} as const;
export const LAND_COMPLETE_LINES = [
  { speaker: "CHILD", text: "Can the land say no to a house?" },
  { speaker: "EXPERT", text: "It can. Every parcel has a capability class." },
  { speaker: "CHILD", text: "Like a report card for land?" },
  { speaker: "EXPERT", text: "We will walk to three sites. First, this is flat, deep loam." },
  { speaker: "CHILD", text: "Deep, dark, and crumbly." },
  { speaker: "EXPERT", text: "This site is wet, low clay. That site is steep, thin soil over rock." },
  { speaker: "CHILD", text: "One site stays too wet, and the other site can slide!" },
  { speaker: "EXPERT", text: "Please explain where the garden and the house belong, and defend your choice." },
  { speaker: "CHILD", text: "No hints? Okay. I will think like the soil." },
  { speaker: "CHILD", text: "Garden on the loam, house on the flat — not the wet clay?" },
  { speaker: "EXPERT", text: "Why not the clay?" },
  { speaker: "EXPERT", text: "Exactly. Class two-e: moderate limits, erosion the main hazard." },
  { speaker: "CHILD", text: "We can use it, but we must protect it." },
  { speaker: "CHILD", text: "The map votes, and the soil wins." },
  { speaker: "EXPERT", text: "Yes, every time." },
  { speaker: "EXPERT", text: "Place with the land, not against it." },
  { speaker: "CHILD", text: "Right use, right place." },
  { speaker: "CHILD", text: "Right use, right place." },
  { speaker: "EXPERT", text: "And the land says yes!" },
] as const;
export const LAND_COMPLETE = {
  topicId: "soil:land-capability-use", status: "segment",
  filmSrc: "/media/soil/land-capability-use-scene01.mp4", cardLoopSrc: "/media/soil/land-capability-use-flow-complete-cut1-card-loop.mp4",
  captionsSrc: "/media/soil/land-capability-use-scene01.vtt", seconds: 110, clipSrcs: ["/media/soil/land-capability-use-scene01.mp4", "/media/soil/land-capability-use-scene02.mp4", "/media/soil/land-capability-use-scene03.mp4", "/media/soil/land-capability-use-scene04.mp4", "/media/soil/land-capability-use-scene05.mp4", "/media/soil/land-capability-use-scene06.mp4", "/media/soil/land-capability-use-scene07.mp4", "/media/soil/land-capability-use-scene08.mp4", "/media/soil/land-capability-use-scene09.mp4", "/media/soil/land-capability-use-scene10.mp4"], clipCaptionsSrcs: ["/media/soil/land-capability-use-scene01.vtt", "/media/soil/land-capability-use-scene02.vtt", "/media/soil/land-capability-use-scene03.vtt", "/media/soil/land-capability-use-scene04.vtt", "/media/soil/land-capability-use-scene05.vtt", "/media/soil/land-capability-use-scene06.vtt", "/media/soil/land-capability-use-scene07.vtt", "/media/soil/land-capability-use-scene08.vtt", "/media/soil/land-capability-use-scene09.vtt", "/media/soil/land-capability-use-scene10.vtt"], clipDurations: [10.0,15.04,8.0,15.04,15.04,8.0,8.0,15.04,8.0,8.0], clipSourceSizes: [[1280,720],[640,360],[1280,720],[1280,720],[1280,720],[1280,720],[1280,720],[1280,720],[1280,720],[1280,720]], sourceWidth: 1280, sourceHeight: 720,
} as const;
export const SURVEY_COMPLETE_LINES = [
  { speaker: "CHILD", text: "Does the map match the mud?" },
  { speaker: "EXPERT", text: "Web Soil Survey paints a farm in colored patches. Each patch is a map unit with ratings for real uses." },
  { speaker: "CHILD", text: "Ratings like good or bad for building?" },
  { speaker: "EXPERT", text: "First, draw your area. Then read its soils and ratings." },
  { speaker: "CHILD", text: "Red means trouble?" },
  { speaker: "EXPERT", text: "Then use an auger at one spot, and check the texture and wetness yourself." },
  { speaker: "CHILD", text: "This soil is wet, sticky, and gray." },
  { speaker: "CHILD", text: "This place is very limited for a septic field. Should we check another spot?" },
  { speaker: "EXPERT", text: "Where should we check?" },
  { speaker: "EXPERT", text: "Exactly. The rating warns; the auger confirms." },
  { speaker: "CHILD", text: "This soil crumbles in my hand, and it feels much drier." },
  { speaker: "CHILD", text: "We check the map first and the mud second, and we find the truth both times." },
  { speaker: "EXPERT", text: "That is how scientists check a site." },
  { speaker: "EXPERT", text: "That is a site evaluation." },
  { speaker: "CHILD", text: "And the mud agreed with the map." },
  { speaker: "CHILD", text: "Is the map always right?" },
  { speaker: "EXPERT", text: "It is usually right, and that is why we still use the auger." },
  { speaker: "CHILD", text: "Map first, mud second." },
  { speaker: "EXPERT", text: "And we find the truth both times!" },
] as const;
export const SURVEY_COMPLETE = {
  topicId: "soil:survey-maps-site", status: "segment",
  filmSrc: "/media/soil/survey-maps-site-scene01.mp4", cardLoopSrc: "/media/soil/survey-maps-site-flow-complete-cut1-card-loop.mp4",
  captionsSrc: "/media/soil/survey-maps-site-scene01.vtt", seconds: 89, clipSrcs: ["/media/soil/survey-maps-site-scene01.mp4", "/media/soil/survey-maps-site-scene02.mp4", "/media/soil/survey-maps-site-scene03.mp4", "/media/soil/survey-maps-site-scene04.mp4", "/media/soil/survey-maps-site-scene05.mp4", "/media/soil/survey-maps-site-scene06.mp4", "/media/soil/survey-maps-site-scene07.mp4", "/media/soil/survey-maps-site-scene08.mp4", "/media/soil/survey-maps-site-scene09.mp4", "/media/soil/survey-maps-site-scene10.mp4"], clipCaptionsSrcs: ["/media/soil/survey-maps-site-scene01.vtt", "/media/soil/survey-maps-site-scene02.vtt", "/media/soil/survey-maps-site-scene03.vtt", "/media/soil/survey-maps-site-scene04.vtt", "/media/soil/survey-maps-site-scene05.vtt", "/media/soil/survey-maps-site-scene06.vtt", "/media/soil/survey-maps-site-scene07.vtt", "/media/soil/survey-maps-site-scene08.vtt", "/media/soil/survey-maps-site-scene09.vtt", "/media/soil/survey-maps-site-scene10.vtt"], clipDurations: [10.0,15.04,8.0,8.0,8.0,8.0,8.0,8.0,8.0,8.0], clipSourceSizes: [[1280,720],[640,360],[1280,720],[1280,720],[1280,720],[1280,720],[1280,720],[1280,720],[1280,720],[1280,720]], sourceWidth: 1280, sourceHeight: 720,
} as const;
const COMPLETE_CHAPTERS = [{ label: "Wonder", startSeconds: 0 }, { label: "Discover", startSeconds: 30 }, { label: "Try It", startSeconds: 60 }] as const;
/** Erosion/land/survey pauses: each film pauses on its own
 * decision point, never a borrowed label (rock inline cure). */
export const EROSION_PAUSES = [
  { label: "Predict which tray keeps its soil", atSeconds: 40 },
  { label: "Choose a practice for the bare slope", atSeconds: 100 },
] as const;
export const LAND_PAUSES = [
  { label: "Predict where the garden belongs", atSeconds: 45 },
  { label: "Defend the placement you chose", atSeconds: 80 },
] as const;
export const SURVEY_PAUSES = [
  { label: "Predict the rating for this spot", atSeconds: 35 },
  { label: "Map or auger: which wins here?", atSeconds: 65 },
] as const;

export type SoilFilmPreview = {
  segment: typeof TEXTURE_SEGMENT | typeof FORMATION_HORIZONS_OWNER | typeof STRUCTURE_COLOR_DRAINAGE_OWNER | typeof PH_NUTRIENTS_FERTILITY_OWNER | typeof EROSION_COMPLETE | typeof LAND_COMPLETE | typeof SURVEY_COMPLETE;
  lines: readonly { speaker: string; text: string }[];
  chapters: readonly { label: string; startSeconds: number }[];
  pauses: readonly { label: string; atSeconds: number }[];
};

/** Preview segment for a topic, or null. A preview is never the
 * full film — the manifest stays pending and the player labels it
 * a preview. */
export function soilFilmPreview(topicId: string): SoilFilmPreview | null {
  if (topicId === FORMATION_HORIZONS_OWNER.topicId)
    return { segment: FORMATION_HORIZONS_OWNER, lines: FORMATION_HORIZONS_OWNER_LINES, chapters: FORMATION_OWNER_CHAPTERS, pauses: FORMATION_OWNER_PAUSES };
  if (topicId === STRUCTURE_COLOR_DRAINAGE_OWNER.topicId)
    return { segment: STRUCTURE_COLOR_DRAINAGE_OWNER, lines: STRUCTURE_COLOR_DRAINAGE_OWNER_LINES, chapters: STRUCTURE_OWNER_CHAPTERS, pauses: STRUCTURE_OWNER_PAUSES };
  if (topicId === PH_NUTRIENTS_FERTILITY_OWNER.topicId)
    return { segment: PH_NUTRIENTS_FERTILITY_OWNER, lines: PH_NUTRIENTS_FERTILITY_OWNER_LINES, chapters: PH_OWNER_CHAPTERS, pauses: PH_OWNER_PAUSES };
  if (topicId === EROSION_COMPLETE.topicId)
    return { segment: EROSION_COMPLETE, lines: EROSION_COMPLETE_LINES, chapters: COMPLETE_CHAPTERS, pauses: EROSION_PAUSES };
  if (topicId === LAND_COMPLETE.topicId)
    return { segment: LAND_COMPLETE, lines: LAND_COMPLETE_LINES, chapters: COMPLETE_CHAPTERS, pauses: LAND_PAUSES };
  if (topicId === SURVEY_COMPLETE.topicId)
    return { segment: SURVEY_COMPLETE, lines: SURVEY_COMPLETE_LINES, chapters: COMPLETE_CHAPTERS, pauses: SURVEY_PAUSES };
  if (topicId === TEXTURE_SEGMENT.topicId)
    return { segment: TEXTURE_SEGMENT, lines: TEXTURE_SEGMENT_LINES, chapters: TEXTURE_CHAPTERS, pauses: TEXTURE_PAUSES };
  return null;
}

/** Owner-film chapters/pauses, one set per film, on its own
 * 8.04s scene boundaries and inside its own length. The cut-5
 * pilot timings (pause at 85s) outlived the 80s owner cut, and
 * structure/pH borrowed the texture insert's pinch pause —
 * both wrong on screen (council+blackbox 2026-12-31). */
export const FORMATION_OWNER_CHAPTERS = [
  { label: "Wonder", startSeconds: 0 },
  { label: "Discover", startSeconds: 24.12 },
  { label: "Try It", startSeconds: 56.28 },
] as const;
export const FORMATION_OWNER_PAUSES = [
  { label: "Predict: where did the pale band's bits go?", atSeconds: 40 },
  { label: "Choose what to check next", atSeconds: 72 },
] as const;
export const STRUCTURE_OWNER_CHAPTERS = [
  { label: "Wonder", startSeconds: 0 },
  { label: "Discover", startSeconds: 24.12 },
  { label: "Try It", startSeconds: 56.28 },
] as const;
export const STRUCTURE_OWNER_PAUSES = [
  { label: "Predict which pit drinks faster", atSeconds: 40 },
  { label: "Choose what to check next", atSeconds: 72 },
] as const;
export const PH_OWNER_CHAPTERS = [
  { label: "Wonder", startSeconds: 0 },
  { label: "Discover", startSeconds: 24.12 },
  { label: "Try It", startSeconds: 48.24 },
] as const;
export const PH_OWNER_PAUSES = [
  { label: "Predict which bed is too acid", atSeconds: 32 },
  { label: "Predict what the lime does next", atSeconds: 48 },
] as const;

/** Article for a spoken duration: "an 81-second cut", but
 * "a 78-second cut" — the article follows the first spoken
 * word (eight/eleven/eighteen/eighty…), not the first digit. */
export function soilPreviewArticle(seconds: number): "a" | "an" {
  const n = Math.round(seconds);
  return n === 8 || n === 11 || n === 18 || (n >= 80 && n < 90) || (n >= 800 && n < 900)
    ? "an" : "a";
}

/** Honest preview notes for the player, derived from the segment
 * itself (never hand-copied per topic): below-HD source size and
 * missing scenes are named in plain words, so a soft or jumping
 * preview is never passed off as the finished HD film. */
export function soilPreviewQualityNotes(preview: SoilFilmPreview): string[] {
  const seg = preview.segment;
  const notes: string[] = [];
  seg.clipSourceSizes.forEach(([w, h], i) => {
    if (w < 1280 || h < 720)
      notes.push(`Preview quality: Scene ${i + 1} is ${w}×${h} — smaller than HD (1280×720), so that scene may look soft.`);
  });
  const sceneOf = (src: string) => Number(/scene(\d+)/.exec(src)?.[1] ?? 0);
  const have = new Set(seg.clipSrcs.map(sceneOf));
  const missing = Array.from({ length: Math.max(...have) }, (_, i) => i + 1)
    .filter((n) => !have.has(n));
  for (const n of missing)
    notes.push(`Scene ${n} is missing from this preview — the story jumps over it.`);
  return notes;
}
