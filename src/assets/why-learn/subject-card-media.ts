import mathVideoUrl from "./math-film.mp4";
import mathPosterUrl from "./math-poster.webp";
import mathStillUrl from "./math-still.webp";
import physicsVideoUrl from "./physics-film.mp4";
import physicsPosterUrl from "./physics-poster.webp";
import physicsStillUrl from "./physics-still.webp";
import chemistryVideoUrl from "./chemistry-film.mp4";
import chemistryPosterUrl from "./chemistry-poster.webp";
import chemistryStillUrl from "./chemistry-still.webp";
import socialStudiesVideoUrl from "./social-studies-film.mp4";
import socialStudiesPosterUrl from "./social-studies-poster.webp";
import socialStudiesStillUrl from "./social-studies-still.webp";
import journalsVideoUrl from "./journals-film.mp4";
import journalsPosterUrl from "./journals-poster.webp";
import journalsStillUrl from "../home-v5/journal-tree.webp";
import soilLabVideoUrl from "./soil-lab-film.mp4";
import soilLabPosterUrl from "./soil-lab-poster.webp";
import soilLabStillUrl from "./soil-lab-still.webp";
import waterWatershedVideoUrl from "./water-watershed-film.mp4";
import waterWatershedPosterUrl from "./water-watershed-poster.webp";
import waterWatershedStillUrl from "./water-watershed-still.webp";
import forestCruiserVideoUrl from "./forest-cruiser-film.mp4";
import forestCruiserPosterUrl from "./forest-cruiser-poster.webp";
import forestCruiserStillUrl from "./forest-cruiser-still.webp";
import fieldMapsVideoUrl from "./field-maps-film.mp4";
import fieldMapsPosterUrl from "./field-maps-poster.webp";
import fieldMapsStillUrl from "./field-maps-still.webp";
import wildlifeVideoUrl from "./wildlife-film.mp4";
import wildlifePosterUrl from "./wildlife-poster.webp";
import wildlifeStillUrl from "./wildlife-still.webp";
import globeStillUrl from "../home-v5/globe-fallback.webp";

/**
 * Subject card media for the Why Learn picker (feat/why-learn-living-atlas,
 * the owner's "Living Atlas" pick, 2026-11-14) — the swap point for the
 * picker's card pictures, kept beside why-learn-art.ts the way
 * src/assets/home-v5/card-media.ts serves the home cards. Every card
 * renders through the one shared CardFilm component
 * (src/components/ui/card-film.tsx), which takes each card's film, poster
 * and still from here and nowhere else — a re-animated take ships by
 * replacing the files beside this module, never by editing component
 * code.
 *
 * Each film is a short seamless loop animated from the card's own
 * still (the still is the film's source image and its settle frame,
 * the home-card method): math's cart crosses the bridge over the
 * river, physics' pendulum swings while the rocket lifts and the
 * apple drops, chemistry's three flasks bubble, the social-studies
 * sailboat crosses the river town, and the journals tree sways with
 * drifting leaves. All five encode at 640×360, audio stripped, with
 * a 0.6 s crossfade at the seam:
 *   math-film.mp4            4.6 s   117,766 bytes
 *   physics-film.mp4         3.4 s    78,090 bytes
 *   chemistry-film.mp4       5.0 s    70,097 bytes
 *   social-studies-film.mp4  4.0 s   110,706 bytes
 *   journals-film.mp4        5.0 s   177,739 bytes
 * Posters are each film's own first frame (640×360 WebP, 12–21 KB).
 * Stills are the source scenes at 960×540 WebP quality 75 (20–32 KB);
 * the journals still is the home journal card's own tree art and the
 * general-knowledge still is the home globe's fallback map — both
 * are the repo's existing files, imported, never copied.
 *
 * General knowledge has NO film, deliberately: three attempts to
 * animate the relief map redrew it (the continents tiled, then
 * duplicated, then a storm bank and a relight), and a card film that
 * redraws the map teaches a wrong map. Its card keeps the pristine
 * still and takes its motion from overlays above the art instead
 * (src/subjects/shared/GkGlobeOverlay.tsx) — the same recipe the
 * home hero uses over its mountain painting.
 *
 * The five dark Envirothon stations (Mental Math's film/still are
 * deferred to its flip PR: its "Coming soon" card is already
 * visible on prod, so wiring its art here would leak dark work
 * onto a live surface — rock P1, PR #916). The stations
 * stations) carry films in the same pattern, owner order
 * 2026-12-20 ("The newly added cards dont have motion
 * animations like the others"): original line-craft scenes
 * rendered locally, each animating its own still with
 * visible periodic motion (abacus beads slide, a worm
 * travels the soil layers, a fish jumps the watershed, a
 * rabbit hops the meadow), 640x360, 4.0 s, audio stripped,
 * seamless by construction (every motion is periodic, so
 * the loop point needs no crossfade), 79-157 KB. Their
 * cards stay dark until each subject's release flip; the
 * media rides this lazy module, never the entry.
 *
 * Content rules, the why-learn-art.ts checklist: all art is original
 * work generated for this page; no TV-show imagery, characters,
 * logos or footage, no biology, no politics. The social-studies
 * townscape's buildings include a church tower, standing as one
 * piece of town architecture among the houses.
 */
