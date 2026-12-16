/**
 * ConfirmDialog: the ONE alertdialog shell (PT-2) — Cold Trail's
 * End game choice and the subject picker's first-visit age
 * prompt render through it instead of hand-rolling the same
 * backdrop, aria-modal box and focus mechanics twice.
 *
 * Mechanics, identical for every caller: focus moves into the
 * dialog box itself on open (tabIndex -1, so no destructive
 * button is pre-armed), Tab cycles inside (alert-dialog-keys),
 * and Escape — on the dialog or anywhere in the document, since
 * focus may sit outside the box — means "no change" and calls
 * onClose. What closing does beyond unmounting (returning focus
 * to the opener, writing nothing) stays the caller's onClose.
 * Callers mount it only while open; the title is rendered here
 * so aria-labelledby always names a real heading, and a caller
 * with a description paragraph passes its id as descriptionId.
 */
import { useEffect, useRef, type ReactNode } from "react";
import { alertDialogKeyDown } from "./alert-dialog-keys";

type ConfirmDialogProps = {
  /** Heading text; also the dialog's accessible name. */
  title: string;
  titleId: string;
  /** Id of the caller's description paragraph, when it has one. */
  descriptionId?: string;
  testId: string;
  /** Escape / no-change close. */
  onClose: () => void;
  children: ReactNode;
};

export function ConfirmDialog({
  title,
  titleId,
  descriptionId,
  testId,
  onClose,
  children,
}: ConfirmDialogProps) {
  const dialogRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    dialogRef.current?.focus({ preventScroll: true });
  }, []);

  useEffect(() => {
    const onDocumentKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    document.addEventListener("keydown", onDocumentKeyDown);
    return () => document.removeEventListener("keydown", onDocumentKeyDown);
  }, [onClose]);

  return (
    <div className="fixed inset-0 z-[60] flex items-center justify-center bg-black/50 p-4">
      <div
        role="alertdialog"
        aria-modal="true"
        aria-labelledby={titleId}
        aria-describedby={descriptionId}
        data-testid={testId}
        tabIndex={-1}
        ref={dialogRef}
        className="mode-card w-full max-w-md p-5"
        onKeyDown={(e) =>
          alertDialogKeyDown(e, dialogRef.current, document.activeElement, onClose)
        }
      >
        <h2 id={titleId} className="text-2xl text-fg">
          {title}
        </h2>
        {children}
      </div>
    </div>
  );
}
