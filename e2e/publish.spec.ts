import { expect, test } from "@playwright/test";
import { field } from "./helpers.ts";

test.describe("publish", () => {
  test("PUB_01", async ({ page }) => {
    const requested: string[] = [];
    const failed: string[] = [];
    page.on("request", (request) => {
      const url = new URL(request.url());
      if (url.protocol === "http:" || url.protocol === "https:")
        requested.push(url.pathname);
    });
    page.on("requestfailed", (request) => failed.push(request.url()));
    page.on("response", (response) => {
      if (response.status() >= 400)
        failed.push(`${response.status()} ${response.url()}`);
    });
    await page.goto("./");
    await page.waitForLoadState("load");
    await expect(field(page)).toBeVisible();
    expect(requested.length).toBeGreaterThan(0);
    for (const path of requested) expect(path).toMatch(/^\/cat-a-pult\//);
    expect(failed).toEqual([]);
  });
});
