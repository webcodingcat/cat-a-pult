import { describe, expect, test } from "vitest";
import {
  type Cell,
  cellCentre,
  connectedGroup,
  createGame,
  defaultConfig,
  floatingCells,
  type GameConfig,
  nearestFreeCell,
  rowLength,
} from "./index.ts";
import { makeGrid } from "./test-grid.ts";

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

// Grids below have 5 columns: unshifted rows hold 5 cells, shifted rows 4.
const rowY = (r: number) => 0.5 + r * rowHeight;

describe("core/SHOT_03 nearest free cell", () => {
  const cases: {
    name: string;
    lines: string[];
    point: { x: number; y: number };
    expected: Cell | null;
  }[] = [
    {
      name: "point under a bubble gives the cell below it",
      lines: [". . r . .", ". . . .", ". . . . ."],
      point: { x: 2.4, y: 1.5 },
      expected: { row: 1, col: 1 },
    },
    {
      name: "point beside a bubble in a shifted row",
      lines: [". r . . .", ". r . .", ". . . . ."],
      point: { x: 3.1, y: 1.4 },
      expected: { row: 1, col: 2 },
    },
    {
      name: "gap in the top row",
      lines: ["r r . r r", ". . . ."],
      point: { x: 2.5, y: 0.6 },
      expected: { row: 0, col: 2 },
    },
    {
      name: "an occupied closer cell is skipped",
      lines: ["r r r r r", ". . . .", ". . . . ."],
      point: { x: 2.4, y: 0.6 },
      expected: { row: 1, col: 1 },
    },
    {
      name: "a free cell with no neighbour and not in row 0 is skipped",
      lines: ["r . . . .", ". . . .", ". . . . ."],
      point: { x: 3.5, y: rowY(2) },
      expected: { row: 0, col: 3 },
    },
    {
      name: "a full grid gives null",
      lines: ["r r r r r", "r r r r"],
      point: { x: 2.5, y: 1 },
      expected: null,
    },
  ];

  test.each(cases)("$name", ({ lines, point, expected }) => {
    const grid = makeGrid(lines, 0, 5);
    expect(nearestFreeCell(grid, point.x, point.y)).toEqual(expected);
  });
});

describe("core/POP_01 group", () => {
  const cases: {
    name: string;
    lines: string[];
    parity: 0 | 1;
    start: Cell;
    expected: Cell[];
  }[] = [
    {
      name: "a straight line",
      lines: ["r r r g g"],
      parity: 0,
      start: { row: 0, col: 1 },
      expected: [
        { row: 0, col: 0 },
        { row: 0, col: 1 },
        { row: 0, col: 2 },
      ],
    },
    {
      name: "a group linked across a shifted row",
      lines: ["r g g g g", "r g g g", ". r . . ."],
      parity: 0,
      start: { row: 0, col: 0 },
      expected: [
        { row: 0, col: 0 },
        { row: 1, col: 0 },
        { row: 2, col: 1 },
      ],
    },
    {
      name: "a same-colour cell touching only through another colour is left out",
      lines: ["r r g r .", "g g . ."],
      parity: 0,
      start: { row: 0, col: 0 },
      expected: [
        { row: 0, col: 0 },
        { row: 0, col: 1 },
      ],
    },
    {
      name: "an empty start cell gives []",
      lines: [". r r . ."],
      parity: 0,
      start: { row: 0, col: 0 },
      expected: [],
    },
    {
      name: "parity 1 gives the same group for the same bubbles",
      lines: ["r g g g", "g r g g g", "r g g g"],
      parity: 1,
      start: { row: 0, col: 0 },
      expected: [
        { row: 0, col: 0 },
        { row: 1, col: 1 },
        { row: 2, col: 0 },
      ],
    },
  ];

  test.each(cases)("$name", ({ lines, parity, start, expected }) => {
    const grid = makeGrid(lines, parity, 5);
    expect(connectedGroup(grid, start)).toEqual(expected);
  });
});

describe("core/POP_02 floating", () => {
  const cases: { name: string; lines: string[]; expected: Cell[] }[] = [
    {
      name: "everything hanging gives []",
      lines: ["r g b r g", "g . b .", ". . r . ."],
      expected: [],
    },
    {
      name: "a cluster cut off below a gap is returned",
      lines: ["r r r r r", ". . . .", "g b . . ."],
      expected: [
        { row: 2, col: 0 },
        { row: 2, col: 1 },
      ],
    },
    {
      name: "a cell held only diagonally through a shifted row stays",
      lines: ["r . . . .", "g . . .", ". b . y ."],
      expected: [{ row: 2, col: 3 }],
    },
    {
      name: "an empty grid gives []",
      lines: [". . . . .", ". . . ."],
      expected: [],
    },
  ];

  test.each(cases)("$name", ({ lines, expected }) => {
    expect(floatingCells(makeGrid(lines, 0, 5))).toEqual(expected);
  });
});
