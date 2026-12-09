import { expect, type Locator, type Page } from "@playwright/test";

/** The field in field units and the cannon position (PLAN Interfaces). */
export const FIELD = { width: 11, height: 15 } as const;
export const CANNON = { x: 5.5, y: 14.25 } as const;
export const MIN_AIM_DEG = 10;
export const MAX_AIM_DEG = 170;
/** One frame of the game loop at 60 Hz, rounded up. */
export const FRAME_MS = 17;

export type Point = { x: number; y: number };
export type Box = { x: number; y: number; width: number; height: number };

const T0 = new Date("2026-01-01T00:00:00Z");

/** The field canvas. */
export function field(page: Page): Locator {
  return page.locator("canvas#field");
}

/**
 * Installs the fake clock before the page loads, opens the game under the
 * base URL and pauses the clock, then runs one frame so the data attributes
 * are set. Unless `play` is false it then starts the round with Play on the
 * start screen. From here on time moves only through `step`.
 */
export async function openGame(
  page: Page,
  { play = true }: { play?: boolean } = {},
): Promise<void> {
  await page.clock.install({ time: T0 });
  await page.goto("./");
  await page.clock.pauseAt(new Date(T0.getTime() + 10_000));
  await step(page);
  await expect(field(page)).toHaveAttribute("data-phase", /.+/, {
    timeout: 2_000,
  });
  if (play) await startRound(page);
}

/** A screen of the game: a dialog named by its title. */
export function dialog(page: Page, title: string): Locator {
  return page.getByRole("dialog", { name: title });
}

/**
 * Presses a button inside a shown dialog and runs one frame. The click is
 * forced because the paused fake clock holds back the animation frames
 * Playwright waits for before a normal click.
 */
export async function pressInDialog(
  page: Page,
  title: string,
  button: string,
): Promise<void> {
  const screen = dialog(page, title);
  await expect(screen).toBeVisible({ timeout: 2_000 });
  await screen
    .getByRole("button", { name: button, exact: true })
    .click({ force: true, timeout: 2_000 });
  await step(page);
}

/** Presses Play on the start screen and waits until it is hidden. */
export async function startRound(page: Page): Promise<void> {
  await pressInDialog(page, "Cat-a-Pult", "Play");
  await expect(dialog(page, "Cat-a-Pult")).toBeHidden({ timeout: 2_000 });
}

/** The pressure gauge in the HUD. */
export function gauge(page: Page): Locator {
  return page.locator('#hud [role="progressbar"]');
}

/** The gauge in whole percent (`aria-valuenow`). */
export async function readGauge(page: Page): Promise<number> {
  const value = await gauge(page).getAttribute("aria-valuenow", {
    timeout: 2_000,
  });
  return Number.parseFloat(value ?? "NaN");
}

/** Advances the fake clock; frames run as they would in real time. */
export async function step(page: Page, ms: number = FRAME_MS): Promise<void> {
  await page.clock.runFor(ms);
}

export async function readAim(page: Page): Promise<number> {
  const value = await field(page).getAttribute("data-aim", { timeout: 2_000 });
  return Number.parseFloat(value ?? "NaN");
}

export async function readPhase(page: Page): Promise<string | null> {
  return field(page).getAttribute("data-phase", { timeout: 2_000 });
}

/** The CSS box of the field canvas in client coordinates. */
export async function canvasBox(page: Page): Promise<Box> {
  const box = await field(page).boundingBox({ timeout: 2_000 });
  if (!box) throw new Error("field canvas has no box");
  return box;
}

/** Maps a point in field units to client coordinates. */
export function toClient(box: Box, p: Point): Point {
  return {
    x: box.x + (p.x / FIELD.width) * box.width,
    y: box.y + (p.y / FIELD.height) * box.height,
  };
}

/** The aim angle in degrees the game should take for a target in field units. */
export function expectedAim(p: Point): number {
  const dx = p.x - CANNON.x;
  const dy = CANNON.y - p.y;
  if (dy <= 0) return dx > 0 ? MIN_AIM_DEG : MAX_AIM_DEG;
  const deg = (Math.atan2(dy, dx) * 180) / Math.PI;
  return Math.min(MAX_AIM_DEG, Math.max(MIN_AIM_DEG, deg));
}

