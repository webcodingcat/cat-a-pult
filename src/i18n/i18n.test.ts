import { describe, expect, test } from "vitest";
import { createTranslator, locales, type Messages } from "./index.ts";

const en = locales.en as Messages;

describe("i18n/I18N_01 translator", () => {
  test("I18N-01", () => {
    // Text of the table.
    expect(createTranslator("en")("play")).toBe(en.play);

    // "{name}" parameters are filled.
    const withParams = {
      en: { ...en, newHighScore: "Best {points} by {who}, {points}!" },
    };
    expect(
      createTranslator("en", withParams)("newHighScore", {
        points: 42,
        who: "Cat",
      }),
    ).toBe("Best 42 by Cat, 42!");

    // A further table, chosen exactly and by its language part.
    const de: Messages = { ...en, play: "Spielen" };
    const tables = { ...locales, de };
    expect(createTranslator("de", tables)("play")).toBe("Spielen");
    expect(createTranslator("de-AT", tables)("play")).toBe("Spielen");

    // Language part of an English locale.
    expect(createTranslator("en-GB")("play")).toBe(en.play);

    // Unknown locale falls back to English.
    expect(createTranslator("xx-YY", tables)("play")).toBe(en.play);

    // Every English text is non-empty.
    for (const [key, text] of Object.entries(en)) {
      expect(text.trim(), key).not.toBe("");
    }
  });
});
