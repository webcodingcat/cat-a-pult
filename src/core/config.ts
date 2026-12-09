import type { GameConfig, Point } from "./types.ts";

const columns = 11;
const deg = (d: number) => (d * Math.PI) / 180;

export const defaultConfig: GameConfig = {
  columns,
  colours: 6,
  startRows: 8,
  fieldHeight: 15,
  cannon: { x: columns / 2, y: 14.25 },
  loseRow: 14,
  shotSpeed: 18,
  minAimRad: deg(10),
  maxAimRad: deg(170),
  gaugeFullMs: 20000,
  gaugePerShot: 0.08,
  gaugeShrinkPerRow: 0.03,
  gaugeMinMs: 8000,
  pointsPerPop: 10,
  pointsPerFall: 20,
};

export function fieldSize(config: GameConfig): {
  width: number;
  height: number;
} {
  return { width: config.columns, height: config.fieldHeight };
}

export function angleTowards(config: GameConfig, p: Point): number {
  const dx = p.x - config.cannon.x;
  const dy = config.cannon.y - p.y; // up is positive
  if (dy <= 0) return dx > 0 ? config.minAimRad : config.maxAimRad;
  const angle = Math.atan2(dy, dx);
  return Math.min(config.maxAimRad, Math.max(config.minAimRad, angle));
}
