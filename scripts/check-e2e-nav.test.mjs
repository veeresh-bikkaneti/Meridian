import { test } from "node:test";
import assert from "node:assert/strict";
import { checkE2eNav, scanE2eNav } from "./check-e2e-nav.mjs";

test("the real e2e tree has no shelf-entry tap straight from Home", () => {
  assert.deepEqual(checkE2eNav(), []);
});

test("the pre-cure package-b shape fails: goto Home, then tap State", () => {
  // Verbatim shape of friend-challenge-mc2-package-b before the
  // cure (startNebraskaRun tapped State straight from Home and
  // the CI friend-challenge job timed out).
  const source = `
async function startNebraskaRun(page) {
  await page.goto(\`\${APP_URL}?idle-ms=3600000\`);
  await page.getByRole("button", { name: "State" }).click();
  await page.getByRole("button", { name: "United States" }).click();
}
`;
  const violations = scanE2eNav(source);
  assert.equal(violations.length, 1);
  assert.equal(violations[0].entry, "State");
});

test("opening the shelf between Home and the tap passes", () => {
  const source = `
async function startNebraskaRun(page) {
  await page.goto(APP_URL);
  await openMapGames(page);
  await page.getByRole("button", { name: "State" }).click();
}
`;
  assert.deepEqual(scanE2eNav(source), []);
});

test("a Home return re-arms the check", () => {
  const source = `
test("reopen", async ({ page }) => {
  await openMapGames(page);
  await page.getByRole("button", { name: "Play the globe" }).click();
  await page.getByRole("button", { name: "Meridian home", exact: true }).click();
  await page.getByRole("button", { name: "Play the globe" }).click();
});
`;
  const violations = scanE2eNav(source);
  assert.equal(violations.length, 1);
  assert.equal(violations[0].entry, "Play the globe");
});

test("the Home umbrella chips are not shelf entries", () => {
  const source = `
test("chips", async ({ page }) => {
  await page.goto(APP_URL);
  await page.getByRole("button", { name: "GeoDetective: Resume your case" }).click();
});
`;
  assert.deepEqual(scanE2eNav(source), []);
});

test("a #map-games deep link lands on the shelf", () => {
  const source = `
test("deep link", async ({ page }) => {
  await page.goto(\`\${APP_URL}#map-games\`);
  await page.getByRole("button", { name: /Play the globe/ }).click();
});
`;
  assert.deepEqual(scanE2eNav(source), []);
});

test("a helper tap with no Home landing is the caller's setup", () => {
  const source = `
async function tapSolve(page) {
  await page.getByRole("button", { name: "GeoDetective: Solve a mystery" }).click();
}
`;
  assert.deepEqual(scanE2eNav(source), []);
});
