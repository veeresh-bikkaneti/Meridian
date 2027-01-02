/**
 * Film scripts, captions, and transcripts for the seven Range
 * topics. Motion files are owed: these records are not a
 * LessonFilm descriptor and do not invent durations-as-files,
 * byte sizes, or player paths.
 */

export type FilmChapter = "wonder" | "discover" | "try-it";

export interface FilmCue {
  speaker: "Pip" | "Reed";
  caption: string;
  chapter: FilmChapter;
}

export interface FilmPause {
  id: "predict" | "identify";
  prompt: string;
  /** Unscored. The player taps to continue. */
  choices: readonly string[];
}

export interface RangeFilmScript {
  topicId: string;
  slug: string;
  status: "owed";
  targetSec: number;
  cast: "Pip the child explorer and Reed the range expert";
  cues: readonly FilmCue[];
  pauses: readonly [FilmPause, FilmPause];
  transcript: string;
}

const PIP = "Pip" as const;
const REED = "Reed" as const;

function script(
  topicId: string,
  slug: string,
  cues: FilmCue[],
  pauses: [FilmPause, FilmPause],
): RangeFilmScript {
  const transcript = cues.map((cue) => `${cue.speaker}: ${cue.caption}`).join(" ");
  return {
    topicId,
    slug,
    status: "owed",
    targetSec: 80,
    cast: "Pip the child explorer and Reed the range expert",
    cues,
    pauses,
    transcript,
  };
}

export const RANGE_FILMS: readonly RangeFilmScript[] = [
  script(
    "range:rangeland-basics",
    "rangeland-basics",
    [
      { speaker: PIP, chapter: "wonder", caption: "Wow, this grass goes on and on." },
      { speaker: REED, chapter: "wonder", caption: "This prairie is a rangeland." },
      { speaker: REED, chapter: "discover", caption: "Grasses, flowers, and shrubs live together." },
      { speaker: REED, chapter: "discover", caption: "Rain, soil, plants, and animals connect." },
      { speaker: PIP, chapter: "try-it", caption: "A plowed wheat field is different." },
      { speaker: REED, chapter: "try-it", caption: "That field is planted every year." },
    ],
    [
      { id: "predict", prompt: "What do you think a rangeland is mostly made of?", choices: ["Native grasses and shrubs", "A parking lot"] },
      { id: "identify", prompt: "Which place is the rangeland?", choices: ["The prairie of native grasses", "The wheat field plowed each year"] },
    ],
  ),
  script(
    "range:plant-identification",
    "plant-identification",
    [
      { speaker: PIP, chapter: "wonder", caption: "These plants are not all the same." },
      { speaker: REED, chapter: "wonder", caption: "Grasses have long narrow leaves." },
      { speaker: REED, chapter: "discover", caption: "A forb has a broad leaf." },
      { speaker: REED, chapter: "discover", caption: "A shrub has woody stems." },
      { speaker: PIP, chapter: "try-it", caption: "That tall seed head has three parts." },
      { speaker: REED, chapter: "try-it", caption: "The lesson names that grass big bluestem." },
    ],
    [
      { id: "predict", prompt: "A plant with a wide flat leaf is usually which kind?", choices: ["A forb", "A grass"] },
      { id: "identify", prompt: "Which shape is a grass leaf?", choices: ["Long and narrow", "Broad and flat"] },
    ],
  ),
  script(
    "range:ecological-sites",
    "ecological-sites",
    [
      { speaker: PIP, chapter: "wonder", caption: "This hill grows different plants." },
      { speaker: REED, chapter: "wonder", caption: "It is a different ecological site." },
      { speaker: REED, chapter: "discover", caption: "Soil and site change the plant cover." },
      { speaker: REED, chapter: "discover", caption: "Cover helps the land catch rain." },
      { speaker: PIP, chapter: "try-it", caption: "Bare ground is a health clue." },
      { speaker: REED, chapter: "try-it", caption: "Health includes soil, plants, and water." },
    ],
    [
      { id: "predict", prompt: "Will every site grow the same plants?", choices: ["No, sites differ", "Yes, always the same"] },
      { id: "identify", prompt: "Which clue is about rangeland health?", choices: ["Soil, plants, and water still working", "The color of a hat"] },
    ],
  ),
  script(
    "range:grazing-and-recovery",
    "grazing-and-recovery",
    [
      { speaker: PIP, chapter: "wonder", caption: "The cattle are eating this patch." },
      { speaker: REED, chapter: "wonder", caption: "Grazing is how they take a bite." },
      { speaker: REED, chapter: "discover", caption: "Then the herd moves on." },
      { speaker: REED, chapter: "discover", caption: "Rest lets leaves and roots recover." },
      { speaker: PIP, chapter: "try-it", caption: "Recovery still needs rain and season." },
      { speaker: REED, chapter: "try-it", caption: "A dry season can slow the regrowth." },
    ],
    [
      { id: "predict", prompt: "After animals leave a patch, what does the patch need?", choices: ["Rest so plants can grow", "To be grazed again the same day"] },
      { id: "identify", prompt: "Which pattern gives a patch a rest?", choices: ["Move the herd, then let the patch rest", "Stay on one patch all season"] },
    ],
  ),
  script(
    "range:stocking-and-measurement",
    "stocking-and-measurement",
    [
      { speaker: PIP, chapter: "wonder", caption: "How much grass can they eat?" },
      { speaker: REED, chapter: "wonder", caption: "First we measure the forage." },
      { speaker: REED, chapter: "discover", caption: "We keep a share for the land." },
      { speaker: REED, chapter: "discover", caption: "Then convert usable forage to AUM." },
      { speaker: PIP, chapter: "try-it", caption: "Demand is the herd's need." },
      { speaker: REED, chapter: "try-it", caption: "Capacity is what the land sustains." },
    ],
    [
      { id: "predict", prompt: "Stocking rate describes which number?", choices: ["The grazing actually applied", "A forever limit with no site"] },
      { id: "identify", prompt: "Which comparison comes last?", choices: ["Herd demand against available AUM", "Ignoring the forage"] },
    ],
  ),
  script(
    "range:invasives-and-succession",
    "invasives-and-succession",
    [
      { speaker: PIP, chapter: "wonder", caption: "A new plant fills the bare spot." },
      { speaker: REED, chapter: "wonder", caption: "Disturbance opened that bare ground." },
      { speaker: REED, chapter: "discover", caption: "An introduced plant can spread there." },
      { speaker: REED, chapter: "discover", caption: "Intact prairie has less open soil." },
      { speaker: PIP, chapter: "try-it", caption: "Not every site follows one path." },
      { speaker: REED, chapter: "try-it", caption: "Early care can help native plants." },
    ],
    [
      { id: "predict", prompt: "Where can a new plant find room most easily?", choices: ["Bare ground after a disturbance", "A prairie with no open soil"] },
      { id: "identify", prompt: "Which branch resists new plants better?", choices: ["Intact native cover", "A wide bare patch"] },
    ],
  ),
  script(
    "range:adaptive-stewardship",
    "adaptive-stewardship",
    [
      { speaker: PIP, chapter: "wonder", caption: "The stream bank looks different." },
      { speaker: REED, chapter: "wonder", caption: "That green strip is riparian land." },
      { speaker: REED, chapter: "discover", caption: "We monitor the same places again." },
      { speaker: REED, chapter: "discover", caption: "A dry year means less forage." },
      { speaker: PIP, chapter: "try-it", caption: "The plan can change with the rain." },
      { speaker: REED, chapter: "try-it", caption: "Plants, rest, and water share one plan." },
    ],
    [
      { id: "predict", prompt: "In a dry year, forage is most likely to do what?", choices: ["Grow less than in a wet year", "Stay exactly the same everywhere"] },
      { id: "identify", prompt: "What belongs in a capstone grazing plan?", choices: ["Rest, forage, and the stream bank", "Only a horse's nickname"] },
    ],
  ),
];

