/**
 * The small components of the Ticket to Twelve stage, one job each.
 * The shell (SubjectCase) owns the page; TicketStage composes these
 * parts; appearance comes from the math-adventure skin tokens in
 * stage.css, never from per-instance hard-coded geometry. The same
 * DragChip / DropBox / NumberCard code renders every problem —
 * only props change.
 */
import type { ReactNode } from "react";

/** THE QUESTION, in plain words, before any gesture instruction. */
export function QuestionBand({
  ticket,
  total,
  a,
  b,
}: {
  ticket: number;
  total: number;
  a: number;
  b: number;
}) {
  return (
    <div className="mm-question" data-testid="mm-question">
      <p className="mm-question-cap">
        🎯 THE QUESTION · Ticket {ticket} of {total}
      </p>
      <p className="mm-question-main">
        What is {a} × {b}?
      </p>
      <p className="mm-question-sub">
        Find the answer by punching the train ticket — fill its two
        boxes, then read them together.
      </p>
    </div>
  );
}

/** One factor, shown as "10 + extra" so the extra chip makes sense. */
export function NumberCard({
  label,
  value,
  extra,
  badge,
  testId,
  dropRef,
  onTapDrop,
}: {
  label: string;
  value: number;
  extra: number;
  badge?: string;
  testId: string;
  dropRef?: (el: HTMLDivElement | null) => void;
  onTapDrop?: () => void;
}) {
  return (
    <div
      className="mm-numcard"
      data-testid={testId}
      ref={dropRef}
      role={onTapDrop ? "button" : undefined}
      tabIndex={onTapDrop ? 0 : undefined}
      aria-label={
        onTapDrop ? `Number ${label}, ${value}. Drop a picked-up chip here.` : undefined
      }
      onClick={onTapDrop}
      onKeyDown={(e) => {
        if (onTapDrop && (e.key === "Enter" || e.key === " ")) {
          e.preventDefault();
          onTapDrop();
        }
      }}
    >
      <span className="mm-numcard-cap">{label}</span>
      <span className="mm-numcard-val">{value}</span>
      <span className="mm-numcard-split">
        10 + {extra}
      </span>
      {badge ? <span className="mm-numcard-badge">{badge}</span> : null}
    </div>
  );
}

/** One ticket box. The right box holds ONE digit — that is the game. */
export function DropBox({
  label,
  value,
  tone,
  testId,
  dropRef,
  onTapDrop,
  children,
}: {
  label: string;
  value: string;
  tone: "left" | "right";
  testId: string;
  dropRef: (el: HTMLDivElement | null) => void;
  onTapDrop: () => void;
  children?: ReactNode;
}) {
  return (
    <div
      className={`mm-box mm-box-${tone}`}
      data-testid={testId}
      ref={dropRef}
      role="button"
      tabIndex={0}
      aria-label={`${label} box. Drop a picked-up chip here.`}
      onClick={onTapDrop}
      onKeyDown={(e) => {
        if (e.key === "Enter" || e.key === " ") {
          e.preventDefault();
          onTapDrop();
        }
      }}
    >
      <span className="mm-box-label">{label}</span>
      <span className="mm-box-val">{value}</span>
      {children ? <span className="mm-box-chips">{children}</span> : null}
    </div>
  );
}

/**
 * A draggable chip. Pointer drag follows the finger/mouse; a plain
 * tap (or Enter) picks it up so the player can tap a box to drop —
 * the keyboard/tap path is the same move, not a lesser one.
 */
export function DragChip({
  label,
  tone,
  testId,
  picked,
  dragOffset,
  bounceKey,
  onPointerDown,
  onPickToggle,
}: {
  label: string;
  tone: "extra" | "carry" | "cross";
  testId: string;
  picked: boolean;
  dragOffset: { x: number; y: number } | null;
  bounceKey: number;
  onPointerDown: (e: React.PointerEvent<HTMLButtonElement>) => void;
  onPickToggle: () => void;
}) {
  return (
    <button
      type="button"
      key={bounceKey}
      className={`mm-chip mm-chip-${tone}${picked ? " picked" : ""}${
        dragOffset ? " dragging" : ""
      }${bounceKey > 0 ? " bounce" : ""}`}
      data-testid={testId}
      aria-label={`Chip ${label}. Drag it, or tap to pick it up, then tap a box.`}
      aria-pressed={picked}
      style={
        dragOffset
          ? { transform: `translate(${dragOffset.x}px, ${dragOffset.y}px) scale(1.08)` }
          : undefined
      }
      onPointerDown={onPointerDown}
      onKeyDown={(e) => {
        if (e.key === "Enter" || e.key === " ") {
          e.preventDefault();
          onPickToggle();
        }
      }}
    >
      {label}
    </button>
  );
}

