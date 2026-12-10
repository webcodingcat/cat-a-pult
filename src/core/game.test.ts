import { describe, expect, test } from "vitest";
import {
  angleTowards,
  type BubbleKind,
  type Cell,
  cellCentre,
  createGame,
  defaultConfig,
  type Game,
  type GameEvent,
  type GameStart,
  type Point,
  rowLength,
  type Shot,
} from "./index.ts";
import { gridRows } from "./test-grid.ts";

const deg = (d: number) => (d * Math.PI) / 180;
const cannon = defaultConfig.cannon;
const at = (dx: number, dy: number): Point => ({
  x: cannon.x + dx,
  y: cannon.y + dy,
});
const aimed = (game: Game, angle: number) => {
  game.aim(angle);
  return game.state.aimAngle;
};

describe("core/SHOT_01 aim", () => {
  const cases: {
    name: string;
    angle: (game: Game) => number;
    expected: number;
  }[] = [
    {
      name: "aim inside the range is kept",
      angle: (g) => aimed(g, deg(60)),
      expected: deg(60),
    },
    {
      name: "aim below 10° clamps to 10°",
      angle: (g) => aimed(g, deg(2)),
      expected: deg(10),
    },
    {
      name: "aim above 170° clamps to 170°",
      angle: (g) => aimed(g, deg(200)),
      expected: deg(170),
    },
    {
      name: "aim at a negative angle clamps to 10°",
      angle: (g) => aimed(g, -1),
      expected: deg(10),
    },
    {
      name: "target straight above",
      angle: () => angleTowards(defaultConfig, at(0, -10)),
      expected: deg(90),
    },
    {
      name: "target up right at 45°",
      angle: () => angleTowards(defaultConfig, at(2, -2)),
      expected: deg(45),
    },
    {
      name: "target up left at 135°",
      angle: () => angleTowards(defaultConfig, at(-2, -2)),
      expected: deg(135),
    },
    {
      name: "target up right at 30°",
      angle: () => angleTowards(defaultConfig, at(Math.sqrt(3), -1)),
      expected: deg(30),
    },
    {
      name: "target nearly level right",
      angle: () => angleTowards(defaultConfig, at(5, -0.1)),
      expected: deg(10),
    },
    {
      name: "target nearly level left",
      angle: () => angleTowards(defaultConfig, at(-5, -0.1)),
      expected: deg(170),
    },
    {
      name: "target level right",
      angle: () => angleTowards(defaultConfig, at(3, 0)),
      expected: deg(10),
    },
    {
      name: "target level left",
      angle: () => angleTowards(defaultConfig, at(-3, 0)),
      expected: deg(170),
    },
    {
      name: "target below right",
      angle: () => angleTowards(defaultConfig, at(2, 0.5)),
      expected: deg(10),
    },
    {
      name: "target below left",
      angle: () => angleTowards(defaultConfig, at(-2, 0.5)),
      expected: deg(170),
    },
  ];

  test.each(cases)("$name", ({ angle, expected }) => {
    expect(angle(createGame(defaultConfig, 1))).toBeCloseTo(expected, 6);
  });
});

