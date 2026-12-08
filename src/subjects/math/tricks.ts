/**
 * Math tricks records (Slice 1) — the 9 mental-math trick cases as
 * validated records, gated by the `mathTricks` flag.
 *
 * Content source: the owner's case pack (percent cross-out trick and
 * the Ticket Method, picked from two reels; every numeric answer in
 * the pack was recomputed from its rule by the pack's checker). The
 * cases: 3 per age band — percent cross-out and the ticket at 7-10,
 * the decimal walk, reverse percent and successive change at 10-18,
 * the generalised ticket, percent chains and a prove-it case at 18+.
 *
 * The records live beside ./items.ts, NOT inside MATH_RECORDS: the 53
 * shipped records are pinned by a frozen-fixture test, and the trick
 * cases must be invisible while the flag is off. This module holds
 * them in the exact same SubjectItem shape, validated by the same
 * validator (validate.ts runs them at prebuild, next to MATH_RECORDS),
 * and deals them only through the composed lookups at the foot of
 * this file, which the math case config uses:
 *
 * - flag off (the baked-in default): itemsForGroupWithTricks returns
 *   itemsForGroup untouched and answerForWithTricks never answers a
 *   trick id — the dealt math set is byte-identical to main.
 * - flag on: each band gains its 3 trick cases, appended after the
 *   shipped deal order (wave order is a promise to returning players,
 *   so the tricks never reshuffle it).
 *
 * Schema gap (named, not worked around): a trick case is a multi-round
 * drag sequence — the player crosses out zeros, drags chips into
 * ticket boxes, walks a decimal point — but AnswerEntry expresses one
 * question plus one follow-up, and no record field can hold rounds
 * 3+, the gesture data, or the per-misconception dialogue triggers.
 * So each record carries the case's anchor round as its answer and
 * the case's designed second round (for Case 1, the two-zero round
 * below) as its follow-up; the full round lists, drag data and
 * dialogue triggers land with Slice 2's trick-stage description
 * types, as data beside these records. Nothing here invents a
 * parallel answer system.
 *
 * Standards posture (the registry model: a real code or the literal
 * "UNVERIFIED", never an invented one): the percent cases that teach
 * the percent standards carry them (6.RP.A.3c for percent of a
 * quantity and finding the whole; 7.RP.A.3 for successive change).
 * The Ticket Method is a technique, not a standard — no named
 * standard covers it — so its records (and the two adult extensions
 * with no fitting code) carry "UNVERIFIED", with educator review
 * running after release, the registry's stated model. Provenance is
 * "UNVERIFIED" for all 9, like all 53 shipped math records.
 */
import { isEnabled } from "../../lib/flags.ts";
import { answerFor } from "./answers.ts";
import { itemsForGroup, toAnswerEntry, toUnitItem } from "./items.ts";
import type { AgeGroup, SubjectAnswer, SubjectItem, UnitItem } from "./items.ts";