export const SUBJECT_CARD_MEDIA: Record<
  string,
  { videoUrl: string; posterUrl: string; stillUrl: string }
> = {
  math: { videoUrl: mathVideoUrl, posterUrl: mathPosterUrl, stillUrl: mathStillUrl },
  physics: { videoUrl: physicsVideoUrl, posterUrl: physicsPosterUrl, stillUrl: physicsStillUrl },
  chemistry: {
    videoUrl: chemistryVideoUrl,
    posterUrl: chemistryPosterUrl,
    stillUrl: chemistryStillUrl,
  },
  "social-studies": {
    videoUrl: socialStudiesVideoUrl,
    posterUrl: socialStudiesPosterUrl,
    stillUrl: socialStudiesStillUrl,
  },
  journals: {
    videoUrl: journalsVideoUrl,
    posterUrl: journalsPosterUrl,
    stillUrl: journalsStillUrl,
  },
  "soil-lab": { videoUrl: soilLabVideoUrl, posterUrl: soilLabPosterUrl, stillUrl: soilLabStillUrl },
  "water-watershed": { videoUrl: waterWatershedVideoUrl, posterUrl: waterWatershedPosterUrl, stillUrl: waterWatershedStillUrl },
  "forest-cruiser": { videoUrl: forestCruiserVideoUrl, posterUrl: forestCruiserPosterUrl, stillUrl: forestCruiserStillUrl },
  "field-maps": { videoUrl: fieldMapsVideoUrl, posterUrl: fieldMapsPosterUrl, stillUrl: fieldMapsStillUrl },
  "wildlife": { videoUrl: wildlifeVideoUrl, posterUrl: wildlifePosterUrl, stillUrl: wildlifeStillUrl },
};

/** The still every picker card can stand on — the gated fallback for
 *  the film cards, and the whole picture for general knowledge. */
export const SUBJECT_CARD_STILLS: Record<string, string> = {
  math: mathStillUrl,
  // Mental Math stands on math's bridge still as a placeholder: its
  // "Coming soon" card is visible on prod while dark, so its own
  // still/film land only in the flip PR (rock P1, PR #916).
  "mental-math": mathStillUrl,
  "soil-lab": soilLabStillUrl,
  "water-watershed": waterWatershedStillUrl,
  "forest-cruiser": forestCruiserStillUrl,
  "field-maps": fieldMapsStillUrl,
  wildlife: wildlifeStillUrl,
  physics: physicsStillUrl,
  chemistry: chemistryStillUrl,
  "general-knowledge": globeStillUrl,
  "social-studies": socialStudiesStillUrl,
  journals: journalsStillUrl,
};