test("core/SHOT_01 fire", () => {
  const game = createGame(defaultConfig, 7);
  expect(game.state.phase).toBe("aiming");
  const aim = deg(60);
  game.aim(aim);
  const current = game.state.current;
  const next = game.state.next;

  game.fire();
  expect(game.state.phase).toBe("flying");
  const shot = game.state.shot;
  expect(shot).not.toBeNull();
  if (!shot) return;
  expect(shot.x).toBeCloseTo(cannon.x);
  expect(shot.y).toBeCloseTo(cannon.y);
  expect(shot.kind).toEqual(current);
  expect(shot.vx).toBeCloseTo(defaultConfig.shotSpeed * Math.cos(aim));
  expect(shot.vy).toBeCloseTo(-defaultConfig.shotSpeed * Math.sin(aim));
  expect(game.state.current).toEqual(next);
  const nextAfterFire = game.state.next;

  // A second fire while the shot flies changes nothing.
  game.fire();
  expect(game.state.phase).toBe("flying");
  expect(game.state.current).toEqual(next);
  expect(game.state.next).toEqual(nextAfterFire);
  expect(game.state.shot?.x).toBeCloseTo(cannon.x);
  expect(game.state.shot?.y).toBeCloseTo(cannon.y);

  // The shot moves in the aim direction at shot speed.
  game.update(100);
  const moved = game.state.shot;
  expect(moved).not.toBeNull();
  expect(moved?.x).toBeCloseTo(
    cannon.x + 0.1 * defaultConfig.shotSpeed * Math.cos(aim),
    3,
  );
  expect(moved?.y).toBeCloseTo(
    cannon.y - 0.1 * defaultConfig.shotSpeed * Math.sin(aim),
    3,
  );

  // Once it leaves the field the cannon is ready again; deadline of 5 s game time.
  let simulatedMs = 0;
  while (game.state.phase === "flying" && simulatedMs < 5000) {
    game.update(1000 / 120);
    simulatedMs += 1000 / 120;
  }
  expect(game.state.phase).toBe("aiming");
  expect(game.state.shot).toBeNull();
});

const bubble = (colour: number): BubbleKind => ({ type: "colour", colour });
const red = bubble(0);
const yellow = bubble(1);
const green = bubble(2);
const frame = 1000 / 120;

/** Aims, fires and updates frame by frame until the cannon is ready again
 *  (deadline of 5 s game time); returns all events after the fire. */
function fly(
  game: Game,
  angle: number,
  onFrame?: (events: GameEvent[], before: Shot | null) => void,
): GameEvent[] {
  game.aim(angle);
  game.fire();
  expect(game.state.phase).toBe("flying");
  const events: GameEvent[] = [];
  let simulatedMs = 0;
  while (game.state.phase === "flying" && simulatedMs < 5000) {
    const before = game.state.shot ? { ...game.state.shot } : null;
    const step = game.update(frame);
    simulatedMs += frame;
    events.push(...step);
    onFrame?.(step, before);
  }
  expect(game.state.phase).toBe("aiming");
  return events;
}

const start = (lines: string[], extra: Partial<GameStart> = {}): GameStart => ({
  rows: gridRows(lines),
  ...extra,
});
const cellAt = (game: Game, cell: Cell) =>
  game.state.grid.rows[cell.row]?.[cell.col] ?? null;
const ofType = <T extends GameEvent["type"]>(events: GameEvent[], type: T) =>
  events.filter((e): e is Extract<GameEvent, { type: T }> => e.type === type);
const coloursOn = (game: Game) => {
  const colours = new Set<number>();
  for (const row of game.state.grid.rows) {
    for (const cell of row) if (cell) colours.add(cell.colour);
  }
  return colours;
};

// Rows of the default 11-column field, parity 0 (row 1 shifted, 10 cells).
// A red shot straight up from the cannon (x = 5.5) sticks in (0, 5).
const pairOfReds = ["g g g g r . b g g g g"];
const threeReds = ["g g g g r . r g g g g"];
// A red shot straight up sticks in (2, 5) next to (1, 4) and (2, 4) and pops
// them; (2, 3) and (3, 3) hang only from that group and fall; the greens in
// row 0 and the yellow (1, 0) still hang from row 0.
const popAndFall = [
  "g g g g g . . . . . .",
  "y . . . r . . . . .",
  ". . . y r . . . . . .",
  ". . . b . . . . . .",
];

