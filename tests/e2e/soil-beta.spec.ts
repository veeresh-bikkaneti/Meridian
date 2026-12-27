import { test, expect } from "playwright/test";
import { serveBuiltArtifact } from "./helpers";

/** Soil beta black-box: shipped build stays dark (AC-7). Play proof
 * runs against a locally flipped build only, never committed. */
test("soil beta is unreachable in the shipped dark build", async ({ page, context }) => {
  await serveBuiltArtifact(context);
  for (const viewport of [{ width: 390, height: 844 }, { width: 768, height: 1024 }, { width: 1280, height: 800 }]) {
    await page.setViewportSize(viewport);
    for (const path of ["", "?subject=soil-lab", "?subject=soil-lab&group=10-18", "subjects/soil-lab", "soil-lab"]) {
      await page.goto(`http://127.0.0.1:4123/Meridian/${path}${path.includes("?") ? "&" : "?"}idle-ms=3600000`);
      await expect(page.getByText("Soil Lab", { exact: true })).toHaveCount(0);
      await expect(page.getByText(/Learn first:/)).toHaveCount(0);
    }
  }
});
