import { describe, it } from "node:test";
import assert from "node:assert/strict";
import { existsSync, readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

/**
 * Case-navigation fixes (fix/case-navigation, owner reports 2026-11-14).
 *
 * There is no DOM test infra in this repo, so — the question-bubble
 * precedent — these tests pin the rendered contract in the component
 * sources; the Playwright spec (tests/e2e/subject-case-navigation
 * .spec.ts) proves the behaviour against the built artifact.
 *
 * Four reports, four pins:
 * 1. "The game loads with a clue open": the tap-in screens are
 *    session-only state, initialised closed, never read from storage;
 *    a back/forward-cache restore (pageshow, persisted) closes them
 *    again so the landing is Home.
 * 2. No End game on the case screen: the case shell's header carries
 *    the game's own End game button (GeoDetective's cluster), wired
 *    to GameApp's handleEndGame.
 * 3. No reset in the Why Learn flow: the game's own "Start over"
 *    control (ResetHistoryControl + handleResetHistory) renders on
 *    the picker; the control lives in its own module so the lazy
 *    subject chunk never imports the app shell. (Item 6 update,
 *    Stream W: the case no longer renders it — End game in the
 *    header is the case's one exit word.)
 * 4. No age picker in the Why Learn flow: the picker keeps the band
 *    in state, follows age-profile change events (re-deal + close
 *    any open case), and its footer carries Home's grown-ups entry
 *    into GameApp's hosted AgeProfileSettings.
 *
 * Amendment (owner decision, 2026-11-14): report 2 also asked for
 * the game's resume on the case screen. It shipped as a finding —
 * no such control existed — and the owner overruled: the case (and
 * the picker) now carry "Resume your case" while a GeoDetective
 * mystery is mid-play, wired to GameApp's own GeoDetective tap-in
 * (the loop screen resumes the saved mystery from the loop store).
 * Three more pins:
 * 5. GameApp shares one tap-in between Home's card and the resume
 *    control, and the subjects branch offers resume on Home's own
 *    condition: the loop store holds a mystery mid-play and the
 *    band does not lock GeoDetective.
 * 6. The case and the picker render the control only on that
 *    condition — absent (never disabled) when nothing is resumable.
 * 7. The picker forwards the two new props to every case it builds
 *    (TD-04 PR B: the per-subject wrappers are case configs now; the
 *    one consumer spreads the props into SubjectCase).
 *
 * Slice 3 supersession (issue #695, owner rulings D5/Q3/Q4):
 * pins 2, 3, 5, 6 and 7 are superseded where they touch the
 * subjects screens. The case header now carries "Save and exit"
 * (to the picker, progress kept) and a band-scoped "Start over";
 * "End game" renders nowhere on subjects screens; the
 * GeoDetective resume renders nowhere on subjects screens (the
 * detective flow keeps its own offer, and Home's shared tap-in
 * pin in 5 stands for Home alone); the global Start over sits
 * beside the picker's band control as a pill. The pins below
 * state the new contract.
 */

const here = dirname(fileURLToPath(import.meta.url));
const read = (rel: string) => readFileSync(join(here, rel), "utf8");

const gameApp = read("../../routes/-game-app.tsx");
// TD-06.20a: the pageshow (bfcache) listener lives in the boot-effects
// hook now; the composer keeps the reset callback it calls.
const bootEffects = read("../../routes/-game-app/use-boot-effects.ts");
// TD-06.20b: the shared GeoDetective tap-in lives in the run-flow
// hook now; the composer destructures it from there.
const runFlow = read("../../routes/-game-app/use-run-flow.ts");
// TD-06.19c: the subjects branch lives in the frame helper now
// (src/components/frame-sessions.tsx); the composer calls
// fillSessionFrame once after the boot gate.
const frameSessions = read("../../components/frame-sessions.tsx");
// TD-06.19d: Home's card tap lives in frame-home.tsx.
const frameHome = read("../../components/frame-home.tsx");
// TD-06.16: the home surfaces (and their ResetHistoryControl renders)
// live in Choose (choose.tsx) now.
const choose = read("../../components/choose.tsx");
const shelf = read("../../components/map-games-shelf.tsx");
const ageHost = read("../../components/age-profile/use-age-profile-host.tsx");
const resetControl = read("../../components/ui/reset-history-control.tsx");
const subjectCase = read("./SubjectCase.tsx");
const subjectPicker = read("./SubjectPicker.tsx");

/** The subjects branch of the frame helper's fill (the picker mount). */
function subjectsBranch(source: string): string {
  const start = source.indexOf("if (ctx.subjectsOpen) {");
  assert.ok(start >= 0, "subjects branch exists");
  const end = source.indexOf("if (ctx.starting) {", start);
  assert.ok(end > start, "subjects branch is bounded");
  return source.slice(start, end);
}

describe("boot landing (defect 1)", () => {
  it("the picker open state is session-only, initialised closed", () => {
    assert.ok(
      gameApp.includes("const [subjectsOpen, setSubjectsOpen] = useState<boolean>(false);"),
      "subjectsOpen starts false",
    );
    assert.ok(
      gameApp.includes("Never persisted — a reload lands on Home"),
      "the never-persisted rule stays documented at the state",
    );
    assert.ok(
      subjectPicker.includes("useState<{ title: string; config: SubjectCaseConfig } | null>(null)"),
      "the picker's opened case starts null",
    );
  });

  it("a back/forward-cache restore closes the tap-in screens", () => {
    assert.ok(bootEffects.includes('window.addEventListener("pageshow"'), "pageshow listener registered");
    const start = bootEffects.indexOf("const onPageShow = (e: PageTransitionEvent)");
    assert.ok(start >= 0, "the restore handler exists");
    const handler = bootEffects.slice(start, bootEffects.indexOf("}, [restoreHome]);", start));
    assert.ok(handler.includes("if (!e.persisted) return;"), "only cache restores act");
    assert.ok(handler.includes("restoreHome();"), "a cache restore runs the composer's reset");
    const resetStart = gameApp.indexOf("const restoreHomeOnBfcache = useCallback(() => {");
    assert.ok(resetStart >= 0, "the composer's reset callback exists");
    const reset = gameApp.slice(resetStart, gameApp.indexOf("}, [clearAgeAsk]);", resetStart));
    assert.ok(reset.includes("setSubjectsOpen(false);"), "subjects close on restore");
    assert.ok(reset.includes("writeLoopOpen(false);"), "the loop's stored flag clears with it");
    assert.ok(reset.includes("setLoopOpen(false);"), "the loop closes on restore (B7)");
  });
});

describe("case screen game controls (defect 2)", () => {
  it("the legacy ScreenShell file is deleted (PR 3 Step 4): no screen can adopt it again", () => {
    assert.ok(
      !existsSync(join(here, "../../components/ui/screen-shell.tsx")),
      "screen-shell.tsx is gone; screens use PageShell/SiteHeader",
    );
    for (const [name, src] of [
      ["game-app", gameApp],
      ["SubjectCase", subjectCase],
      ["SubjectPicker", subjectPicker],
    ] as const) {
      assert.ok(!src.includes("<ScreenShell"), `${name}: no ScreenShell use`);
      assert.ok(!src.includes('from "@/components/ui/screen-shell"'), `${name}: no ScreenShell import`);
    }
  });

  it("the picker no longer passes a wordmark as the shell sound slot", () => {
    assert.ok(!subjectPicker.includes("why-learn-wordmark"), "the old wordmark span is gone");
    assert.ok(!subjectPicker.includes("sound={"), "the picker passes no sound/wordmark slot");
  });

  it("the case carries Save and exit and Start over in both shells, and no End game (Slice 3)", () => {
    // Both SubjectCase branches render the shared SiteHeader with
    // the Slice 3 header controls in its exit slot, and the legacy
    // ScreenShell is gone.
    assert.equal(
      subjectCase.split("endGame={headerControls}").length - 1,
      2,
      "the case shell and the empty-band shell both take the exit slot",
    );
    assert.ok(!subjectCase.includes("<ScreenShell"), "the legacy ScreenShell is gone from the case");
    assert.ok(
      !subjectCase.includes('from "@/components/ui/screen-shell"'),
      "no ScreenShell import",
    );
    assert.ok(subjectCase.includes('data-testid="save-and-exit-button"'), "the subjects exit word");
    assert.ok(subjectCase.includes("onClick={onSaveAndExit}"), "wired to the passed handler");
    assert.ok(subjectCase.includes(">Save and exit<") || subjectCase.includes("Save and exit\n"), "the exit label");
    assert.ok(!subjectCase.includes('data-testid="end-game-button"'), "End game no longer renders on a subjects case");
    assert.ok(!subjectCase.includes("onEndGame"), "the case no longer takes End game");
  });

  it("the case carries the back control in both shells (spec canvas, 2026-12-09)", () => {
    // The labelled way back to the subject cards rides SiteHeader's
    // back slot in the case shell and the empty-band shell alike,
    // on the same handler as Save and exit (the picker, progress
    // kept) — wayfinding beside the lockup, never an exit word.
    assert.equal(
      subjectCase.split("back={backControl}").length - 1,
      2,
      "the case shell and the empty-band shell both take the back slot",
    );
    assert.ok(subjectCase.includes('testId="case-back-to-subjects"'), "the back control's test id (PT-2: the shared SectionBackLink carries it)");
    assert.ok(subjectCase.includes("All subjects"), "the back control's label names the cards");
    assert.ok(
      subjectCase.split("onClick={onSaveAndExit}").length - 1 >= 2,
      "the back control and Save and exit share the picker handler",
    );
  });

  it("the subjects branch passes no End game to the picker (Slice 3)", () => {
    const branch = subjectsBranch(frameSessions);
    assert.ok(!branch.includes("onEndGame"), "no End game handler reaches the subjects screens");
    assert.ok(branch.includes("ctx.setSubjectsOpen(false);"), "the branch still wires the subjects leave");
  });
});

describe("reset in the Why Learn flow (defect 3)", () => {
  it("the game's reset control lives in its own module, copy byte-locked", () => {
    assert.ok(resetControl.includes('opener: "Start over"'), "locked opener");
    assert.ok(resetControl.includes('title: "Start over?"'), "locked title");
    assert.ok(resetControl.includes('confirm: "Yes, start over"'), "locked confirm");
    assert.ok(resetControl.includes('cancel: "Keep my history"'), "locked cancel");
    assert.ok(
      resetControl.includes("This clears your misses to practise again, every place you have seen or cleared"),
      "locked sub copy",
    );
    assert.ok(resetControl.includes('data-testid="reset-history-open"'), "opener testid");
    assert.ok(resetControl.includes('data-testid="reset-history-confirm"'), "dialog testid");
    assert.ok(resetControl.includes("export function ResetHistoryControl("), "the control is exported");
  });

  it("the Map Games shelf renders the shared control and no longer defines it in place", () => {
    assert.ok(
      shelf.includes('import { ResetHistoryControl } from "@/components/ui/reset-history-control";'),
      "the shelf imports the shared control",
    );
    assert.ok(!shelf.includes("function ResetHistoryControl("), "no second in-place definition");
    assert.ok(!choose.includes("<ResetHistoryControl"), "Home no longer renders it — the review card moved to the shelf");
    assert.ok(
      shelf.split("<ResetHistoryControl onReset={onResetHistory} />").length - 1 >= 1,
      "the shelf review card keeps rendering it",
    );
  });

  it("the picker renders the reset as a pill beside the band control, wired to handleResetHistory; the case does not render it (Slice 3, D6)", () => {
    assert.ok(
      subjectPicker.includes("<ResetHistoryControl pill onReset={onResetHistory} />"),
      "picker hero-row pill control",
    );
    assert.ok(
      !subjectCase.includes("<ResetHistoryControl"),
      "the case never renders the global reset — its Start over is the band-scoped one",
    );
    const branch = subjectsBranch(frameSessions);
    assert.ok(branch.includes("const result = ctx.handleResetHistory();"), "GameApp's own reset flow");
    assert.ok(
      branch.includes("if (result.failed.length === 0) ctx.setSubjectsOpen(false);"),
      "a clean reset leaves the subjects so Home shows the success toast",
    );
  });

  it("every subject case config is in place; the picker forwards the case controls", () => {
    const configs = [
      "../math/case-config.tsx",
      "../physics/case-config.tsx",
      "../chemistry/case-config.tsx",
      "../general-knowledge/case-config.tsx",
      "../social-studies/case-config.tsx",
      "../journals/case-config.tsx",
    ];
    for (const rel of configs) {
      const src = read(rel);
      assert.ok(src.includes("export default"), `${rel} default-exports its config`);
    }
    // One consumer builds every case (TD-04 PR B): the controls reach
    // each subject's screen through the picker's SubjectCase render.
    assert.ok(
      subjectPicker.includes("onSaveAndExit={() => setOpened(null)}"),
      "picker gives the case its Save and exit — back to this list, progress kept",
    );
    assert.ok(!subjectPicker.includes("onEndGame={onEndGame}"), "picker no longer forwards End game to the case");
    assert.ok(
      !subjectPicker.includes("onResetHistory={onResetHistory}"),
      "picker no longer forwards the global reset to the case",
    );
  });
});

describe("age band picker in the Why Learn flow (defect 4)", () => {
  it("the picker keeps the band in state and follows change events", () => {
    assert.ok(
      subjectPicker.includes("useState<AgeGroup>(() => group ?? getAgeGroup())"),
      "band initialised from the session group / stored profile",
    );
    assert.ok(subjectPicker.includes("onAgeProfileChanged(() => {"), "subscribed to band changes");
    const start = subjectPicker.indexOf("onAgeProfileChanged(() => {");
    const cb = subjectPicker.slice(start, subjectPicker.indexOf("}),", start));
    assert.ok(cb.includes("setBand(getAgeGroup());"), "the band re-reads on change");
    assert.ok(cb.includes("setOpened(null);"), "an open case closes back to the re-dealt list");
  });

  it("the picker footer carries Home's grown-ups entry", () => {
    // PR 3 Step 3.3: the hand-built footer became the shared
    // SiteFooter; the grown-ups entry it renders is the same one
    // Home's footer carries (same testid, same accessible label —
    // pinned in shared-shell.test.ts against site-footer.tsx).
    assert.ok(
      subjectPicker.includes('<SiteFooter lead={<Pill>{profileStatus === "unset" ? "Pick your age" : `Ages ${band}`}</Pill>} onGrownUps={onOpenAgeSettings}'),
      "the shared footer, wired to GameApp's hosted settings, with the picker's tailored age pill in the lead slot — 'Pick your age' while unset, never a band nobody picked (footer standardization, 2026-11-18; unset guard 2026-12-17)",
    );
    assert.ok(!subjectPicker.includes('className="agep-footer"'), "no hand-built footer row");
  });

  it("the picker header is the shared SiteHeader (PR 3 Step 3.3)", () => {
    assert.ok(
      subjectPicker.includes("back={<SectionBackLink"),
      "SiteHeader carries the labelled way back in its back slot (PT-2); no resume control rides it (Slice 3, Q3)",
    );
    assert.ok(!subjectPicker.includes("<ScreenShell"), "the legacy ScreenShell is gone from the picker");
    assert.ok(!subjectPicker.includes('from "@/components/ui/screen-shell"'), "no ScreenShell import");
  });

  it("GameApp hosts the age settings over the subjects branch too", () => {
    const branch = subjectsBranch(frameSessions);
    assert.ok(branch.includes("onOpenAgeSettings={ctx.openAgeSettings}"), "the picker gets the opener");
    assert.ok(
      branch.includes("{ctx.ageSettings(ctx.run !== null || ctx.loopOpen)}"),
      "the settings flow renders in this branch",
    );
    assert.ok(ageHost.includes("<AgeProfileSettings"), "the host builds the settings element");
    assert.ok(ageHost.includes("onClose={closeAgeSettings}"), "with the host's own close (focus return)");
    assert.ok(ageHost.includes("onToast={setAgeToast}"), "with the host's own toast");
    assert.ok(
      // TD-06.4: the branch feeds the shell frame's inert flag; the
      // single return renders the inert wrapper around the shell main.
      branch.includes("frame.inert = ctx.ageSettingsOpen || ctx.ageAsk !== null || undefined;"),
      "the picker goes inert behind it (and behind the ask-first picker)",
    );
  });
});

describe("resume control on the Why Learn screens (defect 2, amendment; Slice 3 supersession)", () => {
  it("one GeoDetective tap-in is shared by the Home resume chip and the shelf card", () => {
    assert.ok(
      runFlow.includes("const openGeoDetective = useCallback((): boolean => {"),
      "the shared tap-in exists",
    );
    const start = runFlow.indexOf("const openGeoDetective = useCallback(");
    const body = runFlow.slice(start, runFlow.indexOf("}, [ageBand]);", start));
    assert.ok(
      body.includes('if (isLoopLocked(ageBand, "geodetective")) return false;'),
      "the band lock guard is the card's own",
    );
    assert.ok(body.includes("writeLoopOpen(true);"), "it records the open flag, as the card's tap did");
    assert.ok(body.includes("setLoopOpen(true);"), "it opens the loop, as the card's tap did");
    assert.ok(
      frameHome.includes('const onLoop = ctx.withCardTap("mystery", () => {'),
      "the shared handler routes to the shared tap-in (no second implementation)",
    );
    const loopStart = frameHome.indexOf('const onLoop = ctx.withCardTap("mystery"');
    const loopHandler = frameHome.slice(loopStart, frameHome.indexOf("  });", loopStart));
    assert.ok(loopHandler.includes("ctx.openGeoDetective();"), "the card's tap-in is the shared one");
    assert.ok(
      loopHandler.includes("ctx.askAgeFirst(() => {") &&
        !loopHandler.includes("peekLoopProgress"),
      "ask-first: every case start asks first when no band is set, fresh deals included",
    );
  });

  it("the subjects branch offers no resume at all (Slice 3, Q3)", () => {
    const branch = subjectsBranch(frameSessions);
    assert.ok(!branch.includes("onResumeCase"), "no detective tap-in reaches the subjects screens");
    assert.ok(!branch.includes("loopInProgress"), "the subjects branch no longer reads the loop store for an offer");
  });

  it("neither the case nor the picker renders the detective resume (Slice 3, Q3)", () => {
    assert.ok(!subjectCase.includes("resume-case-button"), "no resume control in the case header");
    assert.ok(!subjectCase.includes("onResumeCase"), "the case takes no detective tap-in");
    assert.ok(!subjectPicker.includes("resume-case-button"), "no resume control in the picker header");
    assert.ok(!subjectPicker.includes("onResumeCase"), "the picker takes no detective tap-in");
  });

  it("every subject case config is in place; the picker forwards Save and exit", () => {
    const configs = [
      "../math/case-config.tsx",
      "../physics/case-config.tsx",
      "../chemistry/case-config.tsx",
      "../general-knowledge/case-config.tsx",
      "../social-studies/case-config.tsx",
      "../journals/case-config.tsx",
    ];
    for (const rel of configs) {
      const src = read(rel);
      assert.ok(src.includes("export default"), `${rel} default-exports its config`);
    }
    assert.ok(
      subjectPicker.includes("onSaveAndExit={() => setOpened(null)}"),
      "picker forwards its own picker-return to the case",
    );
  });
});
