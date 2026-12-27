import { it } from "node:test";
import assert from "node:assert/strict";
import {
  PRACTICE_ACRES,
  PRACTICE_ANIMALS,
  PRACTICE_ANIMAL_UNIT,
  PRACTICE_HARVEST_FRACTION,
  PRACTICE_LB_PER_ACRE,
  PRACTICE_LB_PER_AUM,
  PRACTICE_MONTHS,
  PRACTICE_PRODUCED_LB,
  PRACTICE_REMOVED_LB,
  availableAum,
  demandAum,
  formatAmount,
  stockingBalance,
  totalForageLb,
  usableForageLb,
  utilizationPercent,
  wholeAnimals,
} from "./answers.ts";

it("the practice example matches the stated arithmetic", () => {
  const total = totalForageLb(PRACTICE_ACRES, PRACTICE_LB_PER_ACRE);
  assert.equal(total, 120_000);
  const usable = usableForageLb(total!, PRACTICE_HARVEST_FRACTION);
  assert.equal(usable, 48_000);
  assert.equal(availableAum(usable!, PRACTICE_LB_PER_AUM), 60);
  assert.equal(demandAum(PRACTICE_ANIMALS, PRACTICE_ANIMAL_UNIT, PRACTICE_MONTHS), 30);
  assert.equal(utilizationPercent(PRACTICE_REMOVED_LB, PRACTICE_PRODUCED_LB), 40);
  assert.equal(stockingBalance(30, 60), "under");
});

it("rejects bad inputs and never formats NaN", () => {
  assert.equal(demandAum(-1, 1, 1), null);
  assert.equal(totalForageLb(Number.NaN, 1), null);
  assert.equal(usableForageLb(10, 1.5), null);
  assert.equal(availableAum(10, 0), null);
  assert.equal(utilizationPercent(1, 0), null);
  assert.equal(stockingBalance(Number.POSITIVE_INFINITY, 1), null);
  assert.equal(formatAmount(null), "not a usable number");
  assert.equal(formatAmount(Number.NaN), "not a usable number");
  assert.equal(wholeAnimals(60.9, 1, 1), 60);
});
