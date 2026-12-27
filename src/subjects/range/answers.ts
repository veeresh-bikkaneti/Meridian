/**
 * Range answers and forage math.
 *
 * Records live in ./items.ts. This module projects the answer
 * lookup and holds the pure stocking functions the records and
 * the lesson are checked against. Both files are content-layer
 * files, so the math stays here instead of a feature-layer module.
 *
 * Definitions used by the functions (not universal constants):
 * demand in animal unit months, usable forage as a stated harvest
 * fraction, and available animal unit months from a stated pounds
 * per animal unit month. Published conversions differ, so the
 * pounds-per-animal-unit-month figure is always an input.
 */
import { RANGE_RECORDS, toAnswerEntry } from "./items.ts";
import type { AnswerEntry } from "../kit/answer.ts";

export type RangeAnswerEntry = AnswerEntry;

export const RANGE_ANSWERS: Record<string, RangeAnswerEntry> = Object.fromEntries(
  RANGE_RECORDS.map((record) => [record.id, toAnswerEntry(record)]),
);

export function answerFor(itemId: string): RangeAnswerEntry | null {
  return RANGE_ANSWERS[itemId] ?? null;
}

/** Practice example locked by the station tests. Not a universal rule. */
export const PRACTICE_ACRES = 100;
export const PRACTICE_LB_PER_ACRE = 1200;
export const PRACTICE_HARVEST_FRACTION = 0.4;
export const PRACTICE_LB_PER_AUM = 800;
export const PRACTICE_ANIMALS = 10;
export const PRACTICE_ANIMAL_UNIT = 1;
export const PRACTICE_MONTHS = 3;
export const PRACTICE_REMOVED_LB = 400;
export const PRACTICE_PRODUCED_LB = 1000;

function finite(value: number): boolean {
  return typeof value === "number" && Number.isFinite(value);
}

/** Reject negative and non-finite inputs. Zero is allowed. */
function nonNegative(value: number): number | null {
  if (!finite(value) || value < 0) return null;
  return value;
}

/** Animal unit months demanded: animals × animal-unit equivalent × months. */
export function demandAum(animals: number, animalUnitEquivalent: number, months: number): number | null {
  const a = nonNegative(animals);
  const u = nonNegative(animalUnitEquivalent);
  const m = nonNegative(months);
  if (a === null || u === null || m === null) return null;
  return a * u * m;
}

/** Total dry forage, pounds: acres × pounds per acre. */
export function totalForageLb(acres: number, lbPerAcre: number): number | null {
  const area = nonNegative(acres);
  const rate = nonNegative(lbPerAcre);
  if (area === null || rate === null) return null;
  return area * rate;
}

/**
 * Usable forage, pounds. The harvest fraction is a site input
 * between 0 and 1, not a universal rule.
 */
export function usableForageLb(totalLb: number, harvestFraction: number): number | null {
  const total = nonNegative(totalLb);
  if (total === null || !finite(harvestFraction) || harvestFraction < 0 || harvestFraction > 1) return null;
  return total * harvestFraction;
}

/** Available animal unit months. lbPerAum is the conversion this problem states. */
export function availableAum(usableLb: number, lbPerAum: number): number | null {
  const usable = nonNegative(usableLb);
  if (usable === null || !finite(lbPerAum) || lbPerAum <= 0) return null;
  return usable / lbPerAum;
}

/** Utilization percent: removed ÷ produced × 100, same dry-weight units. */
export function utilizationPercent(removedLb: number, producedLb: number): number | null {
  const removed = nonNegative(removedLb);
  const produced = nonNegative(producedLb);
  if (removed === null || produced === null || produced === 0) return null;
  return (removed / produced) * 100;
}

export type StockingBalance = "under" | "match" | "over";

/** Compare applied demand with what the land can offer. Equal counts as a match. */
export function stockingBalance(demand: number, available: number): StockingBalance | null {
  const need = nonNegative(demand);
  const offer = nonNegative(available);
  if (need === null || offer === null) return null;
  if (need < offer) return "under";
  if (need > offer) return "over";
  return "match";
}

/**
 * Whole animals, rounded down only at this final step.
 * Intermediate forage math is not rounded.
 */
export function wholeAnimals(availableAumValue: number, animalUnitEquivalent: number, months: number): number | null {
  const offer = nonNegative(availableAumValue);
  const each = demandAum(1, animalUnitEquivalent, months);
  if (offer === null || each === null || each === 0) return null;
  return Math.floor(offer / each);
}

/** A player-facing number, or a plain fallback. Never returns NaN or Infinity. */
export function formatAmount(value: number | null): string {
  if (value === null || !finite(value)) return "not a usable number";
  if (Number.isInteger(value)) return String(value);
  return String(Math.round(value * 1000) / 1000);
}