/** Asserts that `data-aim` points at the field point (within 1°). */
export async function expectAimAt(page: Page, p: Point): Promise<void> {
  expect(Math.abs((await readAim(page)) - expectedAim(p))).toBeLessThan(1);
}

/**
 * A single touch finger driven through the Chrome DevTools Protocol
 * (Chromium only; Playwright has no touch drag).
 */
export async function touchFinger(page: Page) {
  const cdp = await page.context().newCDPSession(page);
  const send = (type: "touchStart" | "touchMove" | "touchEnd", p?: Point) =>
    cdp.send("Input.dispatchTouchEvent", {
      type,
      touchPoints: p ? [{ x: p.x, y: p.y }] : [],
    });
  return {
    down: (p: Point) => send("touchStart", p),
    move: (p: Point) => send("touchMove", p),
    up: () => send("touchEnd"),
  };
}

/** Asserts that the field canvas fits the viewport, keeps 11:15 and is centred. */
export async function expectFieldFits(page: Page): Promise<void> {
  const canvas = await canvasBox(page);
  const hud = await page.locator("#hud").boundingBox({ timeout: 2_000 });
  if (!hud) throw new Error("HUD row has no box");
  const top0 = Math.min(hud.y, canvas.y);
  const box = {
    x: canvas.x,
    y: top0,
    width: canvas.width,
    height: canvas.y + canvas.height - top0,
  };
  const view = await page.evaluate(() => ({
    width: window.innerWidth,
    height: window.innerHeight,
  }));
  const left = box.x;
  const top = box.y;
  const right = view.width - (box.x + box.width);
  const bottom = view.height - (box.y + box.height);
  const tol = 1;
  expect(left, "left inside").toBeGreaterThanOrEqual(-tol);
  expect(top, "top inside").toBeGreaterThanOrEqual(-tol);
  expect(right, "right inside").toBeGreaterThanOrEqual(-tol);
  expect(bottom, "bottom inside").toBeGreaterThanOrEqual(-tol);
  expect(
    Math.abs((canvas.width * FIELD.height) / FIELD.width - canvas.height),
    "ratio 11:15",
  ).toBeLessThanOrEqual(tol);
  expect(Math.abs(left - right), "centred horizontally").toBeLessThanOrEqual(
    tol,
  );
  expect(Math.abs(top - bottom), "centred vertically").toBeLessThanOrEqual(tol);
  const touchesSides = left <= tol && right <= tol;
  const touchesTopBottom = top <= tol && bottom <= tol;
  expect(
    touchesSides || touchesTopBottom,
    "touches both sides or top and bottom",
  ).toBe(true);
}

/**
 * Counts sample points along the ray from the cannon at `angleDeg`, between
 * `from` and `to` field units away, whose canvas pixels (3 × 3 around the
 * point) show the accent colour #00f0ff, also at partial opacity over the
 * field background.
 */
export async function accentHitsAlong(
  page: Page,
  angleDeg: number,
  from: number,
  to: number,
): Promise<{ hits: number; samples: number }> {
  const box = await canvasBox(page);
  const rad = (angleDeg * Math.PI) / 180;
  const points: Point[] = [];
  for (let d = from; d <= to; d += 0.1) {
    points.push(
      toClient(box, {
        x: CANNON.x + d * Math.cos(rad),
        y: CANNON.y - d * Math.sin(rad),
      }),
    );
  }
  const hits = await field(page).evaluate((el, pts) => {
    const canvas = el as HTMLCanvasElement;
    const ctx = canvas.getContext("2d");
    if (!ctx) throw new Error("no 2d context");
    const rect = canvas.getBoundingClientRect();
    const sx = canvas.width / rect.width;
    const sy = canvas.height / rect.height;
    let count = 0;
    for (const p of pts) {
      const px = Math.round((p.x - rect.left) * sx);
      const py = Math.round((p.y - rect.top) * sy);
      const data = ctx.getImageData(px - 1, py - 1, 3, 3).data;
      for (let i = 0; i < data.length; i += 4) {
        const r = data[i] ?? 0;
        const g = data[i + 1] ?? 0;
        const b = data[i + 2] ?? 0;
        // #00f0ff blended over #11111f: red stays low, green close to blue.
        if (r < 70 && g > 110 && b > 120 && Math.abs(g * 1.06 - b) < 40) {
          count++;
          break;
        }
      }
    }
    return count;
  }, points);
  return { hits, samples: points.length };
}
