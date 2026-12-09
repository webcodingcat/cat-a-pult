import { createRandom } from "./random.ts";
import type {
  BubbleKind,
  Game,
  GameConfig,
  GameEvent,
  GameState,
  Grid,
} from "./types.ts";

export function createGame(config: GameConfig, seed: number): Game {
  const random = createRandom(seed);
  const draw = (): BubbleKind => ({
    type: "colour",
    colour: Math.floor(random() * config.colours),
  });

  const columns = config.columns;
  const rows: (BubbleKind | null)[][] = [];
  for (let r = 0; r < config.fieldHeight; r++) {
    const length = r % 2 === 1 ? columns - 1 : columns;
    rows.push(
      Array.from({ length }, () => (r < config.startRows ? draw() : null)),
    );
  }
  const grid: Grid = { columns, offsetParity: 0, rows };

  const state: GameState = {
    phase: "aiming",
    grid,
    shot: null,
    aimAngle: Math.PI / 2,
    current: draw(),
    next: draw(),
    score: 0,
    gauge: 0,
    rowsAdded: 0,
    elapsedMs: 0,
  };

  const maxStepMs = 5;
  let pending: GameEvent[] = [];

  return {
    config,
    state,
    aim(angleRad) {
      state.aimAngle = Math.min(
        config.maxAimRad,
        Math.max(config.minAimRad, angleRad),
      );
    },
    fire() {
      if (state.phase !== "aiming") return;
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
    pause() {},
    resume() {},
    update(dtMs) {
      state.elapsedMs += dtMs;
      let left = dtMs;
      while (state.shot && left > 0) {
        const step = Math.min(left, maxStepMs);
        left -= step;
        const shot = state.shot;
        shot.x += (shot.vx * step) / 1000;
        shot.y += (shot.vy * step) / 1000;
        if (shot.x < 0 || shot.x > columns || shot.y < 0) {
          state.shot = null;
          state.phase = "aiming";
        }
      }
      const events = pending;
      pending = [];
      return events;
    },
  };
}
