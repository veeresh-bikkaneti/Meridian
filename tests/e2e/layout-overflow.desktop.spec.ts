import { expect, test, type Page } from "playwright/test";
import { serveBuiltArtifact, APP_NO_IDLE, openMapGames } from "./helpers";

/**
 * Layout overflow + first-visit sheet fit (fix/mobile-header-overflow,
 * PR 1 of the 2026-11-17 fix brief). Three regressions, one spec:
 *
 * 1. The shared header scrolled sideways on phones: the actions row
 *    (Join pill + Menu button) cannot shrink, so at 320px the page
 *    was 411px wide and the Menu button sat off-screen. Below the
 *    small breakpoint the Join pill now lives in the menu panel.
 * 2. The first-visit read-aloud sheet was clipped: hard-coded top
 *    offsets and a full-width class made it 411px wide at 390px and
 *    cut its last option off at 320x568. It now hangs from the
 *    --header-height token, inside the gutters, with a max height
 *    and its own scroll.
 * 3. The sheet (overlay layer) painted over the open mobile menu.
 *    The z-layer tokens put the open menu above the sheet.
 *
 * Every assertion here fails on main (4c3d84c8) and passes on the
 * branch; the revert check is recorded in the PR body.
 *
 * Extended (fix/geo-endgame-overflow): GeoDetective and the Why Learn
 * picker join the overflow contract. GeoDetective's header cluster
 * (case readout + mute + End game) could not shrink, so at 320px the
 * page was 338px wide and End game ran off-screen; the shell header's
 * gaps and the exit pill's padding now shrink below --bp-sm. The
 * sheet also pins the --header-height/--sheet-offset split: hung
 * from the real 84px header, the sheet's whole content fits 320x568
 * with no inner scroll.
 *
 * Extended (PT-2): the section back link joins both game headers,
 * which pushed GeoDetective back to 349px at 320 and clipped Cold
 * Trail's End game at ~331. Under 360px the back link is icon-only
 * and End game carries the short "End" label (accessible names
 * unchanged, 44px targets kept); Cold Trail joins the contract,
 * and header tap targets must not intersect at 360/390.
 */

test.beforeEach(async ({ context }) => {
  await serveBuiltArtifact(context);
});

/** Wait until the header's box stops moving after a viewport change
 *  (the grownups spec's settle rule: never measure mid-layout).
 *  Boot paints the splash twice for a moment (the route fallback and
 *  the game's ready gate). Both carry a header now, so wait until
 *  one header remains before reading its box. */
async function waitForHeaderSettled(page: Page) {
  const header = page.locator("header.site-header");
  await expect(header).toHaveCount(1);
  let last = "";
  await expect
    .poll(
      async () => {
        const box = await header.boundingBox();
        const key = box ? `${box.x},${box.y},${box.width},${box.height}` : "none";
        const stable = key === last;
        last = key;
        return stable;
      },
      { timeout: 10_000 },
    )
    .toBe(true);
}

/** Answer the first-visit queue the way a player does, so the header
 *  can be measured at rest: invite "Not now", then the read-aloud
 *  sheet's "Never". Mirrors the grownups spec's pattern. */
async function dismissFirstVisitQueue(page: Page) {
  const notNow = page.getByRole("button", { name: "Not now" });
  if ((await notNow.count()) > 0) {
    await notNow.click();
  }
  const sheet = page.getByTestId("first-visit-queue");
  if (
    (await sheet.count()) > 0 &&
    (await sheet.getAttribute("data-prompt-id")) === "read-aloud-sheet"
  ) {
    await sheet.getByRole("button", { name: /Never/ }).click();
    await expect(page.locator('[data-prompt-id="read-aloud-sheet"]')).toHaveCount(0);
  }
}

const VIEWPORTS = [
  [320, 568],
  [390, 844],
  [768, 1024],
  [1280, 800],
  [1920, 1080],
] as const;

