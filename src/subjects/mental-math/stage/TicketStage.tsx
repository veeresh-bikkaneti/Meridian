/**
 * Ticket to Twelve (Ages 7-10): the Ticket Method puzzle, built
 * from the owner-approved mockup (2026-12-10). The shell owns the
 * page, header, progress and lose-reveal counting; this stage is a
 * component slotted into it and only reports correct/wrong through
 * the callbacks. It composes the one-job parts in parts.tsx over
 * the problem rows in ticket-data.ts — the three tickets are the
 * same components with different props, never copies.
 *
 * Clarity rule: THE QUESTION stands first, in plain words, before
 * any gesture instruction, so a first-time player can say what they
 * are trying to find before touching anything.
 *
 * Gesture (from the approved prototype): drag both extra chips into
 * the RIGHT box and multiply them; if the product overflows the
 * one-digit box, drag the carry up into the LEFT box; drag the
 * other number's extra up onto the first number (cross-add) for the
 * left box. Wrong drops bounce back with a warm amber hint, never
 * harsh red. Wrong counting is PER TICKET (ticketWrongOutcome):
 * the first distinct wrong answer on a ticket fires the
 * Teacher/Student beat, and the second distinct wrong on the
 * SAME ticket is the shell's lose-reveal, naming that ticket's
 * answer — a wrong on an earlier ticket never makes a later
 * ticket's reveal stale.
 *
 * Imported only by case-config.tsx, which the registry reaches
 * through the subject module's dynamic load() — so it rides the
 * lazy subjects chunk, not the entry.
 */
import { useRef, useState } from "react";
import "./stage.css";
import {
  TICKET_PROBLEMS,
  TICKET_WHY,
  leftChoices,
  rightChoices,
  ticketMath,
  ticketWrongOutcome,
} from "./ticket-data";
import {
  ChoiceRow,
  DragChip,
  DropBox,
  NumberCard,
  QuestionBand,
  StudentSvg,
  TeacherSvg,
  WinBand,
} from "./parts";
import { DialogueBubble, useDialogue } from "./DialogueBubble";

type Phase = "extras" | "right-choice" | "carry" | "cross" | "left-choice" | "punched" | "won";
type ChipId = "extraA" | "extraB" | "carry" | "cross";
type TargetId = "left" | "right" | "numA";

const EXPECTED: Record<ChipId, TargetId> = {
  extraA: "right",
  extraB: "right",
  carry: "left",
  cross: "numA",
};

