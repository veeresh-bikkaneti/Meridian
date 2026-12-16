/**
 * PT-4: the grown-ups "Who plays most?" panel is a real dialog on
 * top of the current page — backdrop, centred panel, visible close
 * control, Escape to close, focus kept inside, focus returned.
 * Source + CSS pins (no React render harness in this repo); the
 * browser pass proves the geometry and the key paths.
 */
import { describe, it } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const here = dirname(fileURLToPath(import.meta.url));
const picker = readFileSync(join(here, "AgePicker.tsx"), "utf8");
const settings = readFileSync(join(here, "AgeProfileSettings.tsx"), "utf8");
const css = readFileSync(join(here, "age-profile.css"), "utf8");

describe("PT-4 age picker dialog", () => {
  it("renders a dialog panel over a backdrop, with a visible close control", () => {
    assert.match(picker, /className="agep-dialog-backdrop"/);
    assert.match(picker, /role="dialog"/);
    assert.match(picker, /aria-modal="true"/);
    assert.match(picker, /aria-labelledby="agep-picker-title"/);
    assert.match(picker, /className="agep-screen agep-dialog-panel"/);
    assert.match(picker, /data-testid="age-picker-close"/);
    assert.match(picker, /aria-label="Close and go back"/);
    assert.match(picker, /Who plays most\?/);
  });

  it("Escape closes, Tab is trapped, focus returns to the opener", () => {
    assert.match(picker, /e\.key === "Escape"/);
    assert.match(picker, /onCancelRef\.current\(\)/);
    assert.match(picker, /e\.key !== "Tab"/);
    assert.match(picker, /previouslyFocused\.focus\(\{ preventScroll: true \}\)/);
    assert.match(picker, /closeRef\.current\?\.focus\(\{ preventScroll: true \}\)/);
  });

  it("focus return is captured once for the whole settings flow", () => {
    assert.match(settings, /const opener =/);
    assert.match(settings, /opener\.focus\(\{ preventScroll: true \}\)/);
    assert.match(settings, /restoreFocusOnUnmount=\{false\}/);
    assert.match(picker, /restoreFocusOnUnmount && previouslyFocused/);
    // Confirm steps start focus on their first control, inside the trap.
    assert.match(settings, /querySelector<HTMLElement>\("button:not\(\[disabled\]\)"\)/);
  });

  it("the confirm steps share the same dialog seat", () => {
    assert.equal(settings.split('className="agep-dialog-backdrop"').length - 1, 2);
    assert.equal(settings.split('aria-label="Close and go back"').length - 1, 2);
    assert.match(settings, /agep-screen agep-dialog-panel/);
  });

  it("CSS centres the panel over the page and keeps the close target ≥44px", () => {
    assert.match(css, /\.agep-dialog-backdrop \{[^}]*position: fixed;[^}]*align-items: center;[^}]*justify-content: center;/s);
    assert.match(css, /\.agep-screen\.agep-dialog-panel \{[^}]*max-height: calc\(100dvh - 32px\);/s);
    assert.match(css, /\.agep-dialog-close \{[^}]*min-width: 44px;[^}]*min-height: 44px;/s);
  });
});
