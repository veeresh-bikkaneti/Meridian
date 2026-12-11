/**
 * The Ticket to Twelve puzzle as DATA (owner-approved mockup,
 * 2026-12-10). The three problems are rows, not screens: the same
 * components render each row with different props. Every derived
 * number (extras, boxes, carry, answer) is computed from the two
 * factors in this one place — no hand-typed answers to drift apart.
 */
export type TicketProblem = { a: number; b: number };

export const TICKET_PROBLEMS: TicketProblem[] = [
  { a: 11, b: 11 },
  { a: 12, b: 13 },
  { a: 13, b: 14 },
];

/** Why-line, verbatim from the puzzle record (cases.md). */
export const TICKET_WHY =
  "Each extra gets counted ten times — that's why one extra rides up into the tens box.";

/** Everything the ticket boxes need, derived from the two factors. */
export function ticketMath({ a, b }: TicketProblem) {
  const extraA = a - 10;
  const extraB = b - 10;
  const rightProduct = extraA * extraB;
  const carry = Math.floor(rightProduct / 10);
  const right = rightProduct % 10;
  const left = a + extraB + carry;
  return { extraA, extraB, rightProduct, carry, right, left, answer: left * 10 + right };
}

/**
 * Wrong choices are named misconceptions, not random neighbours:
 * adding the extras (2+3=5) and adding your OWN extra (12+2=14)
 * are the two slips the dialogue clips answer. When a slip equals
 * the right value (11x11, where both extras are +1) it is swapped
 * for a plain near-miss so choices never duplicate.
 */
export function rightChoices(p: TicketProblem): number[] {
  const m = ticketMath(p);
  const added = m.extraA + m.extraB;
  const slip = added === m.rightProduct ? m.rightProduct + 2 : added;
  return [slip, m.rightProduct, m.rightProduct + 10];
}

export function leftChoices(p: TicketProblem): number[] {
  const m = ticketMath(p);
  const ownExtra = p.a + m.extraA + m.carry;
  const slip = ownExtra === m.left ? m.left - 1 : ownExtra;
  return [slip, m.left, m.left + 10];
}

/**
 * Per-ticket wrong counting for the lose reveal. The stage owns
 * the rounds, so it owns this count: `seen` holds the distinct
 * wrong landings on the CURRENT ticket only and the stage clears
 * it when the next ticket is dealt — a wrong on an earlier ticket
 * never brings a later ticket's reveal closer, and the reveal
 * always names the ticket on screen. First distinct wrong = the
 * dialogue beat; a repeat of the same wrong is feedback only
 * (the dialogue ladder's stub); the second DISTINCT wrong on the
 * same ticket reveals that ticket's answer (production lose
 * path, owner ruling 2026-12-08).
 */
export type TicketWrongOutcome = "first" | "repeat" | "reveal";

export function ticketWrongOutcome(
  seen: Set<string>,
  key: string,
): TicketWrongOutcome {
  if (seen.has(key)) return "repeat";
  seen.add(key);
  return seen.size >= 2 ? "reveal" : "first";
}