test("no horizontal overflow; every header control inside the viewport", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto(APP_NO_IDLE);
  await expect(page.locator("header.site-header")).toHaveCount(1);
  await dismissFirstVisitQueue(page);

  for (const [w, h] of VIEWPORTS) {
    await page.setViewportSize({ width: w, height: h });
    await page.evaluate(() => window.scrollTo(0, 0));
    await waitForHeaderSettled(page);

    const widths = await page.evaluate(() => ({
      scroll: document.documentElement.scrollWidth,
      inner: window.innerWidth,
    }));
    expect(widths.scroll, `${w}x${h} scrollWidth`).toBe(widths.inner);

    const controls = page.locator("header.site-header button:visible, header.site-header a:visible");
    const count = await controls.count();
    expect(count, `${w}x${h} header controls found`).toBeGreaterThan(0);
    for (let i = 0; i < count; i++) {
      const box = (await controls.nth(i).boundingBox())!;
      expect(box.x, `${w}x${h} control #${i} left edge`).toBeGreaterThanOrEqual(0);
      expect(box.x + box.width, `${w}x${h} control #${i} right edge`).toBeLessThanOrEqual(w + 0.5);
    }

    // The Join pill's home: on the actions row at every width
    // (owner ruling 2026-11-28 — the compact pill stays in the bar
    // next to the Menu button; it is never moved into the menu
    // panel). Below --bp-sm it shows the short "Join" label; at
    // and above it the full "JOIN THE JOURNEY".
    const joinInRow = page.locator(".site-header-actions").getByRole("button", { name: /Join/i });
    await expect(joinInRow, `${w}x${h} Join on the actions row`).toBeVisible();
    if (w < 640) {
      await page.locator(".site-header-menu-button").click();
      const joinInPanel = page.locator(".site-header-panel").getByRole("button", { name: /Join/i });
      await expect(joinInPanel, `${w}x${h} Join NOT in the menu panel`).toHaveCount(0);
      await page.locator(".site-header-menu-button").click();
      await expect(page.locator(".site-header-panel")).toHaveCount(0);
    }
  }
});

/** Settle the inline nav at the current viewport. A viewport change
 *  can leave a not-yet-re-probed state that reads "stable" for a
 *  frame, so the nav signature (collapse, compact, display, row width,
 *  nav box, link edges) must read the same twice in a row — the
 *  #650 consistency rule. The timeout is expected on a broken build,
 *  where the nav never settles; it falls through so the geometry
 *  assertions name the overlap with the measured numbers. */
async function waitForNavSettled(page: Page) {
  let last = "";
  try {
    await expect
      .poll(
        async () => {
          const sig = await page.evaluate(() => {
            const h = document.querySelector("header.site-header")!;
            const row = h.querySelector(".site-header-row")!;
            const nav = row.querySelector<HTMLElement>(":scope > nav.site-header-nav");
            const edges = nav
              ? [...nav.querySelectorAll(".site-header-nav-link")]
                  .map((el) => Math.round(el.getBoundingClientRect().right))
                  .join(",")
              : "";
            return [
              h.getAttribute("data-nav-collapsed"),
              h.getAttribute("data-nav-compact"),
              nav ? getComputedStyle(nav).display : "none",
              row.clientWidth,
              Math.round(nav?.getBoundingClientRect().width ?? 0),
              edges,
            ].join("|");
          });
          const same = sig === last;
          last = sig;
          return same;
        },
        { timeout: 10_000 },
      )
      .toBe(true);
  } catch {
    // Expected on a broken build (the nav never settles): fall
    // through so the geometry assertions name the overlap.
  }
}

/** ResizeObserver loop complaints seen during the spec. */
function watchResizeLoops(page: Page): string[] {
  const seen: string[] = [];
  page.on("console", (m) => {
    if (m.type() === "error" && /ResizeObserver loop/.test(m.text())) seen.push(m.text());
  });
  page.on("pageerror", (e) => {
    if (/ResizeObserver loop/.test(e.message)) seen.push(e.message);
  });
  return seen;
}

const PANEL_LABELS = ["PLAY", "JOURNAL", "ABOUT", "GROWN-UPS"];

/** Every label is reachable from the open menu panel (FW-09.9:
 *  PLAY and GROWN-UPS are tap-open disclosures). */
async function expectPanelLabels(page: Page, tag: string) {
  const panel = page.locator(".site-header-panel");
  await expect(panel, `${tag} menu panel`).toBeVisible();
  for (const label of PANEL_LABELS) {
    await expect(
      panel.locator("button:visible, a:visible").filter({ hasText: label }).first(),
      `${tag} "${label}" reachable in the panel`,
    ).toBeVisible();
  }
}

