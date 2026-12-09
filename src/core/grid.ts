import type { Cell, Grid, Point } from "./types.ts";

const ROW_HEIGHT = Math.sqrt(3) / 2;

function shifted(grid: Grid, row: number): boolean {
  return (row + grid.offsetParity) % 2 === 1;
}

export function rowLength(grid: Grid, row: number): number {
  return shifted(grid, row) ? grid.columns - 1 : grid.columns;
}

export function cellCentre(grid: Grid, cell: Cell): Point {
  return {
    x: shifted(grid, cell.row) ? cell.col + 1 : cell.col + 0.5,
    y: 0.5 + cell.row * ROW_HEIGHT,
  };
}

export function neighbours(grid: Grid, cell: Cell): Cell[] {
  const { x } = cellCentre(grid, cell);
  const result: Cell[] = [];
  const add = (row: number, col: number) => {
    if (
      row >= 0 &&
      row < grid.rows.length &&
      col >= 0 &&
      col < rowLength(grid, row)
    ) {
      result.push({ row, col });
    }
  };
  add(cell.row, cell.col - 1);
  add(cell.row, cell.col + 1);
  for (const row of [cell.row - 1, cell.row + 1]) {
    if (row < 0 || row >= grid.rows.length) continue;
    const offset = shifted(grid, row) ? 1 : 0.5;
    add(row, x - 0.5 - offset);
    add(row, x + 0.5 - offset);
  }
  return result;
}
