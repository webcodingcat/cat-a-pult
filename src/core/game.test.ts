import { describe, expect, test } from "vitest";
import {
  angleTowards,
  createGame,
  defaultConfig,
  type Game,
  type Point,
} from "./index.ts";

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
