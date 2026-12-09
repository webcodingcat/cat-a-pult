import { expect, test } from "vitest";
import {
  cellCentre,
  createGame,
  defaultConfig,
  type GameConfig,
  rowLength,
} from "./index.ts";

const rowHeight = Math.sqrt(3) / 2;

test("core/FIELD_01", () => {
  const configs: GameConfig[] = [
    defaultConfig,
    { ...defaultConfig, startRows: 3, colours: 2 },
  ];
  for (const config of configs) {
    const { grid } = createGame(config, 42).state;
    expect(grid.columns).toBe(config.columns);

    for (let r = 0; r < config.startRows; r++) {
      const row = grid.rows[r];
      expect(row, `row ${r}`).toBeDefined();
      const shifted = r % 2 === 1;
      const length = shifted ? config.columns - 1 : config.columns;
      expect(rowLength(grid, r), `length of row ${r}`).toBe(length);
      expect(row).toHaveLength(length);

      for (let c = 0; c < length; c++) {
        const bubble = row?.[c];
        expect(bubble, `bubble ${r}/${c}`).not.toBeNull();
        expect(bubble?.type).toBe("colour");
        expect(bubble?.colour).toBeGreaterThanOrEqual(0);
        expect(bubble?.colour).toBeLessThan(config.colours);
        expect(Number.isInteger(bubble?.colour)).toBe(true);

        const centre = cellCentre(grid, { row: r, col: c });
        expect(centre.x).toBeCloseTo(shifted ? c + 1 : c + 0.5);
        expect(centre.y).toBeCloseTo(0.5 + r * rowHeight);
      }
    }

    // A shifted row's centres sit half a unit right of the unshifted row above.
    const above = cellCentre(grid, { row: 0, col: 0 });
    const below = cellCentre(grid, { row: 1, col: 0 });
    expect(below.x - above.x).toBeCloseTo(0.5);

    for (let r = config.startRows; r < grid.rows.length; r++) {
      for (const cell of grid.rows[r] ?? []) {
        expect(cell, `row ${r} below the start rows`).toBeNull();
      }
    }
  }
});
