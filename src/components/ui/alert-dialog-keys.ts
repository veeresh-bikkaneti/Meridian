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
 */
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
  if (event.key === "Tab" && dialog && activeElement === dialog) {
    const items = focusablesIn(dialog);
    if (items.length === 0) return;
    event.preventDefault();
    (event.shiftKey ? items[items.length - 1] : items[0]).focus();
    return;
  }
  handlePanelKeyDown(event, dialog, activeElement, onClose);
}
