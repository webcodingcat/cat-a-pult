import { describe, expect, test } from "vitest";
import { loadHighScore, type ScoreStore, saveHighScore } from "./storage.ts";

const key = "cat-a-pult.highscore";

const memoryStore = (
  initial?: string,
): ScoreStore & { data: Map<string, string> } => {
  const data = new Map<string, string>();
  if (initial !== undefined) data.set(key, initial);
  return {
    data,
    getItem: (k) => data.get(k) ?? null,
    setItem: (k, v) => {
      data.set(k, v);
    },
  };
};

const throwingStore: ScoreStore = {
  getItem: () => {
    throw new Error("storage unavailable");
  },
  setItem: () => {
    throw new Error("storage unavailable");
  },
};

describe("storage/ROUND_04 high score", () => {
  test("ROUND-04", () => {
    // Nothing stored gives 0.
    const store = memoryStore();
    expect(loadHighScore(store)).toBe(0);

    // A higher score is saved and loaded.
    expect(saveHighScore(120, store)).toBe(true);
    expect(loadHighScore(store)).toBe(120);

    // A lower one keeps the stored one.
    expect(saveHighScore(80, store)).toBe(false);
    expect(loadHighScore(store)).toBe(120);

    // Unreadable or other-version content gives 0.
    expect(loadHighScore(memoryStore("not json {"))).toBe(0);
    expect(loadHighScore(memoryStore('{"version":2,"score":500}'))).toBe(0);

    // A store that throws gives 0, and saving does not throw.
    expect(loadHighScore(throwingStore)).toBe(0);
    expect(() => saveHighScore(50, throwingStore)).not.toThrow();
  });
});
