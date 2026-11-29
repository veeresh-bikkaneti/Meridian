/**
 * Shared subject toolkit — the types every subject module is built
 * from (TD-04.3). This folder is layer 1 (content): the registry
 * types, the answer shape, the year helpers and the clue-scene
 * description shapes live here so subject content (items.ts,
 * answers.ts, scenes.ts) can import them without importing up into
 * the registry or a feature screen. Nothing in this folder imports
 * above layer 1.
 */
import type { ComponentType } from "react";

export type AgeGroup = "7-10" | "10-18" | "18+";
export type MotionTier = "full" | "lite" | "flat";

export type UnitItem = {
  id: string;
  group: AgeGroup;
  objective: string;
  standard: { code: string; source: string } | "UNVERIFIED";
  why: string;
  buildsOn: string[];
  useElsewhere: string[];
};

export type SubjectProps = {
  group: AgeGroup;
  tier: MotionTier;
  onExit: () => void;
};

export type SubjectModule = {
  id: string;
  title: string;
  groups: AgeGroup[];
  released: boolean;
  units: UnitItem[];
  load: () => Promise<{ default: ComponentType<SubjectProps> }>;
};
