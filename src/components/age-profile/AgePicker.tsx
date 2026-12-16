/**
 * AgePicker.tsx — the 3-band picker (Phase 2 §1c).
 *
 * A real `radiogroup`: arrow-key navigation, screen-reader announces
 * position ("1 of 3"). The card title is the band label ("Ages 7-10", "Ages 18+" —
 * no ceiling is shown for 18+). No age numbers, badges, or
 * "easy/hard" language appear on any durable child-visible surface —
 * the one exception is the post-save confirmation toast, which names
 * the band briefly (~3.5 s) on home (owner ruling, 2026-11-04; see
 * AgeProfileSettings.confirmChange).
 *
 * PT-4: the picker is a real dialog on top of the current page —
 * a backdrop, a centred panel, a visible close control, Escape to
 * close, focus kept inside while open, and focus returned to the
 * control that opened it. It used to be a full-screen sheet with
 * no close control and no Escape path.
 */

import { useEffect, useRef } from "react";
import { AGE_BANDS, AGE_BAND_IDS } from "@/game/age-profile";
import type { AgeBandId, AgeProfile } from "@/game/age-profile";

export interface AgePickerProps {
  /** The stored profile: drives preselection. */
  profile: AgeProfile;
  /** The pending-selection state lives in the parent (settings flow). */
  selected: AgeBandId | null;
  onSelect: (band: AgeBandId) => void;
  /** First set: save. Change: save (immediate, applies at next boundary mid-run). */
  onSave: () => void;
  /** Back to the origin surface, no changes. */
  onCancel: () => void;
  /** Reset flow (active profiles only). */
  onClear: () => void;
  /** The settings host captures the opener once for the whole flow
      (picker → confirm → close) and restores it itself; the
      ask-first gate leaves this on so the picker restores. */
  restoreFocusOnUnmount?: boolean;
}

const FOCUSABLE =
  'button:not([disabled]), [href], input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])';

export function AgePicker({ profile, selected, onSelect, onSave, onCancel, onClear, restoreFocusOnUnmount = true }: AgePickerProps) {
  const isFirstSet = profile.status === "unset";
  const saveDisabled = selected === null || (!isFirstSet && selected === profile.band);
  const saveLabel = "Save change";
  const panelRef = useRef<HTMLDivElement | null>(null);
  const closeRef = useRef<HTMLButtonElement | null>(null);
  const onCancelRef = useRef(onCancel);
  onCancelRef.current = onCancel;

  // Dialog behaviour (PT-4): focus starts on the close control,
  // Tab stays inside the panel, Escape closes, and focus returns
  // to whatever opened the picker when it unmounts.
  useEffect(() => {
    const previouslyFocused =
      document.activeElement instanceof HTMLElement ? document.activeElement : null;
    closeRef.current?.focus({ preventScroll: true });

    const focusables = () =>
      [...(panelRef.current?.querySelectorAll<HTMLElement>(FOCUSABLE) ?? [])].filter(
        (el) => el.getClientRects().length > 0,
      );
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        e.preventDefault();
        e.stopPropagation();
        onCancelRef.current();
        return;
      }
      if (e.key !== "Tab") return;
      const items = focusables();
      if (items.length === 0) {
        e.preventDefault();
        return;
      }
      const first = items[0];
      const last = items[items.length - 1];
      const inside = panelRef.current?.contains(document.activeElement) ?? false;
      if (e.shiftKey && (document.activeElement === first || !inside)) {
        e.preventDefault();
        last.focus();
      } else if (!e.shiftKey && (document.activeElement === last || !inside)) {
        e.preventDefault();
        first.focus();
      }
    };
    const onFocusIn = (e: FocusEvent) => {
      const panel = panelRef.current;
      if (panel && e.target instanceof Node && !panel.contains(e.target)) {
        focusables()[0]?.focus({ preventScroll: true });
      }
    };
    document.addEventListener("keydown", onKeyDown, true);
    document.addEventListener("focusin", onFocusIn, true);
    return () => {
      document.removeEventListener("keydown", onKeyDown, true);
      document.removeEventListener("focusin", onFocusIn, true);
      if (restoreFocusOnUnmount && previouslyFocused && document.contains(previouslyFocused)) {
        previouslyFocused.focus({ preventScroll: true });
      }
    };
    // Mount-only: the opener is captured once per mount.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return (
    <div className="agep-dialog-backdrop" data-testid="age-picker-backdrop">
      <div
        ref={panelRef}
        role="dialog"
        aria-modal="true"
        aria-labelledby="agep-picker-title"
        className="agep-screen agep-dialog-panel"
        data-testid="age-picker"
      >
        <button
          type="button"
          ref={closeRef}
          className="agep-dialog-close"
          onClick={onCancel}
          aria-label="Close and go back"
          data-testid="age-picker-close"
        >
          ×
        </button>
        <h1 id="agep-picker-title" className="agep-h1">
          Who plays most?
        </h1>
        <p className="agep-sub">
          {isFirstSet
            ? "Pick the closest — you can change it anytime."
            : "You're set — change it here anytime."}
        </p>
        <div role="radiogroup" aria-label="Age band" className="agep-cards">
          {AGE_BAND_IDS.map((id, i) => {
            const band = AGE_BANDS[id];
            // The ring follows the current selection: `selected` starts as the
            // profile's band, and onSelect() updates it on every tap — so the
            // ring always marks what Save would apply.
            const checked = selected === id;
            return (
              <label key={id} className={`agep-card${checked ? " agep-card-checked" : ""}`}>
                <input
                  type="radio"
                  name="age-band"
                  className="sr-only"
                  checked={checked}
                  onChange={() => onSelect(id)}
                  aria-label={`${band.label}, ${i + 1} of 3`}
                />
                <span className="agep-card-title">{band.label}</span>
                <span className="agep-card-desc">{band.description}</span>
                <span className="agep-card-changes">{band.whatChanges}</span>
              </label>
            );
          })}
        </div>

        <div className="agep-actions">
          <button
            type="button"
            className="agep-primary"
            onClick={onSave}
            disabled={saveDisabled}
            data-testid="agep-save"
          >
            {saveLabel}
          </button>
          <button type="button" className="agep-ghost" onClick={onCancel}>
            {isFirstSet ? "Not now" : "Cancel"}
          </button>
        </div>
        {!isFirstSet ? (
          <button type="button" className="agep-danger-link" onClick={onClear}>
            Clear choice
          </button>
        ) : null}
      </div>
    </div>
  );
}
