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

function occupied(grid: Grid, cell: Cell) {
  return grid.rows[cell.row]?.[cell.col] ?? null;
}

function sorted(cells: Cell[]): Cell[] {
  return cells.sort((a, b) => a.row - b.row || a.col - b.col);
}

export function nearestFreeCell(grid: Grid, x: number, y: number): Cell | null {
  let best: Cell | null = null;
  let bestDistance = Infinity;
  for (let row = 0; row < grid.rows.length; row++) {
    for (let col = 0; col < rowLength(grid, row); col++) {
      const cell = { row, col };
      if (occupied(grid, cell)) continue;
      if (row > 0 && !neighbours(grid, cell).some((n) => occupied(grid, n))) {
        continue;
      }
      const c = cellCentre(grid, cell);
      const distance = (c.x - x) ** 2 + (c.y - y) ** 2;
      if (distance < bestDistance) {
        best = cell;
        bestDistance = distance;
      }
    }
  }
  return best;
}

function reach(
  grid: Grid,
  starts: Cell[],
  allowed: (cell: Cell) => boolean,
): Cell[] {
  const seen = new Set<string>();
  const found: Cell[] = [];
  const queue = [...starts];
  for (const s of starts) seen.add(`${s.row},${s.col}`);
  while (queue.length > 0) {
    const cell = queue.pop() as Cell;
    found.push(cell);
    for (const n of neighbours(grid, cell)) {
      const key = `${n.row},${n.col}`;
      if (seen.has(key) || !allowed(n)) continue;
      seen.add(key);
      queue.push(n);
    }
  }
  return found;
}

export function connectedGroup(grid: Grid, cell: Cell): Cell[] {
  const kind = occupied(grid, cell);
  if (!kind) return [];
  return sorted(
    reach(grid, [cell], (n) => occupied(grid, n)?.colour === kind.colour),
  );
}

export function floatingCells(grid: Grid): Cell[] {
  const roots: Cell[] = [];
  for (let col = 0; col < rowLength(grid, 0); col++) {
    if (occupied(grid, { row: 0, col })) roots.push({ row: 0, col });
  }
  const held = new Set(
    reach(grid, roots, (n) => occupied(grid, n) !== null).map(
      (c) => `${c.row},${c.col}`,
    ),
  );
  const result: Cell[] = [];
  grid.rows.forEach((line, row) => {
    line.forEach((kind, col) => {
      if (kind && !held.has(`${row},${col}`)) result.push({ row, col });
    });
  });
  return result;
}
