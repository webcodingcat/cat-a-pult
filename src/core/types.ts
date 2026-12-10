export type BubbleKind = { type: "colour"; colour: number }; // colour: 0..colours-1, index into the theme palette
export type Cell = { row: number; col: number };
export type Point = { x: number; y: number };

export interface Grid {
  readonly columns: number;
  readonly offsetParity: 0 | 1;
  readonly rows: ReadonlyArray<ReadonlyArray<BubbleKind | null>>; // row r has rowLength(r) entries
}

export interface GameConfig {
  columns: number;
  colours: number;
  startRows: number;
  fieldHeight: number;
  cannon: Point;
  loseRow: number;
  shotSpeed: number; // units/s
  minAimRad: number;
  maxAimRad: number;
  gaugeFullMs: number;
  gaugePerShot: number;
  gaugeShrinkPerRow: number;
  gaugeMinMs: number;
  pointsPerPop: number;
  pointsPerFall: number;
}

/** Optional start of a round: a given grid and cannon bubbles instead of random ones. */
export interface GameStart {
  /** Top rows of the grid; fewer than fieldHeight rows are padded with empty rows. Copied, never kept. */
  rows?: ReadonlyArray<ReadonlyArray<BubbleKind | null>>;
  offsetParity?: 0 | 1; // default 0
  current?: BubbleKind; // default: drawn from the colours on the grid
  next?: BubbleKind; // default: drawn from the colours on the grid
}

export interface Shot {
  x: number;
  y: number;
  vx: number;
  vy: number;
  kind: BubbleKind;
}

export interface GameState {
  phase: "aiming" | "flying" | "paused" | "over";
  grid: Grid;
  shot: Shot | null;
  aimAngle: number; // radians, 0 = right, π/2 = up; starts at π/2
  current: BubbleKind;
  next: BubbleKind;
  score: number;
  gauge: number; // 0..1
  rowsAdded: number;
  elapsedMs: number;
}

export type GameEvent =
  | { type: "fired" }
  | { type: "bounced"; x: number; y: number }
  | { type: "stuck"; cell: Cell }
  | { type: "popped"; cells: Cell[]; kind: BubbleKind }
  | { type: "fell"; cells: Cell[]; kinds: BubbleKind[] }
  | { type: "rowAdded" }
  | { type: "over" };

export interface Game {
  readonly config: Readonly<GameConfig>;
  readonly state: Readonly<GameState>;
  aim(angleRad: number): void;
  fire(): void;
  pause(): void;
  resume(): void;
  update(dtMs: number): GameEvent[];
}
