import { expect, test } from "vitest";
import { name } from "./name.ts";

test("the game has its name", () => {
  expect(name).toBe("Cat-a-Pult");
});