/** Narrows the bar itself so the row no longer fits at any compact
 *  spacing. Since #756 the bar breaks out of the page column to one
 *  geometry on every page, so narrowing the column must NOT fold
 *  the nav (owner consistency spec) — B pins that negative first,
 *  then narrows the bar to prove the fold still bites. */
const NARROW_HOME = ".atlas-home { max-width: 680px !important; }";
const NARROW_BAR = ".site-header { width: 680px !important; }";

test.describe("Home nav fit ladder (fix/header-nav-wide-inline)", () => {
  test("A: inline at the capped row at 1280/1366/1600/1920/2400, compact from 1365", async ({ page }) => {
    test.setTimeout(180_000);
    const loops = watchResizeLoops(page);
    await page.emulateMedia({ reducedMotion: "reduce" });
    await page.goto(APP_NO_IDLE);
    await expect(page.locator("header.site-header")).toHaveCount(1);
    await dismissFirstVisitQueue(page);

    const header = page.locator("header.site-header");
    const inlineNav = page.locator(".site-header-row > nav.site-header-nav");
    const menuButton = page.locator(".site-header-menu-button");
    const actions = page.locator(".site-header-actions");

    for (const w of [1280, 1366, 1600, 1920, 2400]) {
      await page.setViewportSize({ width: w, height: 900 });
      await page.evaluate(() => window.scrollTo(0, 0));
      await waitForHeaderSettled(page);
      await waitForNavSettled(page);

      await expect(header, `${w} not collapsed`).not.toHaveAttribute("data-nav-collapsed");
      await expect(inlineNav, `${w} inline nav visible`).toBeVisible();
      await expect(inlineNav.locator(".site-header-nav-link"), `${w} four inline links`).toHaveCount(4);
      await expect(menuButton, `${w} Menu button not visible`).toBeHidden();
      await expect(actions.getByRole("button", { name: /Join/i }), `${w} Join on the actions row`).toBeVisible();

      const geo = await page.evaluate(() => {
        const nav = document.querySelector(".site-header-row > nav.site-header-nav")!;
        const act = document.querySelector(".site-header-actions")!.getBoundingClientRect();
        const navBox = nav.getBoundingClientRect();
        return {
          actionsLeft: act.left,
          actionsCy: act.top + act.height / 2,
          navRight: navBox.right,
          navCy: navBox.top + navBox.height / 2,
          links: [...nav.querySelectorAll(".site-header-nav-link")].map((el) => ({
            right: el.getBoundingClientRect().right,
            label: el.textContent ?? "",
          })),
        };
      });
      // One row first: a wrapped row fails the centre check before any edge.
      expect(Math.abs(geo.navCy - geo.actionsCy), `${w} nav/actions on one row`).toBeLessThanOrEqual(2);
      expect(geo.navRight, `${w} nav right edge vs actions left ${Math.round(geo.actionsLeft)}`).toBeLessThanOrEqual(
        geo.actionsLeft + 1,
      );
      for (const link of geo.links) {
        expect(
          link.right,
          `${w} "${link.label}" right edge vs actions left ${Math.round(geo.actionsLeft)}`,
        ).toBeLessThanOrEqual(geo.actionsLeft + 1);
      }
    }
    expect(loops, "ResizeObserver loop errors during A").toEqual([]);
  });

  test("B: folds only when it truly cannot fit (819 menu; 1920 narrowed column stays inline, narrowed bar folds)", async ({ page }) => {
    test.setTimeout(120_000);
    const loops = watchResizeLoops(page);
    await page.emulateMedia({ reducedMotion: "reduce" });
    await page.goto(APP_NO_IDLE);
    await expect(page.locator("header.site-header")).toHaveCount(1);
    await dismissFirstVisitQueue(page);

    const header = page.locator("header.site-header");
    const inlineNav = page.locator(".site-header-row > nav.site-header-nav");
    const menuButton = page.locator(".site-header-menu-button");
    const panel = page.locator(".site-header-panel");

    // 819px: below the band the Menu button owns the nav, as before.
    await page.setViewportSize({ width: 819, height: 900 });
    await page.evaluate(() => window.scrollTo(0, 0));
    await waitForHeaderSettled(page);
    await waitForNavSettled(page);
    await expect(inlineNav, "819 inline row hidden").toBeHidden();
    await expect(menuButton, "819 Menu visible").toBeVisible();
    await menuButton.click();
    await expectPanelLabels(page, "819");
    await menuButton.click();
    await expect(panel).toHaveCount(0);

    // 1920 with the column narrowed: the bar keeps its one geometry
    // (#756), so the nav stays inline — a narrow page column never
    // folds or moves the navbar. Then narrow the bar itself: the
    // row cannot fit even compact, so it collapses behind Menu and
    // every label is in the panel.
    await page.setViewportSize({ width: 1920, height: 900 });
    await page.evaluate(() => window.scrollTo(0, 0));
    await waitForHeaderSettled(page);
    await waitForNavSettled(page);
    const narrowColumn = await page.addStyleTag({ content: NARROW_HOME });
    await waitForNavSettled(page);
    await expect(header, "1920 narrowed column: not collapsed").not.toHaveAttribute("data-nav-collapsed");
    await expect(inlineNav, "1920 narrowed column: inline nav visible").toBeVisible();
    await narrowColumn.evaluate((el) => el.remove());
    const narrow = await page.addStyleTag({ content: NARROW_BAR });
    await waitForNavSettled(page);
    await expect(header, "1920 narrowed collapsed").toHaveAttribute("data-nav-collapsed", "true");
    await expect(menuButton, "1920 narrowed Menu visible").toBeVisible();
    await menuButton.click();
    await expectPanelLabels(page, "1920 narrowed");
    await menuButton.click();
    await expect(panel).toHaveCount(0);
    await narrow.evaluate((el) => el.remove());

    expect(loops, "ResizeObserver loop errors during B").toEqual([]);
  });

  test("C: unfolding with no window resize closes the menu; re-folding leaves it closed", async ({ page }) => {
    test.setTimeout(120_000);
    const loops = watchResizeLoops(page);
    await page.emulateMedia({ reducedMotion: "reduce" });
    await page.goto(APP_NO_IDLE);
    await expect(page.locator("header.site-header")).toHaveCount(1);
    await dismissFirstVisitQueue(page);

    const header = page.locator("header.site-header");
    const inlineNav = page.locator(".site-header-row > nav.site-header-nav");
    const menuButton = page.locator(".site-header-menu-button");
    const panel = page.locator(".site-header-panel");

    await page.setViewportSize({ width: 1920, height: 900 });
    await page.evaluate(() => window.scrollTo(0, 0));
    await waitForHeaderSettled(page);
    await waitForNavSettled(page);
    const narrow = await page.addStyleTag({ content: NARROW_BAR });
    await waitForNavSettled(page);
    await expect(header).toHaveAttribute("data-nav-collapsed", "true");
    await menuButton.click();
    await expect(panel, "menu open while collapsed").toBeVisible();
    await expect(header).toHaveAttribute("data-menu-open", "true");

    // Widen the column back by removing the injected style. No
    // setViewportSize: only the row's width changes.
    await narrow.evaluate((el) => el.remove());
    await waitForNavSettled(page);
    await expect(header, "unfolded: data-nav-collapsed absent").not.toHaveAttribute("data-nav-collapsed");
    const links = inlineNav.locator(".site-header-nav-link");
    await expect(links, "unfolded: four inline links").toHaveCount(4);
    for (let i = 0; i < 4; i++) {
      await expect(links.nth(i), `unfolded: inline link #${i} visible`).toBeVisible();
    }
    await expect(header, "unfolded: menu closed").toHaveAttribute("data-menu-open", "false");
    await expect(panel, "unfolded: panel gone").toHaveCount(0);

    // Re-fold: the nav collapses again, with the panel still closed.
    const again = await page.addStyleTag({ content: NARROW_BAR });
    await waitForNavSettled(page);
    await expect(header, "re-folded: collapsed").toHaveAttribute("data-nav-collapsed", "true");
    await expect(header, "re-folded: menu still closed").toHaveAttribute("data-menu-open", "false");
    await expect(panel, "re-folded: panel closed").toHaveCount(0);
    await again.evaluate((el) => el.remove());

    expect(loops, "ResizeObserver loop errors during C").toEqual([]);
  });

  test("D: no oscillation at 1920 at rest (zero compact/collapse flips over 2000 ms)", async ({ page }) => {
    test.setTimeout(120_000);
    const loops = watchResizeLoops(page);
    await page.emulateMedia({ reducedMotion: "reduce" });
    await page.goto(APP_NO_IDLE);
    await expect(page.locator("header.site-header")).toHaveCount(1);
    await dismissFirstVisitQueue(page);

    await page.setViewportSize({ width: 1920, height: 900 });
    await page.evaluate(() => window.scrollTo(0, 0));
    await waitForHeaderSettled(page);
    await waitForNavSettled(page);

    await page.evaluate(() => {
      const h = document.querySelector("header.site-header")!;
      const w = window as unknown as { __navFlips: number; __navObs: MutationObserver };
      w.__navFlips = 0;
      w.__navObs = new MutationObserver((records) => {
        for (const r of records) {
          if (r.attributeName === "data-nav-compact" || r.attributeName === "data-nav-collapsed") w.__navFlips += 1;
        }
      });
      w.__navObs.observe(h, { attributes: true, attributeFilter: ["data-nav-compact", "data-nav-collapsed"] });
    });
    await page.waitForTimeout(2000);
    const flips = await page.evaluate(() => {
      const w = window as unknown as { __navFlips: number; __navObs: MutationObserver };
      w.__navObs.disconnect();
      return w.__navFlips;
    });
    expect(flips, "data-nav-compact / data-nav-collapsed changes over 2000 ms at rest").toBe(0);
    expect(loops, "ResizeObserver loop errors during D").toEqual([]);
  });
});

