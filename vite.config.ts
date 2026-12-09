import { defineConfig } from "vitest/config";

// The game is published as a GitHub Pages project page under this sub-path.
export default defineConfig({
  base: "/cat-a-pult/",
  test: {
    include: ["src/**/*.test.ts"],
    environment: "node",
  },
});
