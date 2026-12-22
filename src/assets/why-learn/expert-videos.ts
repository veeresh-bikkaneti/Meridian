import soilExpertUrl from "./soil-lab-expert.mp4";
import waterExpertUrl from "./water-watershed-expert.mp4";
import forestExpertUrl from "./forest-cruiser-expert.mp4";
import wildlifeExpertUrl from "./wildlife-expert.mp4";
import fieldExpertUrl from "./field-maps-expert.mp4";
import certificatePosterUrl from "./envirothon-certificate.webp";

/**
 * Envirothon expert videos (owner-approved mockup + videos,
 * 2026-12-22): each dark station card's 4 s muted loop, poster
 * and still live in subject-card-media.ts (same files, replaced
 * in place); this module carries only the tap-to-load narrated
 * cut and its transcript. A cartoon child walks beside each
 * station's domain expert while the expert narrates — no Muse
 * avatar, no fox, no real-person likeness. Captions are burned
 * into every narrated cut; the transcript below is the same
 * words for readers and reduced-motion stills.
 *
 * Sizes (640x360, tap-to-load only, never fetched by the card):
 * soil 687 KB, water 1.16 MB, forest 1.01 MB, wildlife 678 KB,
 * field 1.06 MB. Loops are 118-160 KB in the card media module.
 * This module rides the lazy SubjectPicker chunk, so the entry
 * bundle never carries it. Every station stays released:false
 * until the educator gate and the owner's flip word.
 */
export interface ExpertVideo {
  expert: string;
  videoUrl: string;
  transcript: string;
}

export const EXPERT_VIDEOS: Record<string, ExpertVideo> = {
  "soil-lab": {
    expert: "soil scientist",
    videoUrl: soilExpertUrl,
    transcript:
      "Soil has layers, like a cake — dark topsoil on top, lighter subsoil below. Roots and tiny creatures live here, and they help plants grow.",
  },
  "water-watershed": {
    expert: "aquatic ecologist",
    videoUrl: waterExpertUrl,
    transcript:
      "A watershed is all the land that drains rain into one stream. Follow a drop of water, and you follow the story of the whole land.",
  },
  "forest-cruiser": {
    expert: "forester",
    videoUrl: forestExpertUrl,
    transcript:
      "Foresters measure a tree's trunk and height to know how the forest is growing. Every tree tells us a story, if we know how to read it.",
  },
  wildlife: {
    expert: "wildlife biologist",
    videoUrl: wildlifeExpertUrl,
    transcript:
      "Tracks and signs tell us which animals walked here, even when we cannot see them. A good detective reads the clues the forest leaves behind.",
  },
  "field-maps": {
    expert: "surveyor",
    videoUrl: fieldExpertUrl,
    transcript:
      "Contour lines join places at the same height. Close lines mean steep ground, and wide lines mean a gentle walk.",
  },
};

/** Certificate celebration poster: the child with all five
 *  experts (same cast as the card videos). */
export const ENVIROTHON_CERTIFICATE_POSTER = certificatePosterUrl;