describe("core/SHOT_02", () => {
  const cases = [
    { name: "right", angle: deg(20), wallX: 10.5, sign: 1 },
    { name: "left", angle: deg(160), wallX: 0.5, sign: -1 },
  ];

  test.each(cases)("$name", ({ angle, wallX, sign }) => {
    const game = createGame(defaultConfig, 3, start([]));
    const speed = defaultConfig.shotSpeed;
    let firstBounce: { before: Shot; after: Shot } | null = null;

    const events = fly(game, angle, (step, before) => {
      const shot = game.state.shot;
      if (shot) {
        expect(shot.x).toBeGreaterThanOrEqual(0);
        expect(shot.x).toBeLessThanOrEqual(defaultConfig.columns);
      }
      if (!firstBounce && before && shot && ofType(step, "bounced").length) {
        firstBounce = { before, after: { ...shot } };
      }
    });

    const bounced = ofType(events, "bounced");
    expect(bounced.length).toBeGreaterThan(0);
    expect(Math.abs((bounced[0]?.x ?? -1) - wallX)).toBeLessThanOrEqual(0.1);
    expect(firstBounce).not.toBeNull();
    if (!firstBounce) return;
    const { before, after } = firstBounce as { before: Shot; after: Shot };
    expect(Math.sign(before.vx)).toBe(sign);
    expect(Math.sign(after.vx)).toBe(-sign);
    expect(after.vx).toBeCloseTo(-before.vx, 6);
    expect(after.vy).toBeCloseTo(before.vy, 6);
    expect(after.vy).toBeCloseTo(-speed * Math.sin(angle), 6);
    expect(Math.hypot(after.vx, after.vy)).toBeCloseTo(speed, 6);
  });
});

describe("core/SHOT_03 stick", () => {
  const cases: { name: string; lines: string[]; cell: Cell }[] = [
    {
      name: "straight up under a bubble hanging from row 0",
      lines: ["r r r r r . . . . . .", ". . . . r . . . . ."],
      cell: { row: 2, col: 5 },
    },
    {
      name: "straight up into an empty column with an empty top row",
      lines: ["r r . . . . . . . . ."],
      cell: { row: 0, col: 5 },
    },
  ];

  test.each(cases)("$name", ({ lines, cell }) => {
    const game = createGame(
      defaultConfig,
      5,
      start(lines, { current: green, next: green }),
    );
    const events = fly(game, deg(90));

    expect(ofType(events, "stuck")).toEqual([{ type: "stuck", cell }]);
    expect(cellAt(game, cell)).toEqual(green);
    expect(game.state.shot).toBeNull();
    expect(game.state.phase).toBe("aiming");
  });
});

test("core/POP_01 pop", () => {
  const game = createGame(
    defaultConfig,
    5,
    start(threeReds, { current: red, next: green }),
  );
  const events = fly(game, deg(90));
  const cells = [
    { row: 0, col: 4 },
    { row: 0, col: 5 },
    { row: 0, col: 6 },
  ];
  expect(ofType(events, "popped")).toEqual([
    { type: "popped", cells, kind: red },
  ]);
  for (const cell of cells) expect(cellAt(game, cell)).toBeNull();

  // Only a pair: nothing pops and the shot stays.
  const pair = createGame(
    defaultConfig,
    5,
    start(pairOfReds, { current: red, next: green }),
  );
  const pairEvents = fly(pair, deg(90));
  expect(ofType(pairEvents, "stuck")).toHaveLength(1);
  expect(ofType(pairEvents, "popped")).toEqual([]);
  expect(cellAt(pair, { row: 0, col: 5 })).toEqual(red);
  expect(cellAt(pair, { row: 0, col: 4 })).toEqual(red);
});

test("core/POP_02 fall", () => {
  const game = createGame(
    defaultConfig,
    5,
    start(popAndFall, { current: red, next: green }),
  );
  const events = fly(game, deg(90));
  expect(ofType(events, "popped")).toHaveLength(1);
  const fallen = [
    { row: 2, col: 3 },
    { row: 3, col: 3 },
  ];
  expect(ofType(events, "fell")).toEqual([
    { type: "fell", cells: fallen, kinds: [bubble(1), bubble(4)] },
  ]);
  for (const cell of fallen) expect(cellAt(game, cell)).toBeNull();
  for (let c = 0; c < 5; c++) {
    expect(cellAt(game, { row: 0, col: c })).toEqual(green);
  }
  expect(cellAt(game, { row: 1, col: 0 })).toEqual(yellow);

  // A stick without a pop emits no fell.
  const pair = createGame(
    defaultConfig,
    5,
    start(pairOfReds, { current: red, next: green }),
  );
  expect(ofType(fly(pair, deg(90)), "fell")).toEqual([]);
});

