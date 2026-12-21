/**
 * Mental Math records — the single validated content source for the
 * Mental Math subject (the mental-math tricks cluster: percent
 * cross-out and the Ticket Method, combined with Math Olympiad-style
 * practice — "tricks to do math fast").
 *
 * The 6 trick puzzles come from the owner's puzzle pack (percent
 * cross-out trick and the Ticket Method, picked from two reels;
 * every numeric answer in the pack was recomputed from its rule by
 * the pack's checker): percent cross-out, the ticket and the square
 * staircase at 7-10, the decimal walk at 10-18, the generalised
 * ticket and a prove-it puzzle at 18+. They first landed as records
 * inside the math subject (Slice 1 of PR #679, behind a flag); the
 * owner's ruling of 2026-12-09 made the cluster its own subject
 * card, so the records live here, namespaced `mental-math:tricks:*`.
 * The pack's three percent-concept puzzles (Find the Whole, Up Down
 * Not Home, Chains and Undoings) are concept, not trick, so the
 * owner's sort ruling of 2026-12-10 moved them to the Math subject
 * as dark records (`released: false` there, educator review
 * pending); Mental Math keeps the tricks. Three owner-approved
 * replacement speed tricks (2026-12-11) refill the thinned 10-18
 * band — split-and-add for x11, halve-and-ten / quarter-and-hundred
 * for x5 and x25, and the square that ends in 5 — taking the bands
 * to 3 / 4 / 2. Their full round lists, gesture specs,
 * misconception maps and dialogue scripts live as data in
 * ./replacement-tricks.ts; drag stages are a later lane. Growth is
 * data, never new wiring.
 *
 * Each record is one SubjectItem: the UnitItem fields (contract I2)
 * plus its answer, provenance, media rules and lead policy. Screens
 * read projections of these records (mentalMathUnits, answerFor);
 * they never join files by hand.
 *
 * Schema gap (named, not worked around): a trick puzzle is a
 * multi-round drag sequence — the player crosses out zeros, drags
 * chips into ticket boxes, walks a decimal point — but AnswerEntry
 * expresses one question plus one follow-up, and no record field can
 * hold rounds 3+, the gesture data, or the per-misconception
 * dialogue triggers. So each record carries the puzzle's anchor
 * round as its answer and the puzzle's designed second round (for
 * Case 1, the two-zero round below) as its follow-up; the full
 * round lists, drag data and dialogue triggers land with the
 * trick-stage description types, as data beside these records.
 * Nothing here invents a parallel answer system.
 *
 * Standards posture (the registry model: a real code or the literal
 * "UNVERIFIED", never an invented one): the percent-trick puzzles
 * that teach the percent standard carry it (6.RP.A.3c). The Ticket
 * Method is a technique, not a standard — no named standard covers
 * it — so its records (and the adult extensions with no fitting
 * code) carry "UNVERIFIED", with educator review running after
 * release, the registry's stated model. Provenance is "UNVERIFIED"
 * for all 6, like the shipped math records.
 */
import type { AgeGroup, UnitItem } from "../kit/types.ts";
import type { SubjectItem, SubjectAnswer } from "../math/items.ts";

export { SubjectItemSchema } from "../math/items.ts";
export type { SubjectItem, SubjectAnswer };

