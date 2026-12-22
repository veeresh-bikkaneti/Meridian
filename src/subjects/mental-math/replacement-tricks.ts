/**
 * Replacement speed tricks for the 10-18 band — full puzzle data.
 *
 * The owner's sort ruling (2026-12-10) moved the percent-concept
 * puzzles to Math, thinning Mental Math's 10-18 band to one puzzle.
 * These three owner-approved tricks refill it (bands 3 / 4 / 2):
 * split-and-add for x11, halve-and-ten / quarter-and-hundred for
 * x5 and x25, and the square that ends in 5. All three are
 * public-domain arithmetic methods; no competition text is copied
 * and names are nominative only.
 *
 * Why this file exists beside items.ts: a record there carries an
 * anchor round plus one follow-up (the AnswerEntry shape), so the
 * third round, the gesture spec, the misconception map and the
 * dialogue triggers live here as data, exactly as the schema-gap
 * note in items.ts planned. The drag stages are a later lane
 * (mockup first, per gesture); until they land the puzzles play in
 * choice form through the shared shell from their records, and
 * this data is pinned by replacement-tricks.test.ts and recomputed
 * by scripts/check-mental-math-tricks.mjs. Nothing here is imported
 * by a screen yet, so it costs 0 B of bundle; the stage lane wires
 * it into the lazy subject chunk.
 *
 * Dialogue rule (same as stage/dialogue-data.ts): lines are
 * number-free — no digits, no number words — so one clip set serves
 * every round without contradicting the board. The Student is a
 * coping model who voices the slip and self-corrects; the Teacher
 * asks one guiding question and never mocks or hands over the
 * answer. Clips live static in public/audio/mental-math/ with
 * manifest entries (24 kHz mono, 64 kbps, -18 LUFS); playback will
 * claim the shared voice channel, as the ticket dialogue does.
 * Voice identity (house voice vs Teacher/Student pair) is still an
 * open owner ruling; clips use the current pair for consistency.
 *
 * Standards posture: these are techniques, not standards, so each
 * carries "UNVERIFIED" like the Ticket Method records, with the
 * nearest school content named for the educator. Nothing here
 * ships verified: the module stays released: false until educator
 * review and the owner's flip word.
 */

export type TrickKind = "times-eleven" | "halve-or-quarter" | "square-ends-in-five";

export type TrickChoice = {
  /** Displayed choice, exactly as the record shows it. */
  value: string;
  /** Misconception slug this wrong choice maps to; absent = correct. */
  misconception?: string;
};

export type TrickRound = {
  /** The question in plain words, stated before any gesture line. */
  question: string;
  /** Gesture instruction for the future drag stage. */
  gesture: string;
  /** Operands the checker recomputes the answer from. */
  operands: { a: number; b: number };
  choices: TrickChoice[];
  correct: string;
  derivation: string;
};

export type TrickMisconception = {
  slug: string;
  name: string;
  trigger: string;
  lines: [string, string][];
  stubLines: [string, string][];
  clip: string;
  stubClip: string;
};

export type ReplacementTrick = {
  id: string;
  title: string;
  kind: TrickKind;
  /** One memorable hook a learner can retell. */
  whyLine: string;
  gestureSpec: {
    drag: string;
    wrongDrop: string;
    feedback: string;
    access: string;
  };
  rounds: [TrickRound, TrickRound, TrickRound];
  misconceptions: TrickMisconception[];
  standards: {
    code: "UNVERIFIED";
    nearest: string;
    confidence: "Low" | "None";
    note: string;
  };
  educatorQueue: string;
};