test("core/ROUND_02", () => {
  const game = createGame(
    defaultConfig,
    5,
    start(popAndFall, { current: red, next: green }),
  );
  expect(game.state.score).toBe(0);
  const events = fly(game, deg(90));
  expect(ofType(events, "popped")[0]?.cells).toHaveLength(3);
  expect(ofType(events, "fell")[0]?.cells).toHaveLength(2);
  expect(game.state.score).toBe(70);

  // A stick without a pop leaves the score unchanged.
  const pair = createGame(
    defaultConfig,
    5,
    start(pairOfReds, { current: red, next: green }),
  );
  fly(pair, deg(90));
  expect(pair.state.score).toBe(0);
});

describe("core/SHOT_04", () => {
  test("a two-colour start grid hands out only those colours", () => {
    const tokens = ["r", "g"];
    const lines = [0, 1, 2].map((r) =>
      Array.from(
        { length: r % 2 === 1 ? 10 : 11 },
        (_, c) => tokens[Math.floor((c + r) / 2) % 2],
      ).join(" "),
    );
    const game = createGame(defaultConfig, 11, start(lines));
    const allowed = [red.colour, green.colour];
    const check = () => {
      expect(allowed).toContain(game.state.current.colour);
      expect(allowed).toContain(game.state.next.colour);
    };
    check();
    for (let i = 0; i < 30; i++) {
      // once the shots have cleared the field, any colour is allowed
      // (a new row brings all colours, so stop at the first one)
      if (coloursOn(game).size === 0 || game.state.rowsAdded > 0) break;
      fly(game, deg(30 + ((i * 37) % 121)));
      check();
    }
  });

  test("a vanished colour is replaced by one still present", () => {
    const game = createGame(
      defaultConfig,
      5,
      start(threeReds, { current: red, next: red }),
    );
    fly(game, deg(90));
    expect(coloursOn(game)).toEqual(new Set([green.colour]));
    expect(game.state.current).toEqual(green);
    expect(game.state.next).toEqual(green);
  });

  test("an emptied field hands out any of the six colours", () => {
    const seen = new Set<number>();
    for (let seed = 1; seed <= 60; seed++) {
      const game = createGame(
        defaultConfig,
        seed,
        start([". . . . r . r . . . ."], { current: red, next: red }),
      );
      fly(game, deg(90));
      expect(coloursOn(game).size).toBe(0);
      game.aim(deg(90));
      game.fire();
      seen.add(game.state.next.colour);
    }
    expect([...seen].sort()).toEqual([0, 1, 2, 3, 4, 5]);
  });
});

const tick = 10;

/** Updates in steps of `tick` for `ms` of game time; returns all events. */
function advance(game: Game, ms: number): GameEvent[] {
  const events: GameEvent[] = [];
  for (let t = 0; t < ms - 1e-9; t += tick) events.push(...game.update(tick));
  return events;
}

/** Updates in steps of `tick` until `done` holds for the events of a step
 *  (deadline `deadlineMs` of game time); returns the events of that step. */
function until(
  game: Game,
  done: (step: GameEvent[]) => boolean,
  deadlineMs: number,
): GameEvent[] {
  for (let t = 0; t < deadlineMs; t += tick) {
    const step = game.update(tick);
    if (done(step)) return step;
  }
  throw new Error(`condition not met within ${deadlineMs} ms of game time`);
}

const hasRow = (step: GameEvent[]) => ofType(step, "rowAdded").length > 0;

