import { en } from "./messages/en.ts";

export type Messages = { [K in keyof typeof en]: string };
export type MessageKey = keyof Messages;
/** "{name}" is replaced by params.name. */
export type Translate = (
  key: MessageKey,
  params?: Record<string, string | number>,
) => string;

export const locales: Record<string, Messages> = { en };

/** Picks the table by exact locale, then by its language part ("en-GB" -> "en"), else "en". */
export function createTranslator(
  locale: string,
  tables: Record<string, Messages> = locales,
): Translate {
  const table =
    tables[locale] ?? tables[locale.split("-")[0] ?? ""] ?? tables.en ?? en;
  return (key, params) =>
    table[key].replace(/\{(\w+)\}/g, (whole, name: string) =>
      params && name in params ? String(params[name]) : whole,
    );
}
