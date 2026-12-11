/**
 * progress-dashboard.ts — the pure derivation behind the "Your
 * progress" dashboard (Slice 4, issue #696).
 *
 * One block per picker row, in the picker's fixed subject order,
 * scoped to ONE age band — the band currently set globally. The
 * numbers come from bandProgress (subject-progress.ts), the same
 * derivation the picker cards use, so the dashboard's "N of M
 * solved" and "Resume · Puzzle K of M" can never disagree with the
 * card's. There is deliberately no cross-band total and no
 * subject-level aggregate here: other bands' solved ids are not
 * counted, listed, or named anywhere in a block.
 */
import type { AgeGroup, SubjectModule } from "../kit/types.ts";
import type { PickerRow } from "./picker-rows.ts";
import { bandProgress, type SubjectProgress } from "./subject-progress.ts";

export type DashboardBlock = {
  id: string;
  title: string;
  /** The released module, when the subject is playable in this band. */
  module?: SubjectModule;
  /** This band's item ids for the subject, in deal order. */
  bandItemIds: string[];
  /** Solved cases in THIS band only. */
  solvedCount: number;
  /** This band's total cases for the subject. */
  total: number;
  /** The case a Resume tap lands on (bandProgress's derivation). */
  resumeCase: number;
  /** True only while this band has progress to resume or clear. */
  hasProgress: boolean;
};

export function dashboardBlocks(
  rows: readonly PickerRow[],
  progress: SubjectProgress,
  band: AgeGroup,
): DashboardBlock[] {
  return rows.map((row) => {
    const bandItemIds = row.module
      ? row.module.units.filter((unit) => unit.group === band).map((unit) => unit.id)
      : [];
    const bandSlice = bandProgress(bandItemIds, progress[row.id] ?? []);
    return {
      id: row.id,
      title: row.title,
      ...(row.module ? { module: row.module } : {}),
      bandItemIds,
      solvedCount: bandSlice.solvedCount,
      total: bandSlice.total,
      resumeCase: bandSlice.resumeCase,
      hasProgress: bandSlice.solvedCount > 0,
    };
  });
}
