import {
  type BrowserContext,
  type BrowserContextOptions,
  expect,
  type Page,
  test,
} from "@playwright/test";
import { en } from "../src/i18n/messages/en.ts";
import {
  canvasBox,
  dialog,
  FRAME_MS,
  field,
  gauge,
  openGame,
  pressInDialog,
  readGauge,
  startRound,
  step,
  toClient,
} from "./helpers.ts";

/** The stored high score format (PLAN Interfaces, src/storage.ts). */
const HIGH_SCORE_KEY = "cat-a-pult.highscore";
const STORED_BEST = 900;

/** Fires one shot towards the upper middle of the field. */
async function fire(page: Page, touch: boolean): Promise<void> {
  const p = toClient(await canvasBox(page), { x: 5, y: 7 });
  if (touch) await page.touchscreen.tap(p.x, p.y);
  else await page.mouse.click(p.x, p.y);
}

// biome-ignore lint/suspicious/noIdenticalTestTitle: test names follow the test map (round/<ID>)
test.describe("round", () => {
  test("ROW_03 gauge visible", async ({ page }, testInfo) => {
    await openGame(page);
    const bar = gauge(page);
    await expect(bar).toBeVisible({ timeout: 2_000 });
    await expect(bar).toHaveAccessibleName("Pressure", { timeout: 2_000 });
    await expect(bar).toHaveAttribute("aria-valuemin", "0", { timeout: 2_000 });
    await expect(bar).toHaveAttribute("aria-valuemax", "100", {
      timeout: 2_000,
    });

    // Rises with time.
    const start = await readGauge(page);
    await step(page, 4_000);
    const later = await readGauge(page);
    expect(later, "gauge rises with time").toBeGreaterThan(start);
    expect(later).toBeGreaterThanOrEqual(10);

    // Jumps with a shot (8 % per shot; one frame adds well under 1 %).
    await fire(page, testInfo.project.name !== "desktop");
    await expect(async () => {
      await step(page);
      const jumped = await readGauge(page);
      expect(jumped - later, "jump with a shot").toBeGreaterThanOrEqual(8);
      expect(jumped - later, "jump with a shot").toBeLessThan(12);
    }).toPass({ timeout: 2_000 });

    // Drops back near 0 when the row arrives.
    let previous = await readGauge(page);
    let dropped: number | undefined;
    for (let ms = 0; ms < 25_000 && dropped === undefined; ms += 1_000) {
      await step(page, 1_000);
      const now = await readGauge(page);
      if (now < previous) dropped = now;
      previous = now;
    }
    expect(dropped, "gauge drops when a row arrives").toBeDefined();
    expect(dropped).toBeLessThanOrEqual(10);
  });

  test("ROUND_06 start screen", async ({ page }) => {
    await openGame(page, { play: false });
    const start = dialog(page, en.title);
    await expect(start).toBeVisible({ timeout: 2_000 });
    await expect(start).toContainText(en.title, { timeout: 2_000 });
    for (const line of [en.rulesAim, en.rulesPop, en.rulesPressure])
      await expect(start).toContainText(line, { timeout: 2_000 });
    await expect(
      start.getByRole("button", { name: en.play, exact: true }),
    ).toBeVisible({ timeout: 2_000 });

    // Nothing advances behind it.
    await step(page, 3_000);
    expect(await readGauge(page), "gauge behind the start screen").toBe(0);
    await expect(field(page)).toHaveAttribute("data-phase", "aiming", {
      timeout: 2_000,
    });

    // Play hides it and the round runs.
    await startRound(page);
    await step(page, 3_000);
    expect(await readGauge(page), "gauge after Play").toBeGreaterThan(0);
  });

  test("ROUND_07", async ({ page }) => {
    await openGame(page, { play: false });
    await page.evaluate(
      ([key, score]) =>
        localStorage.setItem(key, JSON.stringify({ version: 1, score })),
      [HIGH_SCORE_KEY, STORED_BEST] as const,
    );
    await page.reload();
    await step(page);

    // The start screen shows the stored high score.
    const start = dialog(page, en.title);
    await expect(start).toBeVisible({ timeout: 2_000 });
    await expect(start.locator("#start-high-score")).toHaveText(
      String(STORED_BEST),
      { timeout: 2_000 },
    );

    // During the round the bar shows the score but not the high score.
    await startRound(page);
    const hud = page.locator("#hud");
    await expect(hud.locator("#score")).toBeVisible({ timeout: 2_000 });
    await expect(hud.locator("#score")).toHaveText(/\d/, { timeout: 2_000 });
    await expect(hud.locator("#high-score")).toHaveCount(0, { timeout: 2_000 });
    await expect(hud).not.toContainText(en.highScore, { timeout: 2_000 });
    await expect(page.locator("#high-score")).toHaveCount(0, {
      timeout: 2_000,
    });
  });
});

