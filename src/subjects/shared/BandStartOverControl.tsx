/**
 * BandStartOverControl — the per-stream "Start over" for one
 * subject at one age band (Slice 3, issue #695): an opener pill
 * plus a confirm alertdialog, following the global Start over's
 * dialog pattern (ResetHistoryControl: focus moves into the
 * dialog on open, Esc means "no change", focus returns to the
 * opener on a no-change close, nothing is cleared before the
 * confirm). The wording is scoped to the subject and band it
 * clears — the global control's locked copy is not reused,
 * because this clear is not the global wipe.
 *
 * The host owns the clear itself (the band-scoped helper in
 * subject-progress.ts) and whatever follows it — the picker just
 * re-reads the store; the case also re-deals from Case 1. This
 * component only asks and reports the answer.
 */
import { useCallback, useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { Button } from "@/components/ui/button";
import type { AgeGroup } from "../kit/types.ts";

export function BandStartOverControl({
  subjectTitle,
  band,
  openerTestId,
  onConfirm,
}: {
  /** The subject this stream belongs to ("Math"). */
  subjectTitle: string;
  /** The age band on screen — the only band the clear touches. */
  band: AgeGroup;
  /** The opener's test id (per card on the picker, one in a case). */
  openerTestId: string;
  /** Run the band-scoped clear (and any re-deal) after the confirm. */
  onConfirm: () => void;
}) {
  const [open, setOpen] = useState(false);
  const openerRef = useRef<HTMLButtonElement | null>(null);
  const dialogRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    if (open) dialogRef.current?.focus({ preventScroll: true });
  }, [open ]);

  const closeWithoutChange = useCallback(() => {
    setOpen(false);
    const opener = openerRef.current;
    if (opener && document.contains(opener)) {
      requestAnimationFrame(() => {
        if (document.contains(opener)) opener.focus({ preventScroll: true });
      });
    }
  }, []);

  const confirm = useCallback(() => {
    onConfirm();
    setOpen(false);
  }, [onConfirm]);

  return (
    <>
      <Button
        variant="secondary"
        className="rounded-full"
        ref={openerRef}
        data-testid={openerTestId}
        aria-label={`Start over ${subjectTitle}, Ages ${band}`}
        onClick={() => setOpen(true)}
      >
        Start over
      </Button>
      {open
        ? createPortal(
            <div
              role="alertdialog"
              aria-modal="true"
              aria-labelledby="band-start-over-title"
              className="agep-screen"
              data-testid="band-start-over-confirm"
              ref={dialogRef}
              tabIndex={-1}
              onKeyDown={(e) => {
                if (e.key === "Escape") closeWithoutChange();
              }}
            >
              <h1 id="band-start-over-title" className="agep-h1">
                Start over?
              </h1>
              <p className="agep-sub">
                {`This clears your ${subjectTitle} progress for Ages ${band} only. Your other age bands and other subjects stay. This cannot be undone.`}
              </p>
              <div className="agep-actions">
                <button
                  type="button"
                  className="agep-danger"
                  data-testid="band-start-over-confirm-clear"
                  onClick={confirm}
                >
                  Yes, start over
                </button>
                <button
                  type="button"
                  className="agep-ghost"
                  data-testid="band-start-over-cancel"
                  onClick={closeWithoutChange}
                >
                  Keep my progress
                </button>
              </div>
            </div>,
            document.body,
          )
        : null}
    </>
  );
}