/** Answer choices for one box; wrong picks turn warm amber, never red. */
export function ChoiceRow({
  choices,
  wrongPicks,
  shakePick,
  onPick,
}: {
  choices: number[];
  wrongPicks: number[];
  shakePick: number | null;
  onPick: (value: number) => void;
}) {
  return (
    <div className="mm-choices" data-testid="mm-choices">
      {choices.map((value) => (
        <button
          key={value}
          type="button"
          className={`mm-choice${wrongPicks.includes(value) ? " wrong" : ""}${
            shakePick === value ? " shake" : ""
          }`}
          data-testid={`mm-choice-${value}`}
          onClick={() => onPick(value)}
        >
          {value}
        </button>
      ))}
    </div>
  );
}

/** Win band: replay of the player's own punched tickets + the why-line. */
export function WinBand({ replay, why }: { replay: string; why: string }) {
  return (
    <div className="mm-win" data-testid="mm-win">
      <span className="star" aria-hidden="true">★</span>
      <h2>Puzzle solved!</h2>
      <div className="mm-replay">{replay}</div>
      <p className="mm-why-cap">THE WHY — SAY IT BACK</p>
      <p className="mm-why" data-testid="mm-why">{why}</p>
    </div>
  );
}

/** Line-craft Teacher: bun, glasses, pointer. */
export function TeacherSvg() {
  return (
    <svg viewBox="0 0 100 120" role="img" aria-label="Teacher">
      <circle cx="50" cy="14" r="10" fill="#8B46C7" stroke="#20303C" strokeWidth="3.5" />
      <circle cx="50" cy="42" r="24" fill="#FFE3C2" stroke="#20303C" strokeWidth="3.5" />
      <circle cx="41" cy="42" r="8" fill="none" stroke="#20303C" strokeWidth="3" />
      <circle cx="59" cy="42" r="8" fill="none" stroke="#20303C" strokeWidth="3" />
      <path d="M49 42h2M33 40l-8-3M67 40l8-3" stroke="#20303C" strokeWidth="3" strokeLinecap="round" />
      <circle cx="41" cy="43" r="2.4" fill="#20303C" />
      <circle cx="59" cy="43" r="2.4" fill="#20303C" />
      <path d="M42 55q8 6 16 0" fill="none" stroke="#20303C" strokeWidth="3" strokeLinecap="round" />
      <path d="M30 112q2-34 20-38t20 38z" fill="#FF6B5E" stroke="#20303C" strokeWidth="3.5" strokeLinejoin="round" />
      <path d="M68 84l24-22" stroke="#20303C" strokeWidth="4" strokeLinecap="round" />
      <circle cx="94" cy="60" r="4" fill="#FFC93C" stroke="#20303C" strokeWidth="3" />
      <path d="M32 86q-12 8-10 20" fill="none" stroke="#20303C" strokeWidth="4" strokeLinecap="round" />
    </svg>
  );
}

/** Line-craft Student: cap, backpack, big grin. */
export function StudentSvg() {
  return (
    <svg viewBox="0 0 100 120" role="img" aria-label="Student">
      <rect x="70" y="72" width="22" height="34" rx="9" fill="#0FB5A3" stroke="#20303C" strokeWidth="3.5" />
      <circle cx="46" cy="44" r="24" fill="#FFD9B0" stroke="#20303C" strokeWidth="3.5" />
      <path d="M22 40q4-22 24-22t24 22z" fill="#1D7FE0" stroke="#20303C" strokeWidth="3.5" strokeLinejoin="round" />
      <path d="M64 38q16-2 20 6-12 4-22 2z" fill="#FFC93C" stroke="#20303C" strokeWidth="3.5" strokeLinejoin="round" />
      <circle cx="38" cy="46" r="2.8" fill="#20303C" />
      <circle cx="55" cy="46" r="2.8" fill="#20303C" />
      <path d="M36 56q10 9 20 0" fill="none" stroke="#20303C" strokeWidth="3.5" strokeLinecap="round" />
      <circle cx="30" cy="54" r="4.5" fill="#FFB3A7" />
      <circle cx="63" cy="54" r="4.5" fill="#FFB3A7" />
      <path d="M26 112q2-32 20-36t20 36z" fill="#FFC93C" stroke="#20303C" strokeWidth="3.5" strokeLinejoin="round" />
      <path d="M28 84q-14-4-16-18" fill="none" stroke="#20303C" strokeWidth="4" strokeLinecap="round" />
    </svg>
  );
}