export function filmForTopic(topicId: string): RangeFilmScript | null {
  return RANGE_FILMS.find((film) => film.topicId === topicId) ?? null;
}

/** Caption lines stay short: about 5 to 7 words. */
export function captionWordCount(caption: string): number {
  return caption.trim().split(/\s+/).filter(Boolean).length;
}

export function filmWebVtt(film: RangeFilmScript): string {
  const lines = ["WEBVTT", ""];
  film.cues.forEach((cue, index) => {
    const start = index * 8;
    const end = start + 7;
    lines.push(String(index + 1));
    lines.push(`${stamp(start)} --> ${stamp(end)}`);
    lines.push(`<v ${cue.speaker}>${cue.caption}`);
    lines.push("");
  });
  return lines.join("\n");
}

function stamp(totalSeconds: number): string {
  const minutes = Math.floor(totalSeconds / 60);
  const seconds = totalSeconds % 60;
  return `00:${String(minutes).padStart(2, "0")}:${String(seconds).padStart(2, "0")}.000`;
}

/** Same-origin motion path. The file may still be owed; nothing is fetched here. */
export function sameOriginFilmPath(slug: string): string {
  return `/media/range/${slug}.mp4`;
}

/** Ask for media only after play, and only once. */
export function filmLoadRequest(playing: boolean, requested: boolean, slug: string): string | null {
  if (!playing || requested) return null;
  return sameOriginFilmPath(slug);
}

export interface FilmMediaPort {
  load(path: string): Promise<string | null>;
}

export interface FilmHookState {
  step: number;
  playing: boolean;
  pause: "predict" | "identify" | null;
  captionsOn: boolean;
  transcriptOpen: boolean;
  rate: number;
  mediaUrl: string | null;
  mediaRequested: boolean;
}

export interface FilmHookModel {
  caption: string;
  vtt: string;
  transcript: string;
  rate: number;
  mediaUrl: string | null;
  request: string | null;
  frames: readonly string[];
  choices: readonly string[];
  prompt: string;
  reducedStill: boolean;
}

/** What the film screen shows: captions, transcript, speed, storyboard, lazy media. */
export function filmHookModel(film: RangeFilmScript, state: FilmHookState, reduced: boolean): FilmHookModel {
  const step = Math.min(film.cues.length - 1, Math.max(0, state.step));
  const pause = state.pause ? film.pauses[state.pause === "predict" ? 0 : 1] : null;
  return {
    caption: state.captionsOn ? film.cues[step]?.caption ?? "" : "",
    vtt: state.captionsOn ? filmWebVtt(film) : "",
    transcript: state.transcriptOpen ? film.transcript : "",
    rate: state.rate,
    mediaUrl: state.mediaUrl,
    request: filmLoadRequest(state.playing, state.mediaRequested, film.slug),
    frames: film.cues.slice(0, step + 1).map((cue) => cue.caption),
    choices: pause?.choices ?? [],
    prompt: pause?.prompt ?? "",
    reducedStill: reduced,
  };
}
