import {
  cellCentre,
  connectedGroup,
  floatingCells,
  nearestFreeCell,
  rowLength,
} from "./grid.ts";
import { createRandom } from "./random.ts";
import type {
  BubbleKind,
  Cell,
  Game,
  GameConfig,
  GameEvent,
  GameStart,
  GameState,
  Grid,
} from "./types.ts";

export function createGame(
  config: GameConfig,
  seed: number,
  start: GameStart = {},
): Game {
  const random = createRandom(seed);
  const columns = config.columns;
  const offsetParity = start.offsetParity ?? 0;
  const rows: (BubbleKind | null)[][] = [];
  for (let r = 0; r < config.fieldHeight; r++) {
    const length = (r + offsetParity) % 2 === 1 ? columns - 1 : columns;
    const given = start.rows?.[r];
    rows.push(
      Array.from({ length }, (_, c) =>
        start.rows ? (given?.[c] ?? null) : null,
      ),
    );
  }
  let grid = { columns, offsetParity, rows } as {
    columns: number;
    offsetParity: 0 | 1;
    rows: (BubbleKind | null)[][];
  } satisfies Grid;

  const colourSet = (): Set<number> => {
    const present = new Set<number>();
    for (const row of rows) for (const k of row) if (k) present.add(k.colour);
    return present;
  };
  const draw = (): BubbleKind => {
    const present = colourSet();
    const pool = present.size
      ? [...present].sort((x, y) => x - y)
      : Array.from({ length: config.colours }, (_, i) => i);
    return {
      type: "colour",
      colour: pool[Math.floor(random() * pool.length)] as number,
    };
  };
  if (!start.rows) {
    for (let r = 0; r < config.startRows; r++) {
      for (let c = 0; c < rowLength(grid, r); c++) {
        (rows[r] as (BubbleKind | null)[])[c] = {
          type: "colour",
          colour: Math.floor(random() * config.colours),
        };
      }
    }
  }

  const state: GameState = {
    phase: "aiming",
    grid,
    shot: null,
    aimAngle: Math.PI / 2,
    current: start.current ?? draw(),
    next: start.next ?? draw(),
    score: 0,
    gauge: 0,
    rowsAdded: 0,
    elapsedMs: 0,
  };

  const touches = (x: number, y: number): boolean => {
    if (y - 0.5 <= 0) return true;
    for (let row = 0; row < rows.length; row++) {
      for (let col = 0; col < rowLength(grid, row); col++) {
        if (!rows[row]?.[col]) continue;
        const c = cellCentre(grid, { row, col });
        if (Math.hypot(c.x - x, c.y - y) <= 1) return true;
      }
    }
    return false;
  };

  const clear = (cells: Cell[]) => {
    for (const c of cells) (rows[c.row] as (BubbleKind | null)[])[c.col] = null;
  };
  const resolve = (cell: Cell) => {
    const group = connectedGroup(grid, cell);
    if (group.length < 3) return;
    const kind = rows[cell.row]?.[cell.col] as BubbleKind;
    clear(group);
    pending.push({ type: "popped", cells: group, kind });
    state.score += config.pointsPerPop * group.length;
    const fallen = floatingCells(grid);
    if (fallen.length) {
      const kinds = fallen.map((c) => rows[c.row]?.[c.col] as BubbleKind);
      clear(fallen);
      pending.push({ type: "fell", cells: fallen, kinds });
      state.score += config.pointsPerFall * fallen.length;
    }
    const present = colourSet();
    if (!present.size) return;
    if (!present.has(state.current.colour)) state.current = draw();
    if (!present.has(state.next.colour)) state.next = draw();
  };

  const fillMs = () =>
    Math.max(
      config.gaugeMinMs,
      config.gaugeFullMs * (1 - config.gaugeShrinkPerRow) ** state.rowsAdded,
    );
  const addRow = () => {
    grid = { ...grid, offsetParity: grid.offsetParity === 0 ? 1 : 0 };
    state.grid = grid;
    rows.pop();
    rows.unshift(
      Array.from({ length: rowLength(grid, 0) }, () => ({
        type: "colour" as const,
        colour: Math.floor(random() * config.colours),
      })),
    );
    state.rowsAdded += 1;
    state.gauge = 0;
    pending.push({ type: "rowAdded" });
  };
  const settle = () => {
    if (state.shot) return;
    if (state.gauge >= 1) addRow();
    for (let r = config.loseRow; r < rows.length; r++) {
      if (rows[r]?.some((k) => k)) {
        state.phase = "over";
        pending.push({ type: "over" });
        return;
      }
    }
  };
  let pausedFrom: "aiming" | "flying" = "aiming";
  const maxStepMs = 5;
  let pending: GameEvent[] = [];

  return {
    config,
    state,
    aim(angleRad) {
      if (state.phase === "paused" || state.phase === "over") return;
      state.aimAngle = Math.min(
        config.maxAimRad,
        Math.max(config.minAimRad, angleRad),
      );
    },
    fire() {
      if (state.phase !== "aiming") return;
      state.gauge += config.gaugePerShot;
      state.shot = {
        x: config.cannon.x,
        y: config.cannon.y,
        vx: config.shotSpeed * Math.cos(state.aimAngle),
        vy: -config.shotSpeed * Math.sin(state.aimAngle),
        kind: state.current,
      };
      state.current = state.next;
      state.next = draw();
      state.phase = "flying";
      pending.push({ type: "fired" });
    },
    pause() {
      if (state.phase !== "aiming" && state.phase !== "flying") return;
      pausedFrom = state.phase;
      state.phase = "paused";
    },
    resume() {
      if (state.phase === "paused") state.phase = pausedFrom;
    },
    update(dtMs) {
      if (state.phase === "paused" || state.phase === "over") return [];
      state.elapsedMs += dtMs;
      state.gauge += dtMs / fillMs();
      let left = dtMs;
      while (state.shot && left > 0) {
        const step = Math.min(left, maxStepMs);
        left -= step;
        const shot = state.shot;
        shot.x += (shot.vx * step) / 1000;
        shot.y += (shot.vy * step) / 1000;
        if (shot.x - 0.5 <= 0 && shot.vx < 0) {
          shot.x = 1 - shot.x;
          shot.vx = -shot.vx;
          pending.push({ type: "bounced", x: shot.x, y: shot.y });
        } else if (shot.x + 0.5 >= columns && shot.vx > 0) {
          shot.x = 2 * columns - 1 - shot.x;
          shot.vx = -shot.vx;
          pending.push({ type: "bounced", x: shot.x, y: shot.y });
        }
        if (!touches(shot.x, shot.y)) continue;
        const cell = nearestFreeCell(grid, shot.x, shot.y);
        if (cell) {
          (rows[cell.row] as (BubbleKind | null)[])[cell.col] = shot.kind;
          pending.push({ type: "stuck", cell });
          resolve(cell);
        }
        state.shot = null;
        state.phase = "aiming";
      }
      settle();
      const events = pending;
      pending = [];
      return events;
    },
  };
}
