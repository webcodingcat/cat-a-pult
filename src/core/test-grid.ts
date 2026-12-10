// Test helper: grids written as text. Imported only by tests.
import type { BubbleKind, Grid } from "./types.ts";

const colourTokens = ["r", "y", "g", "c", "b", "m"];

/** Rows from text: one string per row, tokens separated by spaces:
 *  r y g c b m = colour 0..5, "." = empty. */
export function gridRows(lines: string[]): (BubbleKind | null)[][] {
  return lines.map((line, r) =>
    line
      .trim()
      .split(/\s+/)
      .filter((token) => token !== "")
      .map((token) => {
        if (token === ".") return null;
        const colour = colourTokens.indexOf(token);
        if (colour < 0) {
          throw new Error(`unknown token "${token}" in row ${r}`);
        }
        return { type: "colour", colour };
      }),
  );
}

/** A Grid of `columns` (default 11) with these rows and parity; rows beyond
 *  the lines are not added. */
export function makeGrid(
  lines: string[],
  offsetParity: 0 | 1 = 0,
  columns = 11,
): Grid {
  const rows = gridRows(lines);
  rows.forEach((row, r) => {
    const length = (r + offsetParity) % 2 === 1 ? columns - 1 : columns;
    if (row.length !== length) {
      throw new Error(`row ${r} has ${row.length} cells, expected ${length}`);
    }
  });
  return { columns, offsetParity, rows };
}
