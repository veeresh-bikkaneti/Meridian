/**
 * AgeProfileSettings.tsx — the gate-walled settings flow (Phase 2 §1a–1d).
 *
 * LAZY ENTRY: this module is loaded via React.lazy from the home footer,
 * so the gate + picker cost zero initial-bundle bytes. It is the ONLY
 * caller of the age-profile store mutations — parent-control writes stay
 * behind the grown-up gate by construction.
 *
 * Flow: GrownUpGate → AgePicker → (confirm-change | confirm-reset) →
 * toast + close. Saves write the new band immediately; a mid-run save's
 * change event fires at the next card/round boundary (never a rug-pull,
 * never a mid-run re-render).
 */

import { lazy, Suspense, useEffect, useRef, useState, type KeyboardEvent as ReactKeyboardEvent } from "react";
import type { AgeBandId, AgeProfile } from "@/game/age-profile";
import { AGE_BANDS, getBand, loadProfile } from "@/game/age-profile";
import {
  setBand,
  saveBand,
  resetProfile,
} from "@/game/age-profile/store.ts";

const GrownUpGate = lazy(() =>
  import("../ui/GrownUpGate.tsx").then((m) => ({ default: m.GrownUpGate })),
);
const AgePicker = lazy(() =>
  import("./AgePicker.tsx").then((m) => ({ default: m.AgePicker })),
);

export interface AgeProfileSettingsProps {
  /** True when a run/card is in progress — the change event defers to the next boundary. */
  runInProgress: boolean;
  /** Return to the origin surface. */
  onClose: () => void;
  /** Show a transient toast in the host app. */
  onToast: (message: string) => void;
  /** Local-only gate-attempt hook (result, attempts) — never the answer. */
  onGateAttempt?: (result: "pass" | "fail", attempts: number) => void;
}

type Step = "gate" | "picker" | "confirm-change" | "confirm-reset";

