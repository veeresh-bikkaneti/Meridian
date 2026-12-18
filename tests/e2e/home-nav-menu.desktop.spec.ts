import { test, expect, type Page } from "playwright/test";
import { readFileSync } from "node:fs";
import { serveBuiltArtifact } from "./helpers";

/**
 * The one navbar (#756, owner-approved overlay mockup 2026-12-18).
 * Negative first — what must NEVER happen:
 * - hover opens a panel;
 * - opening/switching/closing a panel moves the hero (overlay, not
 *   in-flow; this replaces the FW-09.9 pin that asserted the heading
 *   was pushed down);
 * - switching GROWN-UPS -> PLAY (or back) leaks an offset or inline
 *   style into the other panel (the marginLeft bug);
 * - a destination is dead (#map-games) or differs by page;
 * - outside click / Escape leaves a panel open, or Escape drops
 *   focus to <body>;
 * - resize while open strands the panel off-container.
 * Then: tiles reach their game in one tap, on Home and on default
 * pages alike, at 1280 and 390.
 */

test.setTimeout(240_000);
const APP_URL = "http://127.0.0.1:4123/Meridian/?idle-ms=3600000";

test.beforeEach(async ({ context }) => {
  await serveBuiltArtifact(context);
  // Direct navigation to a client route needs the shell document
  // (the board spec's pattern): the artifact has no board/ file.
  const shell = readFileSync("dist/client/_shell.html");
  for (const pattern of ["**/Meridian/board*", "**/Meridian/kanban*", "**/Meridian/credits*", "**/Meridian/privacy*", "**/Meridian/flags*"]) {
    await context.route(pattern, async (route) => {
      if (route.request().isNavigationRequest()) {
        return route.fulfill({ status: 200, body: shell, contentType: "text/html; charset=utf-8" });
      }
      return route.fallback();
    });
  }
});

async function openHome(page: Page) {
  await page.goto(APP_URL);
  await expect(page.getByTestId("home-heading")).toBeVisible({ timeout: 30_000 });
  // The hero rises in on load (transform); zero-movement assertions
  // measure only after it settles, or the rise itself reads as a move.
  await expect
    .poll(
      async () => {
        const a = await headingY(page);
        await page.waitForTimeout(200);
        return Math.abs((await headingY(page)) - a);
      },
      { timeout: 15_000 },
    )
    .toBeLessThan(0.01);
}

async function headingY(page: Page): Promise<number> {
  return (await page.getByTestId("home-heading").boundingBox())!.y;
}

test("hover never opens PLAY; tap overlays with zero hero movement; Escape returns focus", async ({ page }) => {
  await page.setViewportSize({ width: 1280, height: 800 });
  await openHome(page);
  const play = page.getByTestId("nav-play-button").filter({ visible: true });
  await play.hover();
  await page.waitForTimeout(600);
  await expect(page.getByTestId("nav-panel-play")).toHaveCount(0);

  const before = await headingY(page);
  await play.click();
  const panel = page.getByTestId("nav-panel-play");
  await expect(panel).toBeVisible();
  await expect(play).toHaveAttribute("aria-expanded", "true");
  await expect(play).toHaveAttribute("aria-controls", "nav-panel-play");
  expect(await headingY(page)).toBe(before);
  const header = (await page.locator("header.site-header").boundingBox())!;
  const panelBox = (await panel.boundingBox())!;
  expect(Math.abs(panelBox.x - header.x)).toBeLessThanOrEqual(1);
  expect(Math.abs(panelBox.width - header.width)).toBeLessThanOrEqual(1);
  expect(panelBox.y).toBeGreaterThanOrEqual(header.y + header.height);
  await expect(panel.getByText("Mental Math")).toHaveCount(0);
  await expect(panel.getByText("Water", { exact: true })).toHaveCount(0);
  for (const id of ["expeditions", "geodetective", "cold-trail", "capitals-flags", "review-misses"]) {
    await expect(page.getByTestId(`nav-tile-${id}`)).toBeVisible();
  }
  await page.keyboard.press("Escape");
  await expect(panel).toHaveCount(0);
  await expect(play).toBeFocused();
  expect(await headingY(page)).toBe(before);
});