export const MENTAL_MATH_RECORDS: SubjectItem[] = [
  {
    id: "mental-math:tricks:ten-percent-treasure",
    group: "7-10",
    objective:
      "After this, a child can find 10% or 50% of a round number by crossing out one zero from the percent and one from the number, shown by 10% of 80 and 10% of 200.",
    standard: {
      code: "6.RP.A.3c",
      source: "https://www.thecorestandards.org/Math/Content/6/RP/",
    },
    why: "A treasure counter, and the gate keeps a percent of your shells. Find the gate's share fast, before the tide comes in.",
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
    id: "mental-math:tricks:ticket-to-twelve",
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
    id: "mental-math:tricks:square-staircase",
    group: "7-10",
    objective:
      "After this, a child can spot that the gaps between square numbers are the odd numbers climbing by two, and use the pattern to predict the next square before building it, shown by predicting 16 × 16 from the staircase.",
    standard: "UNVERIFIED",
    why: "A staircase of square tiles. Build each square with your ticket, read the steps between them — then name the next square before you build it.",
    buildsOn: ["mental-math:tricks:ticket-to-twelve"],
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
    id: "mental-math:tricks:walk-the-point",
    group: "10-18",
    objective:
      "After this, a learner can find a percent of any whole number by crossing out zeros while they last and walking the decimal point one step per zero still owed, shown by 7% of 400 and 3% of 152.",
    standard: {
      code: "6.RP.A.3c",
      source: "https://www.thecorestandards.org/Math/Content/6/RP/",
    },
    why: "A market stall where prices hide behind percents, and there is no calculator. The zeros will not always save you.",
    buildsOn: ["mental-math:tricks:ten-percent-treasure"],
    useElsewhere: ["economics: sale prices at a market stall, figured with no calculator"],
    answer: {
      prompt: "What is 7% of 400?",
      choices: ["28", "2.8", "70", "280"],
      correct: "28",
      value: 28,
      derivation: "Cross out two zeros — one for the hundred, one from 400: 7 × 4 = 28.",
      followUp: {
        prompt: "What is 3% of 152?",
        choices: ["4.65", "4.56", "45.6", "0.456"],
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
    id: "mental-math:tricks:split-the-eleven",
    group: "10-18",
    objective:
      "After this, a learner can multiply a two-digit number by eleven by splitting its digits and adding them into the middle, carrying when the middle sum overflows, shown by 35 × 11 and the carrying 68 × 11.",
    standard: "UNVERIFIED",
    why: "A market sign with the price split in two, and the queue is watching. Eleven is ten plus one more copy — find where the copies overlap.",
    buildsOn: ["mental-math:tricks:ticket-to-twelve"],
    useElsewhere: ["shopping: eleven of anything, priced in your head at the stall"],
    answer: {
      prompt: "What is 35 × 11? Split 35 apart and add its digits in the middle.",
      choices: ["385", "350", "3,155", "375"],
      correct: "385",
      value: 385,
      derivation: "Split 3 and 5; the middle is 3 + 5 = 8, so the answer reads 385.",
      followUp: {
        prompt: "What is 68 × 11? Split 68 apart and add its digits in the middle.",
        choices: ["748", "648", "680", "738"],
        correct: "748",
        value: 748,
        derivation:
          "Split 6 and 8; the middle sum 6 + 8 = 14 overflows, so carry 1 onto the 6: 748.",
      },
    },
    provenance: "UNVERIFIED",
    media: [],
    leadPolicy: "answer-not-in-lead",
  },
  {
    id: "mental-math:tricks:halve-it-ten-it",
    group: "10-18",
    objective:
      "After this, a learner can multiply by five by halving then multiplying by ten, and by twenty-five by quartering then multiplying by a hundred, shown by 48 × 5 and 36 × 25.",
    standard: "UNVERIFIED",
    why: "A baker counting trays with no calculator. Five is half of ten, and twenty-five is a quarter of a hundred — shrink first, then let the zeros work.",
    buildsOn: ["mental-math:tricks:ten-percent-treasure"],
    useElsewhere: ["cooking: scaling a recipe by five or twenty-five servings in your head"],
    answer: {
      prompt: "What is 48 × 5? Halve 48 first, then multiply by ten.",
      choices: ["240", "24", "480", "2,400"],
      correct: "240",
      value: 240,
      derivation: "Halve 48 to 24, then times ten: 24 × 10 = 240.",
      followUp: {
        prompt: "What is 36 × 25? Quarter 36 first, then multiply by a hundred.",
        choices: ["900", "1,800", "90", "3,600"],
        correct: "900",
        value: 900,
        derivation: "Quarter 36 by halving twice: 36 to 18 to 9, then times a hundred: 900.",
      },
    },
    provenance: "UNVERIFIED",
    media: [],
    leadPolicy: "answer-not-in-lead",
  },
  {
    id: "mental-math:tricks:ends-in-five",
    group: "10-18",
    objective:
      "After this, a learner can square a number ending in five by multiplying its front part by the next-door neighbour and landing the tail, shown by 65 × 65 and 85 × 85.",
    standard: "UNVERIFIED",
    why: "A square tile that always ends the same way. Its front part has a next-door neighbour — meet them, then land the tail.",
    buildsOn: ["mental-math:tricks:square-staircase"],
    useElsewhere: ["building: square areas ending in five, read off before measuring"],
    answer: {
      prompt: "What is 65 × 65? Multiply the front digit by its next-door neighbour, then land the tail.",
      choices: ["4,225", "3,625", "425", "4,825"],
      correct: "4,225",
      value: 4225,
      derivation: "The tens digit 6 meets its neighbour 7: 6 × 7 = 42, then the tail 25 gives 4,225.",
      followUp: {
        prompt: "What is 85 × 85? Multiply the front digit by its next-door neighbour, then land the tail.",
        choices: ["7,225", "6,425", "725", "8,025"],
        correct: "7,225",
        value: 7225,
        derivation: "The tens digit 8 meets its neighbour 9: 8 × 9 = 72, then the tail 25 gives 7,225.",
      },
    },
    provenance: "UNVERIFIED",
    media: [],
    leadPolicy: "answer-not-in-lead",
  },
  {
    id: "mental-math:tricks:any-base-either-side",
    group: "18+",
    objective:
      "After this, an adult can run the ticket method at any base and on either side of it — padding the right box to the base's zeros and settling a negative right box by borrowing one base — shown by 98 × 97 and 1006 × 1007.",
    standard: "UNVERIFIED",
    why: "The ticket machine, unlocked: any base, either side of it. Below the base the extras go negative — and the boxes still have to line up.",
    buildsOn: ["mental-math:tricks:ticket-to-twelve"],
    useElsewhere: ["economics: comparing two quotes near a round hundred, in your head"],
    answer: {
      prompt: "Using the ticket at base 100, what is 98 × 97?",
      choices: ["9,606", "9,516", "9,506", "9,416"],
      correct: "9,506",
      value: 9506,
      derivation:
        "Deficits −2 and −3: left box 98 − 3 = 95 (cross-subtract the other number's deficit), right box (−2) × (−3) = 6 padded to the base's two digits as 06 — so 9,506.",
      followUp: {
        prompt: "Using the ticket at base 1000, what is 1006 × 1007?",
        choices: ["1,013,420", "1,012,042", "1,130,042", "1,013,042"],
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
    id: "mental-math:tricks:prove-it-race-it",
    group: "18+",
    objective:
      "After this, an adult can prove both tricks — expanding (10 + a)(10 + b) to expose the two ticket boxes, and showing a crossed-out zero pair is the division by 100 inside p% of n — and estimate a percent by rounding first, shown by the expansion and the 19% of 812 race.",
    standard: "UNVERIFIED",
    why: "The workshop behind the tricks. You have used both of them; now earn them — then race them.",
    buildsOn: ["mental-math:tricks:any-base-either-side", "mental-math:tricks:walk-the-point"],
    useElsewhere: ["teaching: a trick you can prove is a tool you can trust in a contest"],
    answer: {
      prompt: "Expand (10 + a)(10 + b). Which piece of the expansion is the ticket's left box?",
      choices: ["10 + a + b", "10a + 10b", "100", "a \u00d7 b"],
      correct: "10 + a + b",
      derivation:
        "(10 + a)(10 + b) = 100 + 10a + 10b + ab = 10 × (10 + a + b) + ab — so the left box is one number plus the other number's extra, and ab is the right box.",
      followUp: {
        prompt:
          "The race: estimate 19% of 812 in a few seconds. The true value is 154.28, and an estimate scores when it lands within about a tenth of it. Which estimate scores?",
        choices: ["180", "160", "120", "200"],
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
  {
    id: "mental-math:tricks:make-nine",
    group: "7-10",
    objective:
      "After this, a child can multiply a one-digit number by nine as ten groups take away one group, shown by nine groups of seven.",
    standard: "UNVERIFIED",
    why: "Nine market baskets, each holding the same count of apples. Count them the fast way.",
    buildsOn: [],
    useElsewhere: ["shopping: nine packs of anything, counted in your head"],
    answer: {
      prompt: "What is 9 × 7?",
      choices: ["63", "56", "72"],
      correct: "63",
      value: 63,
      derivation: "Ten groups of seven make 70. Nine groups is one group less: 70 − 7 = 63.",
      followUp: {
        prompt: "What is 9 × 8?",
        choices: ["72", "64", "81"],
        correct: "72",
        value: 72,
        derivation: "Ten groups of eight make 80, take away one group of eight: 80 − 8 = 72.",
      },
    },
    provenance: "UNVERIFIED",
    media: [],
    leadPolicy: "answer-not-in-lead",
  },
  {
    id: "mental-math:tricks:double-double",
    group: "7-10",
    objective:
      "After this, a child can multiply by four by doubling twice, shown by four groups of thirteen.",
    standard: "UNVERIFIED",
    why: "A baker doubles a tray of rolls, then doubles the whole lot again for the fair.",
    buildsOn: [],
    useElsewhere: ["cooking: scaling a recipe by four without a calculator"],
    answer: {
      prompt: "What is 4 × 13?",
      choices: ["52", "42", "56"],
      correct: "52",
      value: 52,
      derivation: "Double 13 to get 26, then double 26 to get 52. Doubling twice is multiplying by four.",
      followUp: {
        prompt: "What is 4 × 17?",
        choices: ["68", "64", "78"],
        correct: "68",
        value: 68,
        derivation: "Double 17 to get 34, double 34 to get 68.",
      },
    },
    provenance: "UNVERIFIED",
    media: [],
    leadPolicy: "answer-not-in-lead",
  },
  {
    id: "mental-math:tricks:friend-of-a-hundred",
    group: "7-10",
    objective:
      "After this, a child can find the partner that completes a hundred by making the tens reach nine and the ones reach ten, shown by the partner of thirty-seven.",
    standard: "UNVERIFIED",
    why: "A jar game: every pair of cards that completes a full jar wins a sticker.",
    buildsOn: [],
    useElsewhere: ["money: change from a hundred, worked out at the till"],
    answer: {
      prompt: "Which number joins 37 to make exactly 100?",
      choices: ["63", "73", "67"],
      correct: "63",
      value: 63,
      derivation: "The tens must reach nine and the ones must reach ten: 3 needs 6, and 7 needs 3, so the partner is 63.",
      followUp: {
        prompt: "Which number joins 58 to make exactly 100?",
        choices: ["42", "52", "48"],
        correct: "42",
        value: 42,
        derivation: "5 needs 4 to reach nine tens, and 8 needs 2 to reach ten ones: 42.",
      },
    },
    provenance: "UNVERIFIED",
    media: [],
    leadPolicy: "answer-not-in-lead",
  },
  {
    id: "mental-math:tricks:almost-a-hundred",
    group: "10-18",
    objective:
      "After this, a learner can multiply by ninety-nine as a hundred groups take away one group, shown by ninety-nine groups of forty-six.",
    standard: "UNVERIFIED",
    why: "A hall sells seats in long rows and one row stays empty. Count the filled seats fast.",
    buildsOn: ["mental-math:tricks:make-nine"],
    useElsewhere: ["shopping: ninety-nine of anything priced in your head"],
    answer: {
      prompt: "What is 99 × 46?",
      choices: ["4546", "4454", "4554", "4646"],
      correct: "4554",
      value: 4554,
      derivation: "A hundred groups of 46 make 4600. Take away one group: 4600 − 46 = 4554.",
      followUp: {
        prompt: "What is 99 × 37?",
        choices: ["3737", "3563", "3637", "3663"],
        correct: "3663",
        value: 3663,
        derivation: "3700 − 37 = 3663.",
      },
    },
    provenance: "UNVERIFIED",
    media: [],
    leadPolicy: "answer-not-in-lead",
  },
  {
    id: "mental-math:tricks:near-the-base",
    group: "10-18",
    objective:
      "After this, a learner can multiply two numbers near a hundred by cross-adding the gaps and appending the gap product, shown by ninety-seven times ninety-six.",
    standard: "UNVERIFIED",
    why: "Two ribbons are each a little short of the full measuring pole. Lay them side by side.",
    buildsOn: ["mental-math:tricks:ticket-to-twelve"],
    useElsewhere: ["building: areas of boards just under a round size"],
    answer: {
      prompt: "What is 97 × 96?",
      choices: ["9312", "9321", "9212", "9412"],
      correct: "9312",
      value: 9312,
      derivation: "Gaps below a hundred are 3 and 4. Cross-subtract: 97 − 4 = 93. Gap product 3 × 4 = 12. Join them: 9312.",
      followUp: {
        prompt: "What is 98 × 97?",
        choices: ["9404", "9506", "9406", "9606"],
        correct: "9506",
        value: 9506,
        derivation: "Gaps 2 and 3: 98 − 3 = 95, and 2 × 3 = 06, so 9506.",
      },
    },
    provenance: "UNVERIFIED",
    media: [],
    leadPolicy: "answer-not-in-lead",
  },
  {
    id: "mental-math:tricks:digit-sum-detective",
    group: "10-18",
    objective:
      "After this, a learner can test divisibility by three and by nine from the digit sum, shown by sorting a four-digit number.",
    standard: "UNVERIFIED",
    why: "A sorting game at the fair: numbers that share evenly among three friends win a prize.",
    buildsOn: [],
    useElsewhere: ["games: checking whether a score shares evenly"],
    answer: {
      prompt:
        "Can 4,731 be shared evenly among 3 friends with nothing left over? Use the digit sum.",
      choices: [
        "No — the digit sum is 15, not a multiple of 3",
        "Yes — the digit sum is 15, a multiple of 3",
        "Yes — the digit sum is 18, a multiple of 3",
        "No — the digit sum is 14, not a multiple of 3",
      ],
      correct: "Yes — the digit sum is 15, a multiple of 3",
      value: 15,
      derivation: "Add the digits: 4 + 7 + 3 + 1 = 15, and 15 is a multiple of 3, so the whole number is too.",
      followUp: {
        prompt: "Can 4,731 be shared evenly among 9 friends? Use the digit sum.",
        choices: [
          "Yes — the digit sum is 18, a multiple of 9",
          "No — the digit sum is 14, not a multiple of 9",
          "Yes — the digit sum is 15, a multiple of 9",
          "No — the digit sum is 15, not a multiple of 9",
        ],
        correct: "No — the digit sum is 15, not a multiple of 9",
        value: 15,
        derivation: "The digit sum is 15, which is not a multiple of 9, so nine friends cannot share it evenly.",
      },
    },
    provenance: "UNVERIFIED",
    media: [],
    leadPolicy: "answer-not-in-lead",
  },
  {
    id: "mental-math:tricks:crosswise",
    group: "18+",
    objective:
      "After this, an adult can multiply any two two-digit numbers vertically and crosswise in one pass, shown by twenty-three times forty-five.",
    standard: "UNVERIFIED",
    why: "A market ledger with no calculator, and a queue forming behind you.",
    buildsOn: ["mental-math:tricks:split-the-eleven"],
    useElsewhere: ["work: quick products in a ledger or estimate"],
    answer: {
      prompt: "What is 23 × 45?",
      choices: ["1135", "1045", "1035", "935"],
      correct: "1035",
      value: 1035,
      derivation: "Verticals and crosswise: 2 × 4 = 8, cross terms 2 × 5 + 3 × 4 = 22, last vertical 3 × 5 = 15. Carry through: 1035.",
      followUp: {
        prompt: "What is 34 × 56?",
        choices: ["1804", "1914", "2004", "1904"],
        correct: "1904",
        value: 1904,
        derivation: "3 × 5 = 15, cross terms 3 × 6 + 4 × 5 = 38, last 4 × 6 = 24; carrying gives 1904.",
      },
    },
    provenance: "UNVERIFIED",
    media: [],
    leadPolicy: "answer-not-in-lead",
  },
  {
    id: "mental-math:tricks:square-near-a-hundred",
    group: "18+",
    objective:
      "After this, an adult can square a number near a hundred from its gap, shown by ninety-eight squared.",
    standard: "UNVERIFIED",
    why: "A square garden plot measured against the full hundred-metre rope, a little short on each side.",
    buildsOn: ["mental-math:tricks:near-the-base"],
    useElsewhere: ["building: square areas just under a round size"],
    answer: {
      prompt: "What is 98 × 98?",
      choices: ["9604", "9504", "9404", "9804"],
      correct: "9604",
      value: 9604,
      derivation: "The gap below a hundred is 2. Subtract the gap again: 98 − 2 = 96. Append the gap squared as two digits: 04. That gives 9604.",
      followUp: {
        prompt: "What is 103 × 103?",
        choices: ["10509", "10609", "10309", "10909"],
        correct: "10609",
        value: 10609,
        derivation: "Gap above a hundred is 3: 103 + 3 = 106, append 09, giving 10609.",
      },
    },
    provenance: "UNVERIFIED",
    media: [],
    leadPolicy: "answer-not-in-lead",
  },
  {
    id: "mental-math:tricks:percent-swap",
    group: "18+",
    objective:
      "After this, an adult can swap a percent and its number when the swapped form is easier, shown by eight percent of fifty.",
    standard: "UNVERIFIED",
    why: "A tip, a tax, a discount — the percent looks hard until it trades places with the amount.",
    buildsOn: ["mental-math:tricks:walk-the-point"],
    useElsewhere: ["money: tips and discounts figured at the table"],
    answer: {
      prompt: "What is 8% of 50?",
      choices: ["40", "0.4", "4", "8"],
      correct: "4",
      value: 4,
      derivation: "Swap them: 8% of 50 equals 50% of 8, and half of 8 is 4.",
      followUp: {
        prompt: "What is 16% of 25?",
        choices: ["16", "2", "8", "4"],
        correct: "4",
        value: 4,
        derivation: "Swap: 25% of 16 is a quarter of 16, which is 4.",
      },
    },
    provenance: "UNVERIFIED",
    media: [],
    leadPolicy: "answer-not-in-lead",
  },
];

/** The trick case ids, in pack order. */
export const MENTAL_MATH_IDS: readonly string[] = MENTAL_MATH_RECORDS.map((record) => record.id);

/** Projection of a record to its UnitItem (contract I2) shape. */
export function toUnitItem(record: SubjectItem): UnitItem {
  return {
    id: record.id,
    group: record.group,
    objective: record.objective,
    standard:
      record.standard === "UNVERIFIED"
        ? "UNVERIFIED"
        : { code: record.standard.code, source: record.standard.source },
    why: record.why,
    buildsOn: [...record.buildsOn],
    useElsewhere: [...record.useElsewhere],
  };
}

/** Projection of a record's answer to the shared answer shape. */
export function toAnswerEntry(record: SubjectItem): SubjectAnswer {
  return projectAnswer(record.answer);
}

function projectAnswer(answer: SubjectAnswer): SubjectAnswer {
  const out: SubjectAnswer = {
    prompt: answer.prompt,
    choices: [...answer.choices],
    correct: answer.correct,
    derivation: answer.derivation,
  };
  if (answer.value !== undefined) out.value = answer.value;
  if (answer.kind !== undefined) out.kind = answer.kind;
  if (answer.followUp !== undefined) out.followUp = projectAnswer(answer.followUp);
  return out;
}

/** The playable units for the subject module (contract I1 `units`). */
export function mentalMathUnits(): UnitItem[] {
  return MENTAL_MATH_RECORDS.map(toUnitItem);
}

/** Items for one age band, in pack order. */
export function itemsForGroup(group: AgeGroup): UnitItem[] {
  return mentalMathUnits().filter((item) => item.group === group);
}
