/**
 * Coursework extras data (slice B, owner-approved 2026-12-21):
 * certificate station labels + learner Read-more citations for the
 * dark Mental Math / Envirothon subjects. Official sources only;
 * URLs are the ones already pinned in each subject's SOURCES.md
 * (verified reachable 2026-12-21) plus the WV Conservation Agency
 * Envirothon training videos linked from its official Envirothon
 * page. Videos are poster tap-to-load only — nothing loads until
 * the learner taps — and each carries an educator-queue flag:
 * captions + human-spoken narration must be verified by an
 * educator before any flip (UNVERIFIED does not ship).
 */
import type { ReadMoreRef } from "./types.ts";

export type CourseworkExtras = {
  certificate: { stationLabel: string; nextLabel: string };
  readMore?: ReadMoreRef;
};

const WVCA = "West Virginia Conservation Agency — Envirothon training";

export const COURSEWORK: Record<string, CourseworkExtras> = {
  "mental-math": {
    certificate: { stationLabel: "Mental Math", nextLabel: "Next: pick another station" },
  },
  "soil-lab": {
    certificate: { stationLabel: "Soil Lab", nextLabel: "Next station: Water & Watershed" },
    readMore: {
      label: "USDA-NRCS Soil Survey Manual",
      url: "https://www.nrcs.usda.gov/sites/default/files/2022-09/Soil-Survey-Manual.pdf",
      video: { youtubeId: "GGOlI4c7ZJ0", title: "Envirothon Soils Training Video", source: WVCA, educatorVerify: true },
    },
  },
  "water-watershed": {
    certificate: { stationLabel: "Water & Watershed", nextLabel: "Next station: Forest Cruiser" },
    readMore: {
      label: "USGS Water Science School — watersheds and drainage basins",
      url: "https://www.usgs.gov/water-science-school/science/watersheds-and-drainage-basins",
      video: { youtubeId: "uCqKMZBaf9w", title: "Envirothon Aquatics Teacher Training Session", source: WVCA, educatorVerify: true },
    },
  },
  "forest-cruiser": {
    certificate: { stationLabel: "Forest Cruiser", nextLabel: "Next station: Wildlife" },
    readMore: {
      label: "USDA Forest Service",
      url: "https://www.fs.usda.gov/",
      video: { youtubeId: "4ekUdHsaN9c", title: "Envirothon Forestry Teacher Training Session", source: WVCA, educatorVerify: true },
    },
  },
  wildlife: {
    certificate: { stationLabel: "Wildlife", nextLabel: "Next station: Field Maps" },
    readMore: {
      label: "US Fish & Wildlife Service — endangered species",
      url: "https://www.fws.gov/program/endangered-species",
      video: { youtubeId: "Ib-_Dp7N1Wg", title: "Envirothon Wildlife Training Video", source: WVCA, educatorVerify: true },
    },
  },
  "field-maps": {
    certificate: { stationLabel: "Field Maps", nextLabel: "Next station: Current Issue" },
    readMore: {
      label: "USGS — finding your way with map and compass",
      url: "https://www.usgs.gov/educational-resources/finding-your-way-map-and-compass",
    },
  },
  "current-issue": {
    certificate: { stationLabel: "Current Issue", nextLabel: "Next: Field Plan" },
    readMore: {
      label: "US EPA — what is nonpoint source pollution",
      url: "https://www.epa.gov/sites/default/files/2015-12/documents/whatisnonpointsourcepollution.pdf",
    },
  },
  "field-plan": {
    certificate: { stationLabel: "Field Plan (oral practice substitute)", nextLabel: "Next: back to the stations" },
    readMore: {
      label: "NCF-Envirothon — the competition (format context)",
      url: "https://envirothon.org/",
    },
  },
};

export function courseworkFor(subjectId: string): CourseworkExtras | Record<string, never> {
  return COURSEWORK[subjectId] ?? {};
}

/** Certificate lines: the name is typed on-device, shown only on
 * the certificate the learner saves — never stored or sent. */
export function certificateLines(name: string, stationLabel: string): string[] {
  const shown = name.trim().slice(0, 40) || "A Meridian explorer";
  return ["Certificate of completion", shown, `finished the ${stationLabel} station`, "Meridian — free for kids"];
}

/** Tap-to-load embed: nocookie host, captions on, no autoplay
 * until the tap that creates the iframe. */
export function videoEmbedUrl(youtubeId: string): string {
  return `https://www.youtube-nocookie.com/embed/${youtubeId}?cc_load_policy=1&rel=0`;
}
