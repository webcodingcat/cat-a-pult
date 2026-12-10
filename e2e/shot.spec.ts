import { expect, test } from "@playwright/test";
import {
  accentHitsAlong,
  CANNON,
  canvasBox,
  expectAimAt,
  expectedAim,
  MAX_AIM_DEG,
  MIN_AIM_DEG,
  openGame,
  readAim,
  readPhase,
  step,
  toClient,
  touchFinger,
} from "./helpers.ts";

test.describe("shot", () => {
  test.beforeEach(async ({ page }) => {
    await openGame(page);
  });

  test("SHOT_01 mouse aims", async ({ page }, testInfo) => {
    test.skip(testInfo.project.name !== "desktop", "mouse on desktop only");
    const box = await canvasBox(page);
    for (const target of [
      { x: 2, y: 9 },
      { x: 9, y: 10 },
    ]) {
      const p = toClient(box, target);
      await page.mouse.move(p.x, p.y);
      await step(page);
      await expectAimAt(page, target);
      // The aiming line runs below the bubbles and away from the cannon.
      const angle = expectedAim(target);
      const to = (CANNON.y - 8.5) / Math.sin((angle * Math.PI) / 180);
      const { hits } = await accentHitsAlong(page, angle, 2.5, to);
      expect(hits, "accent pixels along the aim").toBeGreaterThanOrEqual(5);
    }
  });

  test("SHOT_01 click fires", async ({ page }, testInfo) => {
    test.skip(testInfo.project.name !== "desktop", "mouse on desktop only");
    const box = await canvasBox(page);
    const p = toClient(box, { x: 4, y: 8 });
    await page.mouse.click(p.x, p.y);
    await step(page);
    expect(await readPhase(page)).toBe("flying");
    await step(page, 2_000);
    expect(await readPhase(page)).toBe("aiming");
  });

  test("SHOT_01 drag and lift", async ({ page }, testInfo) => {
    test.skip(
      testInfo.project.name !== "android",
      "touch drag needs CDP on Chromium",
    );
    const box = await canvasBox(page);
    const finger = await touchFinger(page);
    const first = { x: 2, y: 10 };
    const second = { x: 9, y: 9 };
    await finger.down(toClient(box, first));
    await expect(async () => {
      await step(page);
      await expectAimAt(page, first);
    }).toPass({ timeout: 2_000 });
    await finger.move(toClient(box, second));
    await expect(async () => {
      await step(page);
      await expectAimAt(page, second);
    }).toPass({ timeout: 2_000 });
    expect(await readPhase(page)).toBe("aiming");
    await finger.up();
    await expect(async () => {
      await step(page);
      expect(await readPhase(page)).toBe("flying");
    }).toPass({ timeout: 2_000 });
  });

  test("SHOT_01 tap fires", async ({ page }, testInfo) => {
    test.skip(testInfo.project.name === "desktop", "touch on phones only");
    const box = await canvasBox(page);
    const target = { x: 3, y: 9 };
    const p = toClient(box, target);
    await page.touchscreen.tap(p.x, p.y);
    await step(page);
    await expectAimAt(page, target);
    expect(await readPhase(page)).toBe("flying");
  });

  test("SHOT_05 arrow keys aim", async ({ page }, testInfo) => {
    test.skip(testInfo.project.name !== "desktop", "keyboard on desktop only");
    // About 90° per second: half a second turns about 45°.
    const start = await readAim(page);
    await page.keyboard.down("ArrowLeft");
    await step(page, 500);
    await page.keyboard.up("ArrowLeft");
    await step(page);
    const raised = await readAim(page);
    expect(raised - start, "ArrowLeft raises the aim").toBeGreaterThan(35);
    expect(raised - start, "ArrowLeft raises the aim").toBeLessThan(55);
    await page.keyboard.down("ArrowRight");
    await step(page, 500);
    await page.keyboard.up("ArrowRight");
    await step(page);
    const lowered = await readAim(page);
    expect(raised - lowered, "ArrowRight lowers the aim").toBeGreaterThan(35);
    expect(raised - lowered, "ArrowRight lowers the aim").toBeLessThan(55);
    // A long hold stops at the limits.
    await page.keyboard.down("ArrowLeft");
    await step(page, 3_000);
    await page.keyboard.up("ArrowLeft");
    await step(page);
    expect(Math.abs((await readAim(page)) - MAX_AIM_DEG)).toBeLessThan(0.5);
    await page.keyboard.down("ArrowRight");
    await step(page, 3_000);
    await page.keyboard.up("ArrowRight");
    await step(page);
    expect(Math.abs((await readAim(page)) - MIN_AIM_DEG)).toBeLessThan(0.5);
    expect(await readPhase(page)).toBe("aiming");
  });

  test("SHOT_05 space fires", async ({ page }, testInfo) => {
    test.skip(testInfo.project.name !== "desktop", "keyboard on desktop only");
    expect(await readPhase(page)).toBe("aiming");
    await page.keyboard.press("Space");
    await step(page);
    expect(await readPhase(page)).toBe("flying");
    expect(await page.evaluate(() => window.scrollY)).toBe(0);
  });
});