test("first-visit read-aloud sheet fits 320x568; every option reachable", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.setViewportSize({ width: 320, height: 568 });
  await page.goto(APP_NO_IDLE);

  const queue = page.getByTestId("first-visit-queue");
  await expect(queue).toBeVisible();
  if ((await queue.getAttribute("data-prompt-id")) === "tour-invite") {
    await queue.getByRole("button", { name: "Not now" }).click();
  }
  await expect(queue).toHaveAttribute("data-prompt-id", "read-aloud-sheet");

  // Q1 contract holds while the sheet is up: the header never moves.
  const headerBox = (await page.locator("header.site-header").boundingBox())!;
  expect(headerBox.y, "header top with sheet pending").toBeLessThanOrEqual(40);

  // The --sheet-offset split: hung from the real header, the sheet's
  // whole content fits this viewport — no inner scroll needed (on the
  // conflated 19rem token its scrollHeight was 363 against a 248 box).
  const sheetScroll = await queue.evaluate((el) => ({
    scrollH: el.scrollHeight,
    clientH: el.clientHeight,
  }));
  expect(
    sheetScroll.scrollH,
    `sheet fits without inner scroll (scrollHeight ${sheetScroll.scrollH} vs clientHeight ${sheetScroll.clientH})`,
  ).toBeLessThanOrEqual(sheetScroll.clientH + 1);

  const sheetBox = (await queue.boundingBox())!;
  expect(sheetBox.x, "sheet left edge").toBeGreaterThanOrEqual(0);
  expect(sheetBox.x + sheetBox.width, "sheet right edge").toBeLessThanOrEqual(320 + 0.5);
  expect(sheetBox.y, "sheet top").toBeGreaterThanOrEqual(0);
  expect(sheetBox.y + sheetBox.height, "sheet bottom").toBeLessThanOrEqual(568 + 0.5);

  // Every option is reachable inside the sheet's own scroll and
  // tappable — the last one was cut off on main.
  const options = queue.getByRole("button");
  const count = await options.count();
  expect(count, "read-aloud options found").toBeGreaterThanOrEqual(3);
  for (let i = 0; i < count; i++) {
    const option = options.nth(i);
    await option.scrollIntoViewIfNeeded();
    const box = (await option.boundingBox())!;
    expect(box.x, `option #${i} left edge`).toBeGreaterThanOrEqual(0);
    expect(box.x + box.width, `option #${i} right edge`).toBeLessThanOrEqual(320 + 0.5);
    expect(box.y, `option #${i} top`).toBeGreaterThanOrEqual(0);
    expect(box.y + box.height, `option #${i} bottom`).toBeLessThanOrEqual(568 + 0.5);
  }
  // A real tap on the last option answers the sheet.
  await options.nth(count - 1).click();
  await expect(page.locator('[data-prompt-id="read-aloud-sheet"]')).toHaveCount(0);
});

