/**
 * Alert-dialog key handling (PT-2): the two new alertdialogs
 * (Cold Trail's End game choice, the subject picker's age
 * prompt) carry aria-modal, so Tab must cycle inside them
 * instead of walking the page behind the backdrop.
 *
 * The cycle itself is the header drawer's handlePanelKeyDown —
 * one implementation, already tested. This wrapper adds the
 * one case that handler cannot see: both dialogs take focus on
 * the dialog box itself when they open (tabIndex -1, so no
 * destructive button is pre-armed), and from the box a
 * Shift+Tab would step backwards out of the dialog. From the
 * box, Tab lands on the first control and Shift+Tab on the
 * last; from a control, the drawer's cycle takes over.
 * Escape closes, through the same handler.
 *
 * A backdrop click drops focus to the page body, outside the
 * box: Tab from there must be pulled back inside (first
 * control, last on Shift+Tab), not walk the page behind the
 * aria-modal dialog. That is why the keys are wired at the
 * document (useAlertDialogDocumentKeys), not on the box: a
 * box handler never sees a key pressed with focus outside.
 */
import { useEffect, type RefObject } from "react";
import {
  focusablesIn,
  handlePanelKeyDown,
  type PanelKeyEvent,
} from "./site-header-drawer.ts";

export function alertDialogKeyDown(
  event: PanelKeyEvent,
  dialog: HTMLElement | null,
  activeElement: Element | null,
  onClose: () => void,
): void {
  if (
    event.key === "Tab" &&
    dialog &&
    (activeElement === dialog || !dialog.contains(activeElement))
  ) {
    const items = focusablesIn(dialog);
    if (items.length === 0) return;
    event.preventDefault();
    (event.shiftKey ? items[items.length - 1] : items[0]).focus();
    return;
  }
  handlePanelKeyDown(event, dialog, activeElement, onClose);
}

/**
 * The one document-level wiring for an aria-modal dialog's
 * keys: Escape and the Tab trap keep working after a backdrop
 * click drops focus outside the box. Callers mount the dialog
 * only while open, or pass enabled for a step that is not
 * always showing. What closing does (focus return, backing
 * out a step) stays the caller's onClose.
 */
export function useAlertDialogDocumentKeys(
  dialogRef: RefObject<HTMLElement | null>,
  onClose: () => void,
  enabled = true,
): void {
  useEffect(() => {
    if (!enabled) return;
    const onDocumentKeyDown = (e: KeyboardEvent) =>
      alertDialogKeyDown(e, dialogRef.current, document.activeElement, onClose);
    document.addEventListener("keydown", onDocumentKeyDown);
    return () => document.removeEventListener("keydown", onDocumentKeyDown);
  }, [dialogRef, onClose, enabled]);
}