test("switch both orders: no offset or inline-style leak, hero never moves", async ({ page }) => {
  await page.setViewportSize({ width: 1280, height: 800 });
  await openHome(page);
  const before = await headingY(page);
  const header = (await page.locator("header.site-header").boundingBox())!;
  const play = page.getByTestId("nav-play-button").filter({ visible: true });
  const grownups = page.getByTestId("nav-grownups-button").filter({ visible: true });

  // The P0-1 order: GROWN-UPS first, then PLAY.
  await grownups.click();
  const grownPanel = page.getByTestId("nav-panel-grownups");
  await expect(grownPanel).toBeVisible();
  const grownBox = (await grownPanel.boundingBox())!;
  expect(Math.abs(grownBox.x + grownBox.width - (header.x + header.width))).toBeLessThanOrEqual(1);
  expect(grownBox.x).toBeGreaterThanOrEqual(0);
  expect(await headingY(page)).toBe(before);

  await play.click();
  const playPanel = page.getByTestId("nav-panel-play");
  await expect(playPanel).toBeVisible();
  await expect(grownPanel).toHaveCount(0);
  const playBox = (await playPanel.boundingBox())!;
  expect(Math.abs(playBox.x - header.x)).toBeLessThanOrEqual(1);
  expect(Math.abs(playBox.width - header.width)).toBeLessThanOrEqual(1);
  expect(await playPanel.getAttribute("style")).toBeNull();
  expect(await headingY(page)).toBe(before);
  await expect(play).toHaveAttribute("aria-expanded", "true");
  await expect(grownups).toHaveAttribute("aria-expanded", "false");

  // And back: PLAY -> GROWN-UPS.
  await grownups.click();
  await expect(grownPanel).toBeVisible();
  await expect(playPanel).toHaveCount(0);
  const grownBox2 = (await grownPanel.boundingBox())!;
  expect(Math.abs(grownBox2.x - grownBox.x)).toBeLessThanOrEqual(1);
  expect(await grownPanel.getAttribute("style")).toBeNull();
  expect(await headingY(page)).toBe(before);

  // Outside click closes.
  await page.mouse.click(40, 760);
  await expect(grownPanel).toHaveCount(0);
  expect(await headingY(page)).toBe(before);
});

test("keyboard only: Enter opens, Tab stays in the panel, Escape returns to the toggle", async ({ page }) => {
  await page.setViewportSize({ width: 1280, height: 800 });
  await openHome(page);
  const play = page.getByTestId("nav-play-button").filter({ visible: true });
  await play.focus();
  await page.keyboard.press("Enter");
  const panel = page.getByTestId("nav-panel-play");
  await expect(panel).toBeVisible();
  await expect(page.getByTestId("nav-tile-expeditions")).toBeFocused();
  await page.keyboard.press("Tab");
  await expect(page.getByTestId("nav-tile-geodetective")).toBeFocused();
  await page.keyboard.press("Shift+Tab");
  await expect(page.getByTestId("nav-tile-expeditions")).toBeFocused();
  await page.keyboard.press("Escape");
  await expect(panel).toHaveCount(0);
  await expect(play).toBeFocused();
});

test("resize while open: panel stays in the viewport, hero unmoved at the new width", async ({ page }) => {
  await page.setViewportSize({ width: 1280, height: 800 });
  await openHome(page);
  await page.getByTestId("nav-grownups-button").filter({ visible: true }).click();
  await expect(page.getByTestId("nav-panel-grownups")).toBeVisible();
  await page.setViewportSize({ width: 390, height: 844 });
  const panel = page.getByTestId("nav-panel-grownups");
  await expect(panel).toBeVisible();
  const box = (await panel.boundingBox())!;
  expect(box.x).toBeGreaterThanOrEqual(0);
  expect(box.x + box.width).toBeLessThanOrEqual(390);
  const openY = await headingY(page);
  await page.keyboard.press("Escape");
  await expect(panel).toHaveCount(0);
  expect(await headingY(page)).toBe(openY);
});