/** The overflow contract on a screen: the page never scrolls
 *  sideways, and every visible header control sits inside the
 *  viewport. Returns the measured widths for the caller's message. */
async function expectNoOverflow(page: Page, label: string, w: number) {
  const widths = await page.evaluate(() => ({
    scroll: document.documentElement.scrollWidth,
    inner: window.innerWidth,
  }));
  expect(widths.scroll, `${label} scrollWidth`).toBe(widths.inner);
  const controls = page.locator("header.site-header button:visible, header.site-header a:visible");
  const count = await controls.count();
  expect(count, `${label} header controls found`).toBeGreaterThan(0);
  for (let i = 0; i < count; i++) {
    const box = (await controls.nth(i).boundingBox())!;
    expect(box.x, `${label} control #${i} left edge`).toBeGreaterThanOrEqual(0);
    expect(box.x + box.width, `${label} control #${i} right edge`).toBeLessThanOrEqual(w + 0.5);
  }
}

/** Header tap targets never overlap each other and keep the 44px
 *  floor (PT-2): component QA is blind to composition bugs, so the
 *  boxes themselves are asserted, pairwise. */
async function expectHeaderTargets(page: Page, label: string) {
  const controls = page.locator("header.site-header button:visible, header.site-header a:visible");
  const count = await controls.count();
  const boxes = [];
  for (let i = 0; i < count; i++) {
    const box = (await controls.nth(i).boundingBox())!;
    expect(box.width, `${label} control #${i} tap width`).toBeGreaterThanOrEqual(44);
    expect(box.height, `${label} control #${i} tap height`).toBeGreaterThanOrEqual(44);
    boxes.push(box);
  }
  for (let i = 0; i < boxes.length; i++) {
    for (let j = i + 1; j < boxes.length; j++) {
      const a = boxes[i];
      const b = boxes[j];
      const overlapX = Math.min(a.x + a.width, b.x + b.width) - Math.max(a.x, b.x);
      const overlapY = Math.min(a.y + a.height, b.y + b.height) - Math.max(a.y, b.y);
      expect(
        overlapX <= 0.5 || overlapY <= 0.5,
        `${label} controls #${i} and #${j} must not intersect`,
      ).toBe(true);
    }
  }
}

