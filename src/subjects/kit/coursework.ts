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
  certificate: { stationLabel: string; nextLabel: string; expertCelebration?: boolean };
  readMore?: ReadMoreRef;
};

const WVCA = "West Virginia Conservation Agency — Envirothon training";

export const COURSEWORK: Record<string, CourseworkExtras> = {
  "mental-math": {
    certificate: { stationLabel: "Mental Math", nextLabel: "Next: pick another station" },
  },
  "soil-lab": {
    certificate: { stationLabel: "Soil Lab", nextLabel: "Next station: Water & Watershed", expertCelebration: true },
    readMore: {
      label: "USDA-NRCS Web Soil Survey",
      url: "https://websoilsurvey.nrcs.usda.gov/app/",
      video: { youtubeId: "GGOlI4c7ZJ0", title: "2021 WV Envirothon Soils Training Video", source: WVCA, educatorVerify: true },
    },
  },
  "water-watershed": {
    certificate: { stationLabel: "Water & Watershed", nextLabel: "Next station: Forest Cruiser", expertCelebration: true },
    readMore: {
      label: "USGS Water Science School — watersheds and drainage basins",
      url: "https://www.usgs.gov/water-science-school/science/watersheds-and-drainage-basins",
      video: { youtubeId: "uCqKMZBaf9w", title: "WV Envirothon Aquatics Video", source: WVCA, educatorVerify: true },
    },
  },
  "forest-cruiser": {
    certificate: { stationLabel: "Forest Cruiser", nextLabel: "Next station: Wildlife", expertCelebration: true },
    readMore: {
      label: "USDA Forest Service — forest management",
      url: "https://www.fs.usda.gov/managing-land/forest-management",
      video: { youtubeId: "4ekUdHsaN9c", title: "2021 WV Envirothon Forestry Training Video", source: WVCA, educatorVerify: true },
    },
  },
  wildlife: {
    certificate: { stationLabel: "Wildlife", nextLabel: "Next station: Field Maps", expertCelebration: true },
    readMore: {
      label: "US Fish & Wildlife Service — endangered species",
      url: "https://www.fws.gov/program/endangered-species",
      video: { youtubeId: "Ib-_Dp7N1Wg", title: "2021 WV Envirothon Wildlife Training Video", source: WVCA, educatorVerify: true },
    },
  },
  "field-maps": {
    certificate: { stationLabel: "Field Maps", nextLabel: "Next station: Current Issue", expertCelebration: true },
    readMore: {
      label: "USGS — finding your way with map and compass",
      url: "https://www.usgs.gov/educational-resources/finding-your-way-map-and-compass",
    },
  },
  "current-issue": {
    certificate: { stationLabel: "Current Issue", nextLabel: "Next: Field Plan (oral practice substitute)", expertCelebration: true },
    readMore: {
      label: "US EPA — basic information about nonpoint source pollution",
      url: "https://www.epa.gov/nps/basic-information-about-nonpoint-source-nps-pollution",
    },
  },
  "field-plan": {
    certificate: { stationLabel: "Field Plan (oral practice substitute)", nextLabel: "Next: back to the stations", expertCelebration: true },
    readMore: {
      label: "NCF-Envirothon — the competition (format context)",
      url: "https://envirothon.org/",
    },
  },
};

export function courseworkFor(subjectId: string): CourseworkExtras | Record<string, never> {
  return COURSEWORK[subjectId] ?? {};
}

export { certificateLines, videoWatchUrl } from "./coursework-helpers.ts";