export const MATH_TRICK_RECORDS: SubjectItem[] = [
  {
    id: "math-number:tricks:ten-percent-treasure",
    group: "7-10",
    objective:
      "After this, a child can find 10% or 50% of a round number by crossing out one zero from the percent and one from the number, shown by 10% of 80 and 10% of 200.",
    standard: {
      code: "6.RP.A.3c",
      source: "https://www.thecorestandards.org/Math/Content/6/RP/",
    },
    why: "A treasure counter, and the gate keeps a percent of your shells. Find the gate's share fast, before the tide comes in. Fit: the percent standard is 6.RP.A.3c (grade 6); this case is the gentle first meeting, placed in the 7-10 band by the owner's case pack.",
    buildsOn: [],
    useElsewhere: ["economics: a stall keeper's percent share of the day's take, worked out in your head"],
    answer: {
      prompt: "What is 10% of 80 shells?",
      choices: ["8", "18", "80"],
      correct: "8",
      value: 8,
      derivation: "Cross out one zero from each number — one from the percent, one from the shells: 1 × 8 = 8.",
      followUp: {
        prompt: "What is 10% of 200 shells?",
        choices: ["20", "2", "100"],
        correct: "20",
        value: 20,
        derivation:
          "The 200 card holds two zeros, but the hundred still takes only one from each card: 1 × 20 = 20.",
      },
    },
    provenance: "UNVERIFIED",
    media: [],
    leadPolicy: "answer-not-in-lead",
  },
  {
    id: "math-number:tricks:ticket-to-twelve",
    group: "7-10",
    objective:
      "After this, a child can multiply two numbers just above ten with the ticket boxes — cross-add for the left box, multiply the extras for the right, carrying when the right box overflows — shown by 11 × 11 and the carrying 13 × 14.",
    standard: "UNVERIFIED",
    why: "A train ticket with two empty boxes, and the train is about to leave. Punch the ticket: multiply the two numbers before it goes.",
    buildsOn: [],
    useElsewhere: ["travel: products just past ten, punched at a ticket window with no calculator"],
    answer: {
      prompt: "Punch the ticket: what is 11 × 11?",
      choices: ["121", "111", "101"],
      correct: "121",
      value: 121,
      derivation: "Extras are +1 and +1: left box 11 + 1 = 12, right box 1 × 1 = 1, so the ticket reads 121.",
      followUp: {
        prompt: "Punch the ticket: what is 13 × 14?",
        choices: ["182", "172", "192"],
        correct: "182",
        value: 182,
        derivation:
          "Extras +3 and +4: right box 3 × 4 = 12 — two digits in a one-digit box, so carry 1; left box 13 + 4 + 1 = 18, giving 182.",
      },
    },
    provenance: "UNVERIFIED",
    media: [],
    leadPolicy: "answer-not-in-lead",
  },
  {
    id: "math-number:tricks:square-staircase",
    group: "7-10",
    objective:
      "After this, a child can spot that the gaps between square numbers are the odd numbers climbing by two, and use the pattern to predict the next square before building it, shown by predicting 16 × 16 from the staircase.",
    standard: "UNVERIFIED",
    why: "A staircase of square tiles. Build each square with your ticket, read the steps between them — then name the next square before you build it.",
    buildsOn: ["math-number:tricks:ticket-to-twelve"],
    useElsewhere: ["building: square areas read off the pattern of steps, before anything is measured"],
    answer: {
      prompt:
        "The staircase squares are 121, 144, 169, 196, 225, and the steps between them climb by two each time. What is 16 × 16?",
      choices: ["256", "246", "255"],
      correct: "256",
      value: 256,
      derivation: "The steps are 23, 25, 27, 29, so the next step is 31: 225 + 31 = 256.",
      followUp: {
        prompt: "What step did you just add to climb from 225 to 256?",
        choices: ["31", "29", "33"],
        correct: "31",
        value: 31,
        derivation: "Each bigger square adds the next odd number: after 29 comes 31.",
      },
    },
    provenance: "UNVERIFIED",
    media: [],
    leadPolicy: "answer-not-in-lead",
  },
  {
    id: "math-number:tricks:walk-the-point",
    group: "10-18",
    objective:
      "After this, a learner can find a percent of any whole number by crossing out zeros while they last and walking the decimal point one step per zero still owed, shown by 7% of 400 and 3% of 152.",
    standard: {
      code: "6.RP.A.3c",
      source: "https://www.thecorestandards.org/Math/Content/6/RP/",
    },
    why: "A market stall where prices hide behind percents, and there is no calculator. The zeros will not always save you.",
    buildsOn: ["math-number:tricks:ten-percent-treasure"],
    useElsewhere: ["economics: sale prices at a market stall, figured with no calculator"],
    answer: {
      prompt: "What is 7% of 400?",
      choices: ["28", "70", "280"],
      correct: "28",
      value: 28,
      derivation: "Cross out two zeros — one for the hundred, one from 400: 7 × 4 = 28.",
      followUp: {
        prompt: "What is 3% of 152?",
        choices: ["4.56", "45.6", "0.456"],
        correct: "4.56",
        value: 4.56,
        derivation:
          "No zeros to cross: 3 × 152 = 456, then walk the point two steps left — one per zero the hundred is owed: 4.56.",
      },
    },
    provenance: "UNVERIFIED",
    media: [],
    leadPolicy: "answer-not-in-lead",
  },
  {
    id: "math-number:tricks:find-the-whole",
    group: "10-18",
    objective:
      "After this, a learner can find the whole when given a part and its percent by dividing — including sale and growth problems where the percent was taken of the unknown whole — shown by 45 as 15% of a whole and a 64-coin sale price.",
    standard: {
      code: "6.RP.A.3c",
      source: "https://www.thecorestandards.org/Math/Content/6/RP/",
    },
    why: "Percent problems read backwards. You can see the part; the whole it came from is missing.",
    buildsOn: ["math-number:tricks:walk-the-point"],
    useElsewhere: ["economics: the full price behind a sale tag; the starting score behind a grown score"],
    answer: {
      prompt: "45 is 15% of what number?",
      choices: ["300", "150", "675"],
      correct: "300",
      value: 300,
      derivation: "Read it backwards: the whole is the part divided by the percent as a decimal: 45 ÷ 0.15 = 300.",
      followUp: {
        prompt: "A game costs 64 coins after a 20% sale. What was the full price?",
        choices: ["80", "76.8", "84"],
        correct: "80",
        value: 80,
        derivation:
          "The 64 coins are 80% of the whole — the sale took 20% away — so the whole is 64 ÷ 0.8 = 80, not 64 ÷ 0.2.",
      },
    },
    provenance: "UNVERIFIED",
    media: [],
    leadPolicy: "answer-not-in-lead",
  },
  {
    id: "math-number:tricks:up-down-not-home",
    group: "10-18",
    objective:
      "After this, a learner can show that a rise of a% followed by a fall of a% never returns to the start, because the second percent acts on a different amount, shown by riding 200 up 10% and down 10%.",
    standard: {
      code: "7.RP.A.3",
      source: "https://www.thecorestandards.org/Math/Content/7/RP/",
    },
    why: "A price elevator. Everyone says up a percent then down the same percent lands back at the start. Ride it and see.",
    buildsOn: ["math-number:tricks:walk-the-point"],
    useElsewhere: ["economics: a price that rose then fell by the same percent is not the price you started with"],
    answer: {
      prompt: "A price of 200 goes up 10%, then the new price goes down 10%. Where does it land?",
      choices: ["198", "200", "202"],
      correct: "198",
      value: 198,
      derivation:
        "200 × 1.1 = 220, then 220 × 0.9 = 198 — the fall is 10% of the bigger 220, so it takes away more than the rise added.",
      followUp: {
        prompt: "A price of 500 goes up 20%, then the new price goes down 20%. Where does it land?",
        choices: ["480", "500", "520"],
        correct: "480",
        value: 480,
        derivation:
          "500 × 1.2 = 600, then 600 × 0.8 = 480. Up a% then down a% always loses a²/100 percent — here 4% of 500, which is 20.",
      },
    },
    provenance: "UNVERIFIED",
    media: [],
    leadPolicy: "answer-not-in-lead",
  },
  {
    id: "math-number:tricks:any-base-either-side",
    group: "18+",
    objective:
      "After this, an adult can run the ticket method at any base and on either side of it — padding the right box to the base's zeros and settling a negative right box by borrowing one base — shown by 98 × 97 and 1006 × 1007.",
    standard: "UNVERIFIED",
    why: "The ticket machine, unlocked: any base, either side of it. Below the base the extras go negative — and the boxes still have to line up. Fit: no code fits; this is an adult extension of the ticket method (the nearest school content is two-digit multiplication, 5.NBT.B.5).",
    buildsOn: ["math-number:tricks:ticket-to-twelve"],
    useElsewhere: ["economics: comparing two quotes near a round hundred, in your head"],
    answer: {
      prompt: "Using the ticket at base 100, what is 98 × 97?",
      choices: ["9,506", "9,416", "9,606"],
      correct: "9,506",
      value: 9506,
      derivation:
        "Deficits −2 and −3: left box 98 − 3 = 95 (cross-subtract the other number's deficit), right box (−2) × (−3) = 6 padded to the base's two digits as 06 — so 9,506.",
      followUp: {
        prompt: "Using the ticket at base 1000, what is 1006 × 1007?",
        choices: ["1,013,042", "1,013,420", "1,130,042"],
        correct: "1,013,042",
        value: 1013042,
        derivation:
          "Extras +6 and +7: left box 1006 + 7 = 1013, right box 6 × 7 = 42 padded to the base's three digits as 042 — so 1,013,042.",
      },
    },
    provenance: "UNVERIFIED",
    media: [],
    leadPolicy: "answer-not-in-lead",
  },
  {
    id: "math-number:tricks:chains-and-undoings",
    group: "18+",
    objective:
      "After this, an adult can chain percent changes as multipliers and find the exact percent that undoes a given rise, shown by the 80 that comes home and the 20% that undoes a 25% rise.",
    standard: "UNVERIFIED",
    why: "A string and a bag of percent beads. String the changes one after another and watch the needle — the beads line up like adding, but every bead multiplies everything already on the string. Fit: no single code fits; this is an adult extension (the nearest school code is 7.RP.A.3, multistep percent problems).",
    buildsOn: ["math-number:tricks:up-down-not-home"],
    useElsewhere: ["economics: undoing a rise exactly — a fee on a fee, a tax, a chain of discounts"],
    answer: {
      prompt: "80 goes up 25%, then the result goes down 20%. Where does it land?",
      choices: ["80", "84", "76"],
      correct: "80",
      value: 80,
      derivation:
        "80 × 1.25 = 100, then 100 × 0.8 = 80 — home exactly, because the multipliers undo each other: 1.25 × 0.8 = 1.",
      followUp: {
        prompt: "What down-percent exactly undoes an up-25%?",
        choices: ["20%", "25%", "16.7%"],
        correct: "20%",
        value: 20,
        derivation:
          "The undo multiplier is 1 ÷ 1.25 = 0.8, which is a fall of 20%. In general, up a% is undone by down 100a/(100+a)% — here 2500/125 = 20%.",
      },
    },
    provenance: "UNVERIFIED",
    media: [],
    leadPolicy: "answer-not-in-lead",
  },
  {
    id: "math-number:tricks:prove-it-race-it",
    group: "18+",
    objective:
      "After this, an adult can prove both tricks — expanding (10 + a)(10 + b) to expose the two ticket boxes, and showing a crossed-out zero pair is the division by 100 inside p% of n — and estimate a percent by rounding first, shown by the expansion and the 19% of 812 race.",
    standard: "UNVERIFIED",
    why: "The workshop behind the tricks. You have used both of them; now earn them — then race them. Fit: no code fits; this is adult olympiad-style justification and estimation.",
    buildsOn: ["math-number:tricks:any-base-either-side", "math-number:tricks:walk-the-point"],
    useElsewhere: ["teaching: a trick you can prove is a tool you can trust in a contest"],
    answer: {
      prompt: "Expand (10 + a)(10 + b). Which piece of the expansion is the ticket's left box?",
      choices: ["10 + a + b", "100", "a × b"],
      correct: "10 + a + b",
      derivation:
        "(10 + a)(10 + b) = 100 + 10a + 10b + ab = 10 × (10 + a + b) + ab — so the left box is one number plus the other number's extra, and ab is the right box.",
      followUp: {
        prompt:
          "The race: estimate 19% of 812 in a few seconds. The true value is 154.28, and an estimate scores when it lands within about a tenth of it. Which estimate scores?",
        choices: ["160", "120", "200"],
        correct: "160",
        value: 160,
        derivation:
          "Round first: 20% of 800 = 160. The scoring band around 154.28 runs from about 139 to about 170, so 160 lands inside — the skill is choosing what to round.",
      },
    },
    provenance: "UNVERIFIED",
    media: [],
    leadPolicy: "answer-not-in-lead",
  },
];