test("GeoDetective: no horizontal overflow at five viewports; End game fits 320", async ({ page }) => {
  test.setTimeout(240_000);
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto(APP_NO_IDLE);
  await expect(page.locator("header.site-header")).toHaveCount(1);
  await dismissFirstVisitQueue(page);

  await openMapGames(page);
  await page.getByRole("button", { name: "GeoDetective: Solve a mystery" }).click();
  // FW-09.13: a fresh deal asks age first too — no band is set on
  // this profile, so the picker answers before any case deals
  // (never silently at the default band). Pick 10-18 (card order
  // 7-10 / 10-18 / 18+, the ask-age-first spec's pattern), save,
  // and the tap-in continues into the game.
  const agePicker = page.getByTestId("age-picker");
  await expect(agePicker).toBeVisible({ timeout: 45_000 });
  await expect(page.getByTestId("loop-screen")).toHaveCount(0);
  await agePicker.locator(".agep-card").nth(1).click();
  await page.getByTestId("agep-save").click();
  await expect(agePicker).toHaveCount(0);
  await expect(page.getByTestId("loop-screen")).toBeVisible({ timeout: 45_000 });
  await expect(page.getByTestId("end-game-button")).toBeVisible({ timeout: 45_000 });

  for (const [w, h] of VIEWPORTS) {
    await page.setViewportSize({ width: w, height: h });
    await page.evaluate(() => window.scrollTo(0, 0));
    await waitForHeaderSettled(page);
    await expectNoOverflow(page, `GeoDetective ${w}x${h}`, w);
    if (w === 320) {
      const end = (await page.getByTestId("end-game-button").boundingBox())!;
      expect(end.x + end.width, "End game right edge at 320").toBeLessThanOrEqual(320.5);
      expect(end.height, "End game hit height at 320").toBeGreaterThanOrEqual(44);
      // PT-2: the back link is icon-only here; its name and the
      // End game name survive, and both targets keep 44px.
      await expect(page.getByRole("link", { name: "Map Games" })).toBeVisible();
      await expect(page.getByRole("button", { name: "End game", exact: true })).toBeVisible();
      await expectHeaderTargets(page, "GeoDetective 320");
    }
    if (w === 390) await expectHeaderTargets(page, "GeoDetective 390");
  }
  await page.setViewportSize({ width: 360, height: 640 });
  await page.evaluate(() => window.scrollTo(0, 0));
  await waitForHeaderSettled(page);
  await expectNoOverflow(page, "GeoDetective 360x640", 360);
  await expectHeaderTargets(page, "GeoDetective 360");
});

