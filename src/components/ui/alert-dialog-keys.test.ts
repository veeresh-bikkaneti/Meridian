/**
 * Alert-dialog keys (PT-2): Tab cycles inside the dialog,
 * including from the dialog box itself — both new alertdialogs
 * take focus on the box when they open, so the first Tab and
 * Shift+Tab start there, not on a control. The node harness has
 * no DOM, so the handling is tested as a function with fakes,
 * the site-header-drawer pattern.
 */
import { describe, it } from "node:test";
import assert from "node:assert/strict";
import { alertDialogKeyDown } from "./alert-dialog-keys.ts";

function fakeDialog() {
  const focused: string[] = [];
  const mk = (name: string) => ({
    focus: () => {
      focused.push(name);
    },
    getClientRects: () => [{ width: 1 }],
  });
  const first = mk("first");
  const last = mk("last");
  const dialog = {
    contains: () => true,
    querySelectorAll: () => [first, last],
  } as unknown as HTMLElement;
  return { dialog, first, last, focused };
}

describe("alertDialogKeyDown", () => {
  it("Tab from the dialog box lands on the first control", () => {
    const { dialog, focused } = fakeDialog();
    let prevented = false;
    alertDialogKeyDown(
      { key: "Tab", preventDefault: () => { prevented = true; } },
      dialog,
      dialog as unknown as Element,
      () => {},
    );
    assert.equal(prevented, true);
    assert.deepEqual(focused, ["first"]);
  });

  it("Shift+Tab from the dialog box lands on the last control, never outside", () => {
    const { dialog, focused } = fakeDialog();
    let prevented = false;
    alertDialogKeyDown(
      { key: "Tab", shiftKey: true, preventDefault: () => { prevented = true; } },
      dialog,
      dialog as unknown as Element,
      () => {},
    );
    assert.equal(prevented, true);
    assert.deepEqual(focused, ["last"]);
  });

  it("Tab on the last control wraps to the first (drawer cycle)", () => {
    const { dialog, last, focused } = fakeDialog();
    alertDialogKeyDown(
      { key: "Tab", preventDefault: () => {} },
      dialog,
      last as unknown as Element,
      () => {},
    );
    assert.deepEqual(focused, ["first"]);
  });

  it("Tab with focus outside the dialog is pulled back inside", () => {
    const { dialog, focused } = fakeDialog();
    (dialog as unknown as { contains: () => boolean }).contains = () => false;
    const body = { focus: () => {} } as unknown as Element;
    alertDialogKeyDown(
      { key: "Tab", preventDefault: () => {} },
      dialog,
      body,
      () => {},
    );
    alertDialogKeyDown(
      { key: "Tab", shiftKey: true, preventDefault: () => {} },
      dialog,
      body,
      () => {},
    );
    assert.deepEqual(focused, ["first", "last"]);
  });

  it("Escape closes", () => {
    const { dialog } = fakeDialog();
    let closed = 0;
    alertDialogKeyDown(
      { key: "Escape", preventDefault: () => {}, stopPropagation: () => {} },
      dialog,
      dialog as unknown as Element,
      () => {
        closed += 1;
      },
    );
    assert.equal(closed, 1);
  });
});