describe("core/ROW_01", () => {
  test("gauge fills", () => {
    const game = createGame(defaultConfig, 7, start(pairOfReds));
    expect(game.state.gauge).toBe(0);
    advance(game, 10000);
    expect(game.state.gauge).toBeCloseTo(0.5, 6);

    const shooter = createGame(defaultConfig, 7, start(pairOfReds));
    shooter.aim(deg(90));
    shooter.fire();
    expect(shooter.state.gauge).toBeCloseTo(0.08, 9);
  });

  test("row arrives", () => {
    const lines = [
      "r y . . . . . . . . g",
      "g . . . . . . . . b",
      ". . . . . c . . . . .",
    ];
    const game = createGame(defaultConfig, 9, start(lines));
    const before = game.state.grid;
    const beforeRows = before.rows.map((row) => [...row]);
    const step = until(game, hasRow, 25000);
    const grid = game.state.grid;

    expect(ofType(step, "rowAdded")).toHaveLength(1);
    expect(game.state.rowsAdded).toBe(1);
    expect(game.state.gauge).toBe(0);
    expect(grid.offsetParity).toBe(1);
    expect(grid.rows).toHaveLength(beforeRows.length);
    expect(grid.rows[0]).toHaveLength(rowLength(grid, 0));
    for (const cell of grid.rows[0] ?? []) {
      expect(cell?.type).toBe("colour");
      expect(cell?.colour).toBeGreaterThanOrEqual(0);
      expect(cell?.colour).toBeLessThan(defaultConfig.colours);
    }
    for (let r = 0; r < beforeRows.length - 1; r++) {
      expect(grid.rows[r + 1]).toEqual(beforeRows[r]);
    }
    for (const [r, row] of beforeRows.slice(0, 3).entries()) {
      for (const [c, cell] of row.entries()) {
        if (!cell) continue;
        const oldX = cellCentre(before, { row: r, col: c }).x;
        const newX = cellCentre(grid, { row: r + 1, col: c }).x;
        expect(newX).toBeCloseTo(oldX, 9);
      }
    }

    // A full gauge while a shot flies: the row waits until the shot sticks.
    const flying = createGame(
      defaultConfig,
      9,
      start(["r r . . . . . . . . ."], { current: green, next: green }),
    );
    until(flying, () => flying.state.gauge >= 0.93, 25000);
    flying.aim(deg(90));
    flying.fire();
    expect(flying.state.gauge).toBeGreaterThanOrEqual(1);
    const landing = until(
      flying,
      (step) => {
        if (ofType(step, "stuck").length === 0) {
          expect(hasRow(step)).toBe(false);
          expect(flying.state.rowsAdded).toBe(0);
          return false;
        }
        return true;
      },
      5000,
    );
    const types = landing.map((e) => e.type);
    expect(types).toContain("rowAdded");
    expect(types.indexOf("rowAdded")).toBeGreaterThan(types.indexOf("stuck"));
    expect(flying.state.rowsAdded).toBe(1);
    expect(flying.state.gauge).toBe(0);
    expect(cellAt(flying, { row: 1, col: 5 })).toEqual(green);
  });
});

describe("core/ROW_02 fills faster", () => {
  // A lose row the grid never reaches, so rows can keep arriving.
  const config = { ...defaultConfig, loseRow: 1000 };
  const cases = [
    { rowsAdded: 0, fillMs: 20000 },
    { rowsAdded: 1, fillMs: 19400 },
    { rowsAdded: 10, fillMs: 20000 * 0.97 ** 10 },
    { rowsAdded: 40, fillMs: 8000 },
  ];

  test.each(cases)("$rowsAdded rows added", ({ rowsAdded, fillMs }) => {
    const game = createGame(config, 11, start(pairOfReds));
    while (game.state.rowsAdded < rowsAdded) {
      until(game, hasRow, 25000);
    }
    expect(game.state.rowsAdded).toBe(rowsAdded);
    expect(game.state.gauge).toBe(0);
    advance(game, 1000);
    expect(game.state.gauge).toBeCloseTo(1000 / fillMs, 6);
  });
});

/** A column hanging from row 0 straight above the cannon down to row 13:
 *  rows 0..11 alternate yellow and blue, rows 12 and 13 are red. A shot
 *  straight up sticks in (14, 5). */