test("PLAY tiles reach their game in one tap: Cold Trail and a subject", async ({ page }) => {
  await openHome(page);
  await page.getByTestId("nav-play-button").filter({ visible: true }).click();
  await page.getByTestId("nav-tile-cold-trail").click();
  await expect.poll(() => page.url(), { timeout: 15_000 }).toContain("#coldtrail");
  await page.goBack();
  await expect(page.getByTestId("home-heading")).toBeVisible({ timeout: 30_000 });
  await page.getByTestId("nav-play-button").filter({ visible: true }).click();
  await page.getByTestId("nav-tile-subject-math").click();
  await expect.poll(() => page.url(), { timeout: 15_000 }).toContain("#why-learn");
});

test("GROWN-UPS panel: What's coming, Contact, Credits, Privacy, Get involved", async ({ page }) => {
  await openHome(page);
  await page.getByTestId("nav-grownups-button").filter({ visible: true }).click();
  await expect(page.getByTestId("nav-panel-grownups")).toBeVisible();
  for (const id of ["nav-board-link", "nav-contact-link", "nav-credits-link", "nav-privacy-link", "nav-get-involved"]) {
    await expect(page.getByTestId(id)).toBeVisible();
  }
  await page.getByTestId("nav-get-involved").click();
  await expect
    .poll(() => page.evaluate(() => document.activeElement?.id ?? null))
    .toBe("home-grownups");
  await page.evaluate(() => window.scrollTo(0, 0));
  await page.getByTestId("nav-grownups-button").filter({ visible: true }).click();
  await page.getByTestId("nav-contact-link").click();
  await expect(page).toHaveURL(/\/contact$/);
});

test("mobile: drawer overlays with zero movement; Menu -> PLAY -> Escape returns focus to Menu", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await openHome(page);
  const before = await headingY(page);
  await page.locator(".site-header-menu-button").click();
  await expect(page.getByTestId("nav-play-button").filter({ visible: true })).toBeVisible();
  expect(await headingY(page)).toBe(before);
  await page.getByTestId("nav-play-button").filter({ visible: true }).click();
  await expect(page.getByTestId("nav-panel-play")).toBeVisible();
  expect(await headingY(page)).toBe(before);
  await page.keyboard.press("Escape");
  await expect(page.getByTestId("nav-panel-play")).toHaveCount(0);
  await expect(page.locator(".site-header-menu-button")).toBeFocused();
  expect(await headingY(page)).toBe(before);
});