test("Cold Trail: no horizontal overflow at five viewports; End game fits 320", async ({ page }) => {
  test.setTimeout(240_000);
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto(APP_NO_IDLE);
  await expect(page.locator("header.site-header")).toHaveCount(1);
  await dismissFirstVisitQueue(page);

  await openMapGames(page);
  await page.getByRole("button", { name: "Cold Trail: Start the trail" }).click();
  await expect(page.getByTestId("coldtrail-screen")).toBeVisible({ timeout: 30_000 });
  await expect(page.getByTestId("coldtrail-end-game-button")).toBeVisible({ timeout: 30_000 });

  for (const [w, h] of VIEWPORTS) {
    await page.setViewportSize({ width: w, height: h });
    await page.evaluate(() => window.scrollTo(0, 0));
    await waitForHeaderSettled(page);
    await expectNoOverflow(page, `Cold Trail ${w}x${h}`, w);
    if (w === 320) {
      const end = (await page.getByTestId("coldtrail-end-game-button").boundingBox())!;
      expect(end.x + end.width, "Cold Trail End game right edge at 320").toBeLessThanOrEqual(320.5);
      expect(end.height, "Cold Trail End game hit height at 320").toBeGreaterThanOrEqual(44);
      await expect(page.getByRole("link", { name: "Map Games" })).toBeVisible();
      await expect(page.getByRole("button", { name: "End game", exact: true })).toBeVisible();
      await expectHeaderTargets(page, "Cold Trail 320");
    }
    if (w === 390) await expectHeaderTargets(page, "Cold Trail 390");
  }
  await page.setViewportSize({ width: 360, height: 640 });
  await page.evaluate(() => window.scrollTo(0, 0));
  await waitForHeaderSettled(page);
  await expectNoOverflow(page, "Cold Trail 360x640", 360);
  await expectHeaderTargets(page, "Cold Trail 360");
});

test("Why Learn picker: no horizontal overflow at five viewports", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto(APP_NO_IDLE);
  await expect(page.locator("header.site-header")).toHaveCount(1);
  await dismissFirstVisitQueue(page);

  await page.getByRole("button", { name: "Why Do We Learn This?: Start exploring" }).click();
  await expect(page.getByTestId("subject-picker")).toBeVisible({ timeout: 30_000 });

  for (const [w, h] of VIEWPORTS) {
    await page.setViewportSize({ width: w, height: h });
    await page.evaluate(() => window.scrollTo(0, 0));
    await page.waitForTimeout(250);
    const widths = await page.evaluate(() => ({
      scroll: document.documentElement.scrollWidth,
      inner: window.innerWidth,
    }));
    expect(widths.scroll, `picker ${w}x${h} scrollWidth`).toBe(widths.inner);
  }
});

test("open menu paints above the first-visit sheet at 390", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto(APP_NO_IDLE);

  const queue = page.getByTestId("first-visit-queue");
  await expect(queue).toBeVisible();

  await page.locator(".site-header-menu-button").click();
  const panel = page.locator(".site-header-panel");
  await expect(panel).toBeVisible();

  // Every menu item's centre must hit-test to the panel itself —
  // on main the sheet covered items before the menu layer fix.
  const items = panel.locator("button:visible, a:visible");
  const count = await items.count();
  expect(count, "menu items found").toBeGreaterThanOrEqual(4);
  for (let i = 0; i < count; i++) {
    const box = (await items.nth(i).boundingBox())!;
    const cx = box.x + box.width / 2;
    const cy = box.y + box.height / 2;
    const hit = await page.evaluate(
      ([x, y]) => {
        const el = document.elementFromPoint(x, y);
        const panelEl = document.querySelector(".site-header-panel");
        return !!el && !!panelEl && (el === panelEl || panelEl.contains(el));
      },
      [cx, cy],
    );
    expect(hit, `menu item #${i} centre hit-tests to the panel`).toBe(true);
  }
});