const columnToRow13 = Array.from({ length: 14 }, (_, r) => {
  const length = r % 2 === 0 ? 11 : 10;
  const col = r % 2 === 0 ? 5 : 4;
  const token = r >= 12 ? "r" : r % 2 === 0 ? "y" : "b";
  return Array.from({ length }, (_, c) => (c === col ? token : ".")).join(" ");
});

describe("core/ROUND_01 lose line", () => {
  const cases: {
    name: string;
    shot: BubbleKind | null;
    over: boolean;
  }[] = [
    { name: "a shot sticks in row 14", shot: green, over: true },
    { name: "a new row pushes a bubble into row 14", shot: null, over: true },
    { name: "a shot whose group pops in row 14", shot: red, over: false },
  ];

  test.each(cases)("$name", ({ shot, over }) => {
    const kind = shot ?? green;
    const game = createGame(
      defaultConfig,
      13,
      start(columnToRow13, { current: kind, next: green }),
    );
    let last: GameEvent[];
    if (shot) {
      game.aim(deg(90));
      game.fire();
      last = until(game, (step) => ofType(step, "stuck").length > 0, 5000);
    } else {
      last = until(game, hasRow, 25000);
    }

    if (!over) {
      expect(ofType(last, "popped")[0]?.cells).toContainEqual({
        row: 14,
        col: 5,
      });
      expect(ofType(last, "over")).toEqual([]);
      expect(game.state.phase).toBe("aiming");
      return;
    }

    expect(game.state.phase).toBe("over");
    expect(last.at(-1)).toEqual({ type: "over" });
    expect(ofType(last, "over")).toHaveLength(1);
    const { gauge, elapsedMs, aimAngle } = game.state;
    expect(game.update(1000)).toEqual([]);
    expect(game.state.gauge).toBe(gauge);
    expect(game.state.elapsedMs).toBe(elapsedMs);
    game.aim(deg(30));
    expect(game.state.aimAngle).toBe(aimAngle);
    game.fire();
    expect(game.state.phase).toBe("over");
    expect(game.state.shot).toBeNull();
    expect(game.update(1000)).toEqual([]);
  });
});

describe("core/ROUND_05 pause", () => {
  const cases = [
    { name: "paused while aiming", phase: "aiming" as const },
    { name: "paused while flying", phase: "flying" as const },
  ];

  test.each(cases)("$name", ({ phase }) => {
    const game = createGame(
      defaultConfig,
      17,
      start(pairOfReds, { current: green, next: green }),
    );
    advance(game, 1000);
    if (phase === "flying") {
      game.aim(deg(80));
      game.fire();
      advance(game, 100);
    }
    expect(game.state.phase).toBe(phase);

    game.pause();
    expect(game.state.phase).toBe("paused");
    const { gauge, elapsedMs, aimAngle } = game.state;
    const shot = game.state.shot ? { ...game.state.shot } : null;
    expect(advance(game, 2000)).toEqual([]);
    game.aim(deg(30));
    game.fire();
    expect(game.update(500)).toEqual([]);
    expect(game.state.phase).toBe("paused");
    expect(game.state.gauge).toBe(gauge);
    expect(game.state.elapsedMs).toBe(elapsedMs);
    expect(game.state.aimAngle).toBe(aimAngle);
    expect(game.state.shot).toEqual(shot);

    game.resume();
    expect(game.state.phase).toBe(phase);
    game.update(tick);
    expect(game.state.elapsedMs).toBeCloseTo(elapsedMs + tick, 6);
    expect(game.state.gauge).toBeGreaterThan(gauge);
    if (phase === "flying") {
      expect(game.state.shot?.y).toBeLessThan(shot?.y ?? 0);
      until(game, (step) => ofType(step, "stuck").length > 0, 5000);
      expect(game.state.phase).toBe("aiming");
    } else {
      game.aim(deg(60));
      expect(game.state.aimAngle).toBeCloseTo(deg(60), 9);
    }
  });
});