async function parityAt(page: Page, width: number) {
    await page.setViewportSize({ width, height: 844 });
    await page.goto("http://127.0.0.1:4123/Meridian/board?idle-ms=3600000");
    if (width < 820) await page.locator(".site-header-menu-button").click();
    for (const id of ["nav-play-button", "nav-journal-link", "nav-about-link", "nav-grownups-button", "nav-join"]) {
      await expect(page.getByTestId(id).filter({ visible: true }).first()).toBeVisible({ timeout: 30_000 });
    }
    await expect(page.getByTestId("nav-journal-link").filter({ visible: true }).first()).toHaveAttribute("href", /#home-journal$/);
    await expect(page.getByTestId("nav-about-link").filter({ visible: true }).first()).toHaveAttribute("href", /#home-about$/);
    await expect(page.getByTestId("nav-join").filter({ visible: true }).first()).toHaveAttribute("href", /#home-map-games$/);
    await page.getByTestId("nav-play-button").filter({ visible: true }).first().click();
    await expect(page.getByTestId("nav-panel-play")).toBeVisible();
    await expect(page.getByTestId("nav-tile-expeditions")).toHaveAttribute("href", /#home-map-games$/);
    await expect(page.getByTestId("nav-tile-geodetective")).toHaveAttribute("href", /#geodetective$/);
    await expect(page.getByTestId("nav-tile-cold-trail")).toHaveAttribute("href", /#coldtrail$/);
    await expect(page.getByTestId("nav-tile-subject-math")).toHaveAttribute("href", /#why-learn$/);
    await page.keyboard.press("Escape");
    await expect(page.getByTestId("nav-panel-play")).toHaveCount(0);
    if (width < 820) await page.locator(".site-header-menu-button").click();
    await page.getByTestId("nav-grownups-button").filter({ visible: true }).first().click();
    await expect(page.getByTestId("nav-panel-grownups")).toBeVisible();
    await page.getByTestId("nav-credits-link").click();
    await expect(page).toHaveURL(/\/credits$/);
    await expect(page.getByTestId("nav-panel-grownups")).toHaveCount(0);
}

test("parity: board carries the same nav, panels and destinations as Home at 1280", async ({ page }) => {
  await parityAt(page, 1280);
});

test("parity: kanban and the Map Games shelf carry the same nav", async ({ page }) => {
  await page.setViewportSize({ width: 1280, height: 800 });
  await page.goto("http://127.0.0.1:4123/Meridian/kanban?idle-ms=3600000");
  await expect(page.getByTestId("nav-play-button").filter({ visible: true }).first()).toBeVisible({ timeout: 30_000 });
  await openHome(page);
  await page.evaluate(() => { window.location.hash = "#map-games"; });
  await expect(page.getByTestId("map-games-shelf")).toBeVisible({ timeout: 30_000 });
  await expect(page.getByTestId("nav-play-button").filter({ visible: true }).first()).toBeVisible();
  await expect(page.getByTestId("shelf-back")).toHaveCount(0);
});

test("no nav label is clipped and no nav control drops under 44px at 1280, 768 or 390", async ({ page }) => {
  for (const width of [1280, 768, 390]) {
    await page.setViewportSize({ width, height: 844 });
    await openHome(page);
    if (width < 820) await page.locator(".site-header-menu-button").click();
    const clipped = await page.evaluate(() =>
      [...document.querySelectorAll<HTMLElement>(".site-header-nav-link")]
        .filter((el) => el.getClientRects().length > 0)
        .filter((el) => el.scrollWidth > el.clientWidth + 1)
        .map((el) => el.textContent?.trim()),
    );
    expect(clipped).toEqual([]);
    const short = await page.evaluate(() =>
      [...document.querySelectorAll<HTMLElement>(".site-header-nav-link, .site-header-join, .site-header-menu-button")]
        .filter((el) => el.getClientRects().length > 0)
        .filter((el) => el.getBoundingClientRect().height < 44)
        .map((el) => el.textContent?.trim()),
    );
    expect(short).toEqual([]);
  }
});

test("parity: board carries the same nav, panels and destinations as Home at 390", async ({ page }) => {
  await parityAt(page, 390);
});

test("consistency: header, nav, JOIN and panel geometry identical on every full-nav page at 1280", async ({ context }) => {
  // Owner defect 2026-12-18: "The naver is not consistent, and the
  // options will show are also not." Measured cause: the header
  // inherited each page column's width (536-1240px at 1280px), so on
  // narrow pages nav items ran under JOIN and off the bar, back
  // links shifted the nav, and PLAY panels changed width per page.
  // Negative: no page may move/resize the bar, the items, JOIN or
  // the panel, and no nav item may overlap JOIN.
  // Client routes first: once Home registers its service worker it
  // answers later direct navigations itself (measured: board reads
  // "not found"), so the shell routes go before any Home visit.
  const routes = [
    "http://127.0.0.1:4123/Meridian/board?idle-ms=3600000",
    "http://127.0.0.1:4123/Meridian/kanban?idle-ms=3600000",
    "http://127.0.0.1:4123/Meridian/flags?idle-ms=3600000",
    "http://127.0.0.1:4123/Meridian/credits?idle-ms=3600000",
    "http://127.0.0.1:4123/Meridian/privacy?idle-ms=3600000",
    "http://127.0.0.1:4123/Meridian/?idle-ms=3600000",
    "http://127.0.0.1:4123/Meridian/?idle-ms=3600000#map-games",
    "http://127.0.0.1:4123/Meridian/?idle-ms=3600000#why-learn",
  ];
  const seen: unknown[] = [];
  for (const url of routes) {
    const page = await context.newPage();
    await page.setViewportSize({ width: 1280, height: 800 });
    await page.goto(url);
    await expect(page.getByTestId("nav-play-button").filter({ visible: true }).first(), url).toBeVisible({ timeout: 30_000 });
    await page.waitForTimeout(600);
    const geo = await page.evaluate(() => {
      const box = (el: Element | null) => {
        if (!el) return null;
        const r = el.getBoundingClientRect();
        return [Math.round(r.x), Math.round(r.width), Math.round(r.height)];
      };
      const vis = (id: string) =>
        [...document.querySelectorAll(`[data-testid="${id}"]`)].find((el) => el.getClientRects().length > 0) ?? null;
      return {
        header: box(document.querySelector("header.site-header")),
        play: box(vis("nav-play-button")),
        journal: box(vis("nav-journal-link")),
        about: box(vis("nav-about-link")),
        grownups: box(vis("nav-grownups-button")),
        join: box(vis("nav-join")),
      };
    });
    // No nav item overlaps JOIN, none leaves the bar.
    const joinLeft = (geo.join as number[])[0];
    for (const item of [geo.play, geo.journal, geo.about, geo.grownups] as number[][]) {
      expect(item[0] + item[1]).toBeLessThanOrEqual(joinLeft);
    }
    await page.getByTestId("nav-play-button").filter({ visible: true }).first().click();
    await expect(page.getByTestId("nav-panel-play")).toBeVisible();
    const panel = await page.evaluate(() => {
      const p = document.querySelector("[data-testid='nav-panel-play']")!;
      const r = p.getBoundingClientRect();
      return {
        box: [Math.round(r.x), Math.round(r.width)],
        tiles: [...p.querySelectorAll(".nav-dropdown-tile-title")].map((el) => el.textContent),
      };
    });
    await page.keyboard.press("Escape");
    seen.push({ ...geo, panel });
    // The app service worker answers later direct navigations
    // itself ("not found" measured); drop it between routes so
    // each page loads the shell the same way.
    await page.evaluate(async () => {
      for (const reg of await navigator.serviceWorker.getRegistrations()) await reg.unregister();
      for (const key of await caches.keys()) await caches.delete(key);
    });
    await page.close();
  }
  for (const entry of seen.slice(1)) expect(entry).toEqual(seen[0]);
});

test("JOURNAL and ABOUT reach their section from non-Home pages; pill tells the truth", async ({ page }) => {
  // Owner bug 2026-12-18: from any non-Home page the hash landed,
  // the pill lit, and the page sat at the top — the shell pushed
  // #home over the section hash and nothing scrolled. Negative
  // first: never hash-without-scroll, never a lit pill off-section.
  await page.setViewportSize({ width: 1280, height: 800 });
  for (const [route, testId, section] of [
    ["board", "nav-journal-link", "home-journal"],
    ["credits", "nav-about-link", "home-about"],
    ["flags", "nav-journal-link", "home-journal"],
  ] as const) {
    await page.goto(`http://127.0.0.1:4123/Meridian/${route}?idle-ms=3600000`);
    const link = page.getByTestId(testId).filter({ visible: true }).first();
    await expect(link).toBeVisible({ timeout: 30_000 });
    await link.click();
    await expect(page).toHaveURL(new RegExp(`#${section}$`));
    await expect
      .poll(
        async () =>
          page.evaluate((id) => {
            const el = document.getElementById(id);
            const hdr = document.querySelector("header.site-header");
            if (!el || !hdr) return null;
            return Math.round(el.getBoundingClientRect().top - hdr.getBoundingClientRect().bottom);
          }, section),
        { timeout: 15_000 },
      )
      .toBeLessThanOrEqual(40);
    const top = await page.evaluate(
      (id) => document.getElementById(id)!.getBoundingClientRect().top,
      section,
    );
    expect(top).toBeGreaterThanOrEqual(0);
    await expect(link).toHaveAttribute("data-current", "true");
    // Scroll away: the pill must go dark, not claim "you are here".
    await page.evaluate(() => window.scrollTo(0, 0));
    await expect(link).toHaveAttribute("data-current", "false");
    // Back returns to the page we came from.
    await page.goBack();
    await expect(page).toHaveURL(new RegExp(`/Meridian/${route}`));
    // The app service worker answers later direct navigations
    // itself (consistency test's measured pattern); drop it so the
    // next route loads the shell the same way.
    await page.evaluate(async () => {
      for (const reg of await navigator.serviceWorker.getRegistrations()) await reg.unregister();
      for (const key of await caches.keys()) await caches.delete(key);
    });
  }
});

test("direct load of /#home-journal and /#home-about lands on the section", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  for (const section of ["home-journal", "home-about"]) {
    await page.goto(`http://127.0.0.1:4123/Meridian/?idle-ms=3600000#${section}`);
    await expect
      .poll(
        async () =>
          page.evaluate((id) => {
            const el = document.getElementById(id);
            return el ? Math.round(el.getBoundingClientRect().top) : null;
          }, section),
        { timeout: 15_000 },
      )
      .toBeLessThan(200);
    await expect(page).toHaveURL(new RegExp(`#${section}$`));
  }
});

test("fast tap after JOURNAL arrival is never yanked by the settle re-lands", async ({ page }) => {
  // Opera P1 on #761: settle re-lands (0/350/1000/2000/3500ms +
  // ResizeObserver) cancelled on wheel/touch/key but NOT
  // pointerdown/click, and every re-land refocused the section —
  // a fast tap after arrival got scroll/focus yanked up to 3.5s
  // later. Negative: after the player acts, nothing moves.
  await page.setViewportSize({ width: 1280, height: 800 });
  await page.goto("http://127.0.0.1:4123/Meridian/board?idle-ms=3600000");
  const link = page.getByTestId("nav-journal-link").filter({ visible: true }).first();
  await expect(link).toBeVisible({ timeout: 30_000 });
  await link.click();
  await expect(page).toHaveURL(/#home-journal$/);
  // Act inside the settle window, immediately on arrival (waiting
  // for the section to settle first lets the window expire —
  // measured). First landing done (listeners live, settle timers pending),
  // then the player acts: pointerdown+click on the section and
  // focus onto a real control inside it.
  await page.waitForFunction(() => window.scrollY > 0);
  await page.evaluate(() => {
    const section = document.getElementById("home-journal")!;
    section.dispatchEvent(new PointerEvent("pointerdown", { bubbles: true }));
    section.dispatchEvent(new MouseEvent("click", { bubbles: true }));
    section.querySelector<HTMLElement>("a[href], button")?.focus({ preventScroll: true });
  });
  const before = await page.evaluate(() => ({
    y: Math.round(window.scrollY),
    focus: document.activeElement?.tagName ?? null,
    inSection: !!document.getElementById("home-journal")?.contains(document.activeElement),
  }));
  expect(before.inSection).toBe(true);
  expect(before.focus).not.toBe("SECTION");
  // Outlast the whole settle window (last re-land at 3500ms) with
  // no further input: any surviving timer would yank here.
  await page.waitForTimeout(4_200);
  const after = await page.evaluate(() => ({
    y: Math.round(window.scrollY),
    focus: document.activeElement?.tagName ?? null,
    sectionId: document.activeElement?.id ?? null,
  }));
  expect(after.focus).toBe(before.focus);
  expect(after.sectionId).not.toBe("home-journal");
  expect(Math.abs(after.y - before.y)).toBeLessThanOrEqual(4);
});