/** The trick case ids, in pack order. */
export const MATH_TRICK_IDS: readonly string[] = MATH_TRICK_RECORDS.map((record) => record.id);

const TRICK_BY_ID = new Map(MATH_TRICK_RECORDS.map((record) => [record.id, record]));

/** The trick cases as playable units (the UnitItem projection). */
export function trickUnits(): UnitItem[] {
  return MATH_TRICK_RECORDS.map(toUnitItem);
}

/** The trick cases for one age band, in pack order. */
export function trickItemsForGroup(group: AgeGroup): UnitItem[] {
  return trickUnits().filter((item) => item.group === group);
}

/** The answer entry for a trick case id, or null for any other id. */
export function trickAnswerFor(itemId: string): SubjectAnswer | null {
  const record = TRICK_BY_ID.get(itemId);
  return record ? toAnswerEntry(record) : null;
}

/** Whether the trick cases are switched on for this session. */
export function mathTricksEnabled(): boolean {
  return isEnabled("mathTricks");
}

/**
 * The case config's item lookup: the shipped band items, with the
 * band's trick cases appended while the flag is on. Flag off, this
 * returns itemsForGroup's own array — the dealt set is main's,
 * untouched.
 */
export function itemsForGroupWithTricks(group: AgeGroup): UnitItem[] {
  const base = itemsForGroup(group);
  return mathTricksEnabled() ? [...base, ...trickItemsForGroup(group)] : base;
}

/**
 * The case config's answer lookup: shipped answers first (they win
 * every shared id by construction — the id sets are disjoint), then
 * trick answers, and only while the flag is on.
 */
export function answerForWithTricks(itemId: string): SubjectAnswer | null {
  return answerFor(itemId) ?? (mathTricksEnabled() ? trickAnswerFor(itemId) : null);
}
