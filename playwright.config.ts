import { defineConfig, devices } from "@playwright/test";

const url = "http://localhost:4173/cat-a-pult/";

export default defineConfig({
  testDir: "e2e",
  timeout: 30_000,
  globalTimeout: 10 * 60_000,
  expect: { timeout: 5_000 },
  fullyParallel: true,
  reporter: "list",
  use: { baseURL: url, actionTimeout: 5_000, navigationTimeout: 10_000 },
  webServer: {
    command: "npm run build && npm run preview",
    url,
    timeout: 60_000,
    reuseExistingServer: false,
  },
  projects: [
    { name: "desktop", use: { ...devices["Desktop Chrome"] } },
    { name: "android", use: { ...devices["Pixel 7"] } },
    { name: "iphone", use: { ...devices["iPhone 15"] } },
  ],
});