export function TicketStage({
  onCorrect,
  onWrong,
}: {
  onCorrect: () => void;
  onWrong: (value: string, revealAnswer?: string) => void;
}) {
  const [round, setRound] = useState(0);
  const [phase, setPhase] = useState<Phase>("extras");
  const [placed, setPlaced] = useState<ChipId[]>([]);
  const [picked, setPicked] = useState<ChipId | null>(null);
  const [drag, setDrag] = useState<{ chip: ChipId; x: number; y: number } | null>(null);
  const [bounces, setBounces] = useState<Partial<Record<ChipId, number>>>({});
  const [hint, setHint] = useState("");
  const [hintGood, setHintGood] = useState(false);
  const [wrongPicks, setWrongPicks] = useState<number[]>([]);
  const [shakePick, setShakePick] = useState<number | null>(null);
  const targetsRef = useRef<Partial<Record<TargetId, HTMLDivElement | null>>>({});
  // Distinct wrong landings on the current ticket only; cleared
  // when the next ticket is dealt (per-ticket counting).
  const wrongKeysRef = useRef<Set<string>>(new Set());
  const dialogue = useDialogue();

  const problem = TICKET_PROBLEMS[round];
  const m = ticketMath(problem);
  const { a, b } = problem;

  const say =
    phase === "extras"
      ? `Each number is a little past 10 — that little bit is its extra. Drag BOTH extra chips (+${m.extraA} and +${m.extraB}) into the RIGHT box.`
      : phase === "right-choice"
        ? `Extras are in the right box! Multiply them: what is ${m.extraA} × ${m.extraB}?`
        : phase === "carry"
          ? `Overflow! ${m.rightProduct} is two digits and the right box holds only ONE. Drag the carry chip up into the LEFT box.`
          : phase === "cross"
            ? `Now the cross-add: drag ${b}'s extra (+${m.extraB}) up onto number ${a}.`
            : phase === "left-choice"
              ? `Cross-add! What is ${a} + ${m.extraB}${m.carry ? ` + ${m.carry} (carry)` : ""}? That fills the LEFT box.`
              : phase === "punched"
                ? `Ticket punched! Read the boxes together: ${m.left} and ${m.right} make ${m.answer}. So ${a} × ${b} = ${m.answer}. 🎫`
                : "All three tickets punched — the train can leave!";

  const amberHint = (text: string) => {
    setHintGood(false);
    setHint(text);
  };

  const place = (chip: ChipId) => {
    const next = [...placed, chip];
    setPlaced(next);
    setPicked(null);
    setHint("");
    if (chip === "carry") setPhase("cross");
    else if (chip === "cross") setPhase("left-choice");
    else if (next.includes("extraA") && next.includes("extraB")) setPhase("right-choice");
  };

  const attemptDrop = (chip: ChipId, target: TargetId | null) => {
    if (target === EXPECTED[chip]) {
      place(chip);
      return;
    }
    // Wrong drop: bounce back home, warm amber, never red.
    setBounces((prev) => ({ ...prev, [chip]: (prev[chip] ?? 0) + 1 }));
    setPicked(null);
    if (chip === "carry") amberHint("The carry rides UP into the LEFT box — try there!");
    else if (chip === "cross")
      amberHint(`That extra rides up onto number ${a} — the cross-add!`);
    else amberHint("Extra chips multiply in the RIGHT box — drop them there!");
  };

  const chipPointerDown = (chip: ChipId) => (e: React.PointerEvent<HTMLButtonElement>) => {
    e.preventDefault();
    const sx = e.clientX;
    const sy = e.clientY;
    const move = (ev: PointerEvent) =>
      setDrag({ chip, x: ev.clientX - sx, y: ev.clientY - sy });
    const up = (ev: PointerEvent) => {
      window.removeEventListener("pointermove", move);
      window.removeEventListener("pointerup", up);
      setDrag(null);
      if (Math.hypot(ev.clientX - sx, ev.clientY - sy) < 8) {
        // A tap picks the chip up; then a tap on a box drops it.
        setPicked((p) => (p === chip ? null : chip));
        return;
      }
      const hit = (Object.keys(targetsRef.current) as TargetId[]).find((id) => {
        const el = targetsRef.current[id];
        if (!el) return false;
        const r = el.getBoundingClientRect();
        return ev.clientX >= r.left && ev.clientX <= r.right && ev.clientY >= r.top && ev.clientY <= r.bottom;
      });
      attemptDrop(chip, hit ?? null);
    };
    window.addEventListener("pointermove", move);
    window.addEventListener("pointerup", up);
  };

  const tapDrop = (target: TargetId) => () => {
    if (picked) attemptDrop(picked, target);
  };

  const pickChoice = (value: number) => {
    const isRight = phase === "right-choice";
    const correct = isRight ? m.rightProduct : m.left;
    if (value === correct) {
      setWrongPicks([]);
      setHintGood(true);
      if (isRight) {
        setHint(
          m.carry
            ? `${m.extraA} × ${m.extraB} = ${m.rightProduct} — too wide for one digit!`
            : `${m.extraA} × ${m.extraB} = ${m.rightProduct}. Right box filled!`,
        );
        setPhase(m.carry ? "carry" : "cross");
      } else {
        setHint("");
        setPhase("punched");
      }
      return;
    }
    setWrongPicks((w) => [...w, value]);
    setShakePick(value);
    const key = `ticket-${a}x${b}-${phase}-${value}`;
    if (ticketWrongOutcome(wrongKeysRef.current, key) === "reveal") {
      // Second distinct wrong on THIS ticket: the shell reveal
      // replaces the stage and names this ticket's answer. No
      // dialogue beat — the reveal's supportive line owns the
      // voice, and the bubble would unmount with the stage.
      dialogue.stop();
      onWrong(key, `${a} × ${b} = ${m.answer}`);
      return;
    }
    const addedExtras = isRight && value === m.extraA + m.extraB;
    const ownExtra = !isRight && value === a + m.extraA + m.carry && m.extraA !== m.extraB;
    if (addedExtras) {
      amberHint(`Extras multiply in the right box: ${m.extraA} × ${m.extraB} = ?`);
      dialogue.fire("extras-not-multiplied");
    } else if (ownExtra) {
      amberHint(`Cross-add the OTHER number's extra: ${a} + ${m.extraB}${m.carry ? ` + ${m.carry}` : ""} = ?`);
      dialogue.fire("cross-add-own-extra");
    } else {
      amberHint(
        isRight
          ? `Multiply the extras slowly: ${m.extraA} × ${m.extraB} = ?`
          : `One number plus the OTHER number's extra${m.carry ? ", plus the carry" : ""}!`,
      );
    }
    onWrong(key);
  };

  const nextTicket = () => {
    dialogue.stop();
    if (round + 1 < TICKET_PROBLEMS.length) {
      wrongKeysRef.current.clear();
      setRound(round + 1);
      setPhase("extras");
      setPlaced([]);
      setPicked(null);
      setHint("");
      setWrongPicks([]);
    } else {
      setPhase("won");
      onCorrect();
    }
  };

  const trayChips: { id: ChipId; label: string; tone: "extra" | "carry" | "cross" }[] = [];
  if (phase === "extras") {
    if (!placed.includes("extraA")) trayChips.push({ id: "extraA", label: `+${m.extraA}`, tone: "extra" });
    if (!placed.includes("extraB")) trayChips.push({ id: "extraB", label: `+${m.extraB}`, tone: "extra" });
  }
  if (phase === "carry" && !placed.includes("carry"))
    trayChips.push({ id: "carry", label: `⬆ +${m.carry} carry`, tone: "carry" });
  if (phase === "cross" && !placed.includes("cross"))
    trayChips.push({ id: "cross", label: `+${m.extraB}`, tone: "cross" });

  const rightFilled = ["carry", "cross", "left-choice", "punched", "won"].includes(phase);
  const leftFilled = phase === "punched" || phase === "won";

  return (
    <div className="mm-stage" data-testid="mental-math-stage" data-phase={phase} data-round={round}>
      <svg className="mm-clouds" viewBox="0 0 900 110" preserveAspectRatio="none" aria-hidden="true">
        <g fill="#ffffff" opacity="0.92">
          <ellipse cx="130" cy="52" rx="72" ry="26" />
          <ellipse cx="182" cy="38" rx="48" ry="22" />
          <ellipse cx="520" cy="78" rx="58" ry="20" />
          <ellipse cx="782" cy="44" rx="64" ry="22" />
          <ellipse cx="826" cy="32" rx="42" ry="18" />
        </g>
      </svg>
      <svg className="mm-hills" viewBox="0 0 1200 74" preserveAspectRatio="none" aria-hidden="true">
        <path d="M0 44 Q 200 8 420 40 T 840 34 T 1200 44 V74 H0 Z" fill="#B9E986" opacity="0.6" />
        <path d="M0 58 Q 240 30 480 54 T 960 50 T 1200 58 V74 H0 Z" fill="#7ED37E" opacity="0.55" />
      </svg>

      {phase !== "won" ? (
        <QuestionBand ticket={round + 1} total={TICKET_PROBLEMS.length} a={a} b={b} />
      ) : null}
      <p className="mm-say" data-testid="mm-say">{say}</p>
      <p className={`mm-hint${hintGood ? " good" : ""}`} role="status" data-testid="mm-hint">{hint}</p>

      {phase !== "won" ? (
        <>
          <div className="mm-nums">
            <NumberCard
              label="NUMBER A"
              value={a}
              extra={m.extraA}
              badge={placed.includes("cross") ? `+${m.extraB}` : undefined}
              testId="mm-num-a"
              dropRef={(el) => { targetsRef.current.numA = el; }}
              onTapDrop={tapDrop("numA")}
            />
            <span className="mm-times" aria-hidden="true">×</span>
            <NumberCard label="NUMBER B" value={b} extra={m.extraB} testId="mm-num-b" />
          </div>

          <div className="mm-ticket" aria-label="Train ticket with two boxes">
            <DropBox
              label="LEFT BOX"
              value={leftFilled ? String(m.left) : "?"}
              tone="left"
              testId="mm-box-left"
              dropRef={(el) => { targetsRef.current.left = el; }}
              onTapDrop={tapDrop("left")}
            >
              {placed.includes("carry") ? <span className="mm-mini-chip carry">⬆ +{m.carry}</span> : null}
            </DropBox>
            <span className="mm-perf" aria-hidden="true" />
            <DropBox
              label="RIGHT BOX · 1 DIGIT"
              value={rightFilled ? String(m.right) : "?"}
              tone="right"
              testId="mm-box-right"
              dropRef={(el) => { targetsRef.current.right = el; }}
              onTapDrop={tapDrop("right")}
            >
              {placed.includes("extraA") ? <span className="mm-mini-chip">+{m.extraA}</span> : null}
              {placed.includes("extraB") ? <span className="mm-mini-chip">+{m.extraB}</span> : null}
            </DropBox>
          </div>
          {phase === "carry" ? (
            <p className="mm-carry-note" data-testid="mm-carry-note">
              {m.rightProduct} doesn't fit in a 1-digit box — the {m.carry} must ride up!
            </p>
          ) : null}

          {trayChips.length > 0 ? (
            <div className="mm-tray" data-testid="mm-tray">
              <span className="mm-tray-label">
                {phase === "extras"
                  ? "Extra chips — drag me!"
                  : phase === "carry"
                    ? "Carry chip — drag me up!"
                    : `Cross-add chip — drag me onto ${a}!`}
              </span>
              <span className="mm-tray-chips">
                {trayChips.map((chip) => (
                  <DragChip
                    key={chip.id}
                    label={chip.label}
                    tone={chip.tone}
                    testId={`mm-chip-${chip.id}`}
                    picked={picked === chip.id}
                    dragOffset={drag?.chip === chip.id ? drag : null}
                    bounceKey={bounces[chip.id] ?? 0}
                    onPointerDown={chipPointerDown(chip.id)}
                    onPickToggle={() => setPicked((p) => (p === chip.id ? null : chip.id))}
                  />
                ))}
              </span>
            </div>
          ) : null}

          {phase === "right-choice" || phase === "left-choice" ? (
            <ChoiceRow
              choices={phase === "right-choice" ? rightChoices(problem) : leftChoices(problem)}
              wrongPicks={wrongPicks}
              shakePick={shakePick}
              onPick={pickChoice}
            />
          ) : null}

          {phase === "punched" ? (
            <div className="mm-punched">
              <div className="mm-answer" data-testid="mm-answer">
                {a} × {b} = {m.answer} 🎫
              </div>
              <button type="button" className="mm-next" data-testid="mm-next" onClick={nextTicket}>
                {round + 1 < TICKET_PROBLEMS.length ? "Next ticket ▶" : "Finish 🎫"}
              </button>
            </div>
          ) : null}
        </>
      ) : (
        <WinBand
          replay={TICKET_PROBLEMS.map((p) => `${p.a} × ${p.b} = ${ticketMath(p).answer}`).join("  ·  ")}
          why={TICKET_WHY}
        />
      )}

      <div className="mm-mascot" aria-hidden="true"><TeacherSvg /></div>
      <div className="mm-mascot flip" aria-hidden="true"><StudentSvg /></div>

      <DialogueBubble current={dialogue.current} onSkip={dialogue.stop} />
    </div>
  );
}