export const REPLACEMENT_TRICKS: ReplacementTrick[] = [
  {
    id: "mental-math:tricks:split-the-eleven",
    title: "Split the Eleven",
    kind: "times-eleven",
    whyLine:
      "Eleven is ten plus one more copy — the middle digit is where the two copies overlap and add.",
    gestureSpec: {
      drag: "Drag the sum tile into the gap between the split digits; when the sum overflows, drag its carry onto the left digit.",
      wrongDrop: "A wrong tile bounces back to the tray; the split digits stay put.",
      feedback: "Warm amber glow on the gap, never harsh red; the hint names the overlap.",
      access: "Tap-to-pick then tap the gap, and full keyboard focus order, mirror the drag.",
    },
    rounds: [
      {
        question: "What is 35 × 11?",
        gesture: "Split 35 apart and drag the sum of its digits into the middle.",
        operands: { a: 35, b: 11 },
        choices: [
          { value: "385" },
          { value: "350", misconception: "ten-only" },
          { value: "3,155", misconception: "middle-multiplied" },
          { value: "375", misconception: "middle-off-by-one" },
        ],
        correct: "385",
        derivation: "Split 3 and 5; the middle is 3 + 5 = 8, so the answer reads 385.",
      },
      {
        question: "What is 68 × 11?",
        gesture: "Split 68 apart and drag the sum into the middle — watch for a carry.",
        operands: { a: 68, b: 11 },
        choices: [
          { value: "748" },
          { value: "648", misconception: "carry-dropped" },
          { value: "680", misconception: "ten-only" },
          { value: "738", misconception: "middle-off-by-one" },
        ],
        correct: "748",
        derivation:
          "Split 6 and 8; the middle sum 6 + 8 = 14 overflows, so carry 1 onto the 6: 748.",
      },
      {
        question: "What is 247 × 11?",
        gesture: "Split 247 and drag each neighbour sum into its gap, right to left.",
        operands: { a: 247, b: 11 },
        choices: [
          { value: "2,717" },
          { value: "2,470", misconception: "ten-only" },
          { value: "2,617", misconception: "carry-dropped" },
        ],
        correct: "2,717",
        derivation:
          "Neighbour sums are 2 + 4 = 6 and 4 + 7 = 11; the 11 carries 1 into the 6, giving 2,717.",
      },
    ],
    misconceptions: [
      {
        slug: "ten-only",
        name: "Only the ten counted",
        trigger: "Answer is the number times ten; the extra copy was never added.",
        lines: [
          ["Student", "Oops — I counted the round part and forgot the extra copy!"],
          ["Teacher", "The multiplier is the round part plus what — and where does that copy land?"],
          ["Student", "Plus a whole extra copy! It overlaps in the middle."],
          ["Student", "Your turn — add the extra copy in!"],
        ],
        stubLines: [["Student", "Wait — the extra copy still needs adding!"]],
        clip: "split-eleven-ten-only.mp3",
        stubClip: "split-eleven-ten-only-stub.mp3",
      },
      {
        slug: "middle-multiplied",
        name: "Middle digits multiplied",
        trigger: "The middle was built by multiplying the split digits instead of adding them.",
        lines: [
          ["Student", "I multiplied the split digits for the middle. That felt wrong!"],
          ["Teacher", "When the copies overlap, do the digits add — or multiply?"],
          ["Student", "Add! The overlap is a sum sitting in the middle."],
          ["Student", "Your turn — add the digits into the middle!"],
        ],
        stubLines: [["Student", "Careful — the middle is a sum, not a product!"]],
        clip: "split-eleven-middle-multiplied.mp3",
        stubClip: "split-eleven-middle-multiplied-stub.mp3",
      },
      {
        slug: "carry-dropped",
        name: "Overflow carry dropped",
        trigger: "The middle sum overflowed and its carry never reached the left digit.",
        lines: [
          ["Student", "The middle overflowed and I just dropped the carry!"],
          ["Teacher", "When the middle spills over, where does the spill go?"],
          ["Student", "Onto the left digit! The carry rides up and joins it."],
          ["Student", "Your turn — carry the spill to the left!"],
        ],
        stubLines: [["Student", "Wait — the overflow carries onto the left digit!"]],
        clip: "split-eleven-carry-dropped.mp3",
        stubClip: "split-eleven-carry-dropped-stub.mp3",
      },
      {
        slug: "middle-off-by-one",
        name: "Middle sum off by one",
        trigger: "The middle sum landed one short of the split digits added.",
        lines: [
          ["Student", "My middle sum came up just short!"],
          ["Teacher", "Add the split digits again slowly — what should sit in the middle?"],
          ["Student", "The whole sum! I short-changed the middle."],
          ["Student", "Your turn — add the digits in full!"],
        ],
        stubLines: [["Student", "Careful — the middle needs the full sum!"]],
        // Clip owed before flip (educator queue); reuses the carry
        // clip while dark so no silent dialogue ships.
        clip: "split-eleven-carry-dropped.mp3",
        stubClip: "split-eleven-carry-dropped-stub.mp3",
      },
    ],
    standards: {
      code: "UNVERIFIED",
      nearest: "5.NBT.B.5 (multi-digit whole-number multiplication)",
      confidence: "Low",
      note: "A place-value technique, not a named standard; nearest school content is two-digit multiplication.",
    },
    educatorQueue:
      "Split the Eleven: band fit, carry round difficulty, and dialogue tone before any verified flip.",
  },
  {
    id: "mental-math:tricks:halve-it-ten-it",
    title: "Halve It, Ten It",
    kind: "halve-or-quarter",
    whyLine:
      "Five is half of ten and twenty-five is a quarter of a hundred — shrink first, then let the zeros do the heavy lifting.",
    gestureSpec: {
      drag: "Drag the number through the halve gate (twice for a quarter), then drag the zero tiles on behind it.",
      wrongDrop: "A zero tile dropped early bounces back; the gates must be passed first.",
      feedback: "Warm amber glow on the gate, never harsh red; the hint names shrink-then-zeros.",
      access: "Tap-to-pick then tap the gate or tail, and full keyboard focus order, mirror the drag.",
    },
    rounds: [
      {
        question: "What is 48 × 5?",
        gesture: "Drag 48 through the halve gate, then drag a zero tile on behind it.",
        operands: { a: 48, b: 5 },
        choices: [
          { value: "240" },
          { value: "24", misconception: "zeros-forgotten" },
          { value: "480", misconception: "shrink-skipped" },
          { value: "2,400", misconception: "halved-once" },
        ],
        correct: "240",
        derivation: "Halve 48 to 24, then times ten: 24 × 10 = 240.",
      },
      {
        question: "What is 36 × 25?",
        gesture: "Drag 36 through the halve gate twice, then drag two zero tiles on.",
        operands: { a: 36, b: 25 },
        choices: [
          { value: "900" },
          { value: "1,800", misconception: "halved-once" },
          { value: "90", misconception: "zeros-forgotten" },
          { value: "3,600", misconception: "shrink-skipped" },
        ],
        correct: "900",
        derivation: "Quarter 36 by halving twice: 36 to 18 to 9, then times a hundred: 900.",
      },
      {
        question: "What is 74 × 25?",
        gesture: "Drag 74 through the halve gate twice — a half may appear — then add the zeros.",
        operands: { a: 74, b: 25 },
        choices: [
          { value: "1,850" },
          { value: "3,700", misconception: "halved-once" },
          { value: "7,400", misconception: "shrink-skipped" },
        ],
        correct: "1,850",
        derivation:
          "Halve 74 to 37, halve again to 18.5, then times a hundred: 18.5 × 100 = 1,850.",
      },
    ],
    misconceptions: [
      {
        slug: "zeros-forgotten",
        name: "Zeros never added",
        trigger: "The number was shrunk but the zero tiles never landed behind it.",
        lines: [
          ["Student", "I shrank the number and then just stopped there!"],
          ["Teacher", "After the shrinking, what still has to land behind it?"],
          ["Student", "The zeros! Shrink, then the zeros finish the job."],
          ["Student", "Your turn — land the zeros behind it!"],
        ],
        stubLines: [["Student", "Wait — the zeros still need to land!"]],
        clip: "halve-ten-zeros-forgotten.mp3",
        stubClip: "halve-ten-zeros-forgotten-stub.mp3",
      },
      {
        slug: "shrink-skipped",
        name: "Zeros without shrinking",
        trigger: "Zeros were added to the unshrunk number, as if the multiplier were the round number itself.",
        lines: [
          ["Student", "I added the zeros but never shrank the number!"],
          ["Teacher", "Is the multiplier the round number — or a share of it?"],
          ["Student", "A share of it! Shrink, then add the zeros."],
          ["Student", "Your turn — shrink it before the zeros!"],
        ],
        stubLines: [["Student", "Careful — shrink, then zeros!"]],
        clip: "halve-ten-shrink-skipped.mp3",
        stubClip: "halve-ten-shrink-skipped-stub.mp3",
      },
      {
        slug: "halved-once",
        name: "Quarter halved only once",
        trigger: "A quarter was taken by halving a single time, leaving the answer twice too big.",
        lines: [
          ["Student", "I halved for a quarter and stopped halfway there!"],
          ["Teacher", "A quarter is half of a half — how many trips through the gate?"],
          ["Student", "Through the gate, then through again! That makes a quarter."],
          ["Student", "Your turn — halve it, then halve it again!"],
        ],
        stubLines: [["Student", "Wait — a quarter means halving, then halving again!"]],
        clip: "halve-ten-halved-once.mp3",
        stubClip: "halve-ten-halved-once-stub.mp3",
      },
    ],
    standards: {
      code: "UNVERIFIED",
      nearest: "5.NBT.B.5 (multi-digit whole-number multiplication)",
      confidence: "Low",
      note: "An equivalence technique (x5 = x10 / 2, x25 = x100 / 4), not a named standard.",
    },
    educatorQueue:
      "Halve It, Ten It: the half-appears stretch round and band fit before any verified flip.",
  },
  {
    id: "mental-math:tricks:ends-in-five",
    title: "Ends in Five",
    kind: "square-ends-in-five",
    whyLine:
      "A square ending in five always lands on twenty-five — the front is the tens digit times its next-door neighbour.",
    gestureSpec: {
      drag: "Drag the next-door neighbour tile beside the tens digit, multiply, then drag the tail tile on behind the product.",
      wrongDrop: "A wrong neighbour or tail tile bounces back to the tray.",
      feedback: "Warm amber glow on the tail slot, never harsh red; the hint names the neighbour.",
      access: "Tap-to-pick then tap the slot, and full keyboard focus order, mirror the drag.",
    },
    rounds: [
      {
        question: "What is 65 × 65?",
        gesture: "Drag the next-door neighbour of the tens digit in, multiply, then drag the tail tile on.",
        operands: { a: 65, b: 65 },
        choices: [
          { value: "4,225" },
          { value: "3,625", misconception: "same-digit" },
          { value: "425", misconception: "tail-short" },
          { value: "4,825", misconception: "neighbour-skipped" },
        ],
        correct: "4,225",
        derivation: "The tens digit 6 meets its neighbour 7: 6 × 7 = 42, then the tail 25 gives 4,225.",
      },
      {
        question: "What is 85 × 85?",
        gesture: "Drag the next-door neighbour in, multiply, then drag the tail tile on.",
        operands: { a: 85, b: 85 },
        choices: [
          { value: "7,225" },
          { value: "6,425", misconception: "same-digit" },
          { value: "725", misconception: "tail-short" },
          { value: "8,025", misconception: "neighbour-skipped" },
        ],
        correct: "7,225",
        derivation: "The tens digit 8 meets its neighbour 9: 8 × 9 = 72, then the tail 25 gives 7,225.",
      },
      {
        question: "What is 115 × 115?",
        gesture: "The front part has two digits now — drag its next-door neighbour in, then the tail tile.",
        operands: { a: 115, b: 115 },
        choices: [
          { value: "13,225" },
          { value: "12,125", misconception: "same-digit" },
          { value: "1,325", misconception: "tail-short" },
        ],
        correct: "13,225",
        derivation:
          "The front part 11 meets its neighbour 12: 11 × 12 = 132, then the tail 25 gives 13,225.",
      },
    ],
    misconceptions: [
      {
        slug: "same-digit",
        name: "Tens digit squared instead",
        trigger: "The front was built by squaring the tens digit rather than meeting its neighbour.",
        lines: [
          ["Student", "I squared the front digit instead of visiting its neighbour!"],
          ["Teacher", "Does the front digit meet itself — or the neighbour next door?"],
          ["Student", "The neighbour! Front times next-door, every time."],
          ["Student", "Your turn — bring in the next-door neighbour!"],
        ],
        stubLines: [["Student", "Careful — front times its next-door neighbour!"]],
        clip: "ends-in-five-same-digit.mp3",
        stubClip: "ends-in-five-same-digit-stub.mp3",
      },
      {
        slug: "tail-short",
        name: "Tail cut short",
        trigger: "Only part of the tail landed, so the answer lost a digit.",
        lines: [
          ["Student", "My tail came up short and the answer shrank!"],
          ["Teacher", "How wide is the tail this square always lands on?"],
          ["Student", "The full tail, both digits of it, every time!"],
          ["Student", "Your turn — land the whole tail!"],
        ],
        stubLines: [["Student", "Wait — the whole tail lands, both digits!"]],
        clip: "ends-in-five-tail-short.mp3",
        stubClip: "ends-in-five-tail-short-stub.mp3",
      },
      {
        slug: "neighbour-skipped",
        name: "Neighbour skipped",
        trigger: "The front met the digit after its neighbour instead of the neighbour itself.",
        lines: [
          ["Student", "I skipped right past the neighbour!"],
          ["Teacher", "Does the front meet the very next door — or the house beyond it?"],
          ["Student", "The very next door! Front times its neighbour."],
          ["Student", "Your turn — meet the neighbour, not beyond!"],
        ],
        stubLines: [["Student", "Careful — meet the neighbour next door!"]],
        clip: "ends-in-five-same-digit.mp3",
        stubClip: "ends-in-five-same-digit-stub.mp3",
      },
    ],
    standards: {
      code: "UNVERIFIED",
      nearest: "8.EE.A.2 (square numbers and square roots)",
      confidence: "None",
      note: "A pattern technique for squares ending in 5; no named standard covers the method.",
    },
    educatorQueue:
      "Ends in Five: distinction from Square Staircase (odd gaps) and stretch-round fit before any verified flip.",
  },
];