export default function AgeProfileSettings({
  runInProgress,
  onClose,
  onToast,
  onGateAttempt,
}: AgeProfileSettingsProps) {
  const [step, setStep] = useState<Step>("gate");
  const [profile, setProfile] = useState<AgeProfile>(() => loadProfile());
  const [selected, setSelected] = useState<AgeBandId | null>(() => profile.band);
  const [confirmTarget, setConfirmTarget] = useState<AgeBandId | null>(null);

  // PT-4: the opener is captured once for the whole flow and focus
  // returns to it on every close path (picker cancel, confirm save,
  // confirm clear, confirm back to picker then close).
  useEffect(() => {
    const opener =
      document.activeElement instanceof HTMLElement ? document.activeElement : null;
    return () => {
      if (opener && document.contains(opener)) {
        opener.focus({ preventScroll: true });
      }
    };
  }, []);

  const save = () => {
    if (selected === null) return;
    if (profile.status === "unset") {
      setBand(selected);
      setProfile(loadProfile());
      onToast("Saved — enjoy the trail. 🌿");
      onClose();
      return;
    }
    if (selected === profile.band) return;
    setConfirmTarget(selected);
    setStep("confirm-change");
  };

  const confirmChange = () => {
    if (confirmTarget === null) return;
    saveBand(confirmTarget, { runInProgress });
    setProfile(loadProfile());
    // The settings flow is post-gate, but this toast itself
    // renders briefly on home (~3.5 s) once the flow closes —
    // and the owner ruled on 2026-11-04 that it names the band
    // anyway, superseding the earlier band-invisible toast
    // design ("Saved ✅"). The label comes from the band table via
    // getBand (the single source). It already reads "Ages 7-10" /
    // "Ages 18+", so 18+ never shows a made-up ceiling.
    const band = getBand(confirmTarget);
    const bandName = band.label;
    if (runInProgress) {
      onToast(`Saved — ${bandName}; takes effect on the next card. ✅`);
    } else {
      onToast(`Saved — ${bandName} ✅`);
    }
    onClose();
  };

  const confirmReset = () => {
    resetProfile();
    setProfile(loadProfile());
    onToast("Cleared — the full game is open again. 🗺️");
    onClose();
  };

  /** Esc backs out of either confirm dialog to the picker (no
      change); Tab stays inside the dialog (PT-4). */
  const dismissToPicker = (e: ReactKeyboardEvent<HTMLDivElement>) => {
    if (e.key === "Escape") {
      setStep("picker");
      return;
    }
    if (e.key !== "Tab") return;
    const items = [
      ...e.currentTarget.querySelectorAll<HTMLElement>(
        'button:not([disabled]), [href], input:not([disabled]), [tabindex]:not([tabindex="-1"])',
      ),
    ].filter((el) => el.getClientRects().length > 0);
    if (items.length === 0) return;
    const first = items[0];
    const last = items[items.length - 1];
    if (e.shiftKey && document.activeElement === first) {
      e.preventDefault();
      last.focus();
    } else if (!e.shiftKey && document.activeElement === last) {
      e.preventDefault();
      first.focus();
    }
  };

  // Focus moves to the confirm dialog's first control when it opens
  // (PT-4: starting on the container let Shift+Tab leave the trap).
  const confirmRef = useRef<HTMLDivElement | null>(null);
  useEffect(() => {
    if (step === "confirm-change" || step === "confirm-reset") {
      confirmRef.current
        ?.querySelector<HTMLElement>("button:not([disabled])")
        ?.focus({ preventScroll: true });
    }
  }, [step]);

  if (step === "gate") {
    return (
      <Suspense fallback={null}>
        <GrownUpGate
          onPass={() => setStep("picker")}
          onCancel={onClose}
          onAttempt={onGateAttempt}
        />
      </Suspense>
    );
  }

  if (step === "confirm-change" && confirmTarget !== null) {
    const from = profile.band !== null ? getBand(profile.band).label : "the full game";
    const to = getBand(confirmTarget).label;
    return (
      <div className="agep-dialog-backdrop">
      <div role="alertdialog" aria-modal="true" aria-labelledby="agep-confirm-title" className="agep-screen agep-dialog-panel" data-testid="agep-confirm-change" ref={confirmRef} tabIndex={-1} onKeyDown={dismissToPicker}>
        <button type="button" className="agep-dialog-close" onClick={() => setStep("picker")} aria-label="Close and go back">×</button>
        <h1 id="agep-confirm-title" className="agep-h1">
          Switch from {from} to {to}?
        </h1>
        <p className="agep-sub">
          {runInProgress
            ? "Takes effect on the next card — nothing in progress changes."
            : "The change applies right away."}
        </p>
        {/* Per-band consequence line (behind the gate, so parent-safe). */}
        <p className="agep-note">{getBand(confirmTarget).whatChanges}</p>
        <div className="agep-actions">
          <button type="button" className="agep-primary" onClick={confirmChange} data-testid="agep-confirm-switch">
            Switch
          </button>
          <button type="button" className="agep-ghost" onClick={() => setStep("picker")}>
            Keep as is
          </button>
        </div>
      </div>
      </div>
    );
  }

  if (step === "confirm-reset") {
    return (
      <div className="agep-dialog-backdrop">
      <div role="alertdialog" aria-modal="true" aria-labelledby="agep-reset-title" className="agep-screen agep-dialog-panel" data-testid="agep-confirm-reset" ref={confirmRef} tabIndex={-1} onKeyDown={dismissToPicker}>
        <button type="button" className="agep-dialog-close" onClick={() => setStep("picker")} aria-label="Close and go back">×</button>
        <h1 id="agep-reset-title" className="agep-h1">
          Clear the choice?
        </h1>
        <p className="agep-sub">The full game opens up again, exactly as today.</p>
        <div className="agep-actions">
          <button type="button" className="agep-danger" onClick={confirmReset} data-testid="agep-confirm-clear">
            Clear
          </button>
          <button type="button" className="agep-ghost" onClick={() => setStep("picker")}>
            Keep
          </button>
        </div>
      </div>
      </div>
    );
  }

  return (
    <Suspense fallback={null}>
      <AgePicker
        profile={profile}
        selected={selected}
        onSelect={setSelected}
        onSave={save}
        onCancel={onClose}
        onClear={() => setStep("confirm-reset")}
        restoreFocusOnUnmount={false}
      />
    </Suspense>
  );
}

// Re-exported for the lazy entry point's type surface.
export type { AgeBandId };
export { AGE_BANDS };