// ROUND_03 and ROUND_04 share one round played to its end.
test.describe("round", () => {
  test.describe.configure({ mode: "serial", timeout: 90_000 });
  let context: BrowserContext;
  let page: Page;

  test.beforeAll(async ({ browser }, testInfo) => {
    test.setTimeout(90_000);
    // A context of the project's device under the base URL.
    const use = testInfo.project.use;
    const keys = [
      "baseURL",
      "viewport",
      "deviceScaleFactor",
      "isMobile",
      "hasTouch",
      "userAgent",
      "locale",
    ] as const;
    const options = Object.fromEntries(
      keys.filter((k) => use[k] !== undefined).map((k) => [k, use[k]]),
    ) as BrowserContextOptions;
    context = await browser.newContext(options);
    context.setDefaultTimeout(use.actionTimeout ?? 5_000);
    context.setDefaultNavigationTimeout(use.navigationTimeout ?? 10_000);
    page = await context.newPage();
    await openGame(page, { play: false });
    await page.evaluate(
      ([key, score]) =>
        localStorage.setItem(key, JSON.stringify({ version: 1, score })),
      [HIGH_SCORE_KEY, STORED_BEST] as const,
    );
    await page.reload();
    await step(page);
    await startRound(page);
    // Play without shots until the rows reach the lose line (about 128 s).
    const over = dialog(page, en.gameOver);
    for (let ms = 0; ms < 150_000; ms += 5_000) {
      await step(page, 5_000);
      if (await over.isVisible()) break;
    }
  });

  test.afterAll(async () => {
    await context?.close();
  });

  test("ROUND_03 game over", async () => {
    const over = dialog(page, en.gameOver);
    await expect(over).toBeVisible({ timeout: 2_000 });
    await expect(field(page)).toHaveAttribute("data-phase", "over", {
      timeout: 2_000,
    });
    await expect(over.locator("#over-score")).toHaveText("0", {
      timeout: 2_000,
    });
    await expect(over.locator("#over-high-score")).toHaveText(
      String(STORED_BEST),
      { timeout: 2_000 },
    );

    await pressInDialog(page, en.gameOver, en.playAgain);
    await expect(over).toBeHidden({ timeout: 2_000 });
    await step(page, FRAME_MS);
    await expect(field(page)).toHaveAttribute("data-phase", "aiming", {
      timeout: 2_000,
    });
    await expect(page.locator("#hud #score")).toHaveText("0", {
      timeout: 2_000,
    });
    await expect(gauge(page)).toHaveAttribute("aria-valuenow", "0", {
      timeout: 2_000,
    });
  });

  test("ROUND_04 high score after reload", async () => {
    const best = page.locator("#start-high-score");
    await expect(best).toHaveText(String(STORED_BEST), { timeout: 2_000 });
    await page.reload();
    await step(page);
    await expect(best).toHaveText(String(STORED_BEST), { timeout: 2_000 });
  });
});
