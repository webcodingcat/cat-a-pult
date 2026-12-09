import { expect, test } from "@playwright/test";
import { expectFieldFits, openGame, step } from "./helpers.ts";

test.describe("field", () => {
  test.beforeEach(async ({ page }) => {
    await openGame(page);
  });

  test("FIELD_02 fits", async ({ page }) => {
    await expectFieldFits(page);
  });

  test("FIELD_02 resize", async ({ page }, testInfo) => {
    const start = page.viewportSize();
    if (!start) throw new Error("no viewport");
    const sizes =
      testInfo.project.name === "desktop"
        ? [
            { width: 600, height: 1000 },
            { width: 1400, height: 500 },
          ]
        : [
            { width: start.height, height: start.width },
            { width: start.width, height: start.height },
          ];
    for (const size of sizes) {
      await page.setViewportSize(size);
      await expect(async () => {
        await step(page);
        await expectFieldFits(page);
      }).toPass({ timeout: 2_000 });
    }
  });
});
