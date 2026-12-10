import type { BubbleKind, GameConfig, GameEvent, GameState } from "../core";
import { cellCentre, rowLength } from "../core";
import { buildSprites, theme } from "./theme.ts";

export interface Renderer {
  resize(): void;
  handle(events: GameEvent[]): void;
  draw(state: Readonly<GameState>, nowMs: number): void;
  toField(clientX: number, clientY: number): { x: number; y: number };
}

export function createRenderer(
  canvas: HTMLCanvasElement,
  config: Readonly<GameConfig>,
  hudHeight = 0,
): Renderer {
  const ctx = canvas.getContext("2d");
  if (!ctx) throw new Error("2d canvas is not available");
  const width = config.columns;
  const height = config.fieldHeight;
  let scale = 1; // device pixels per field unit
  let sprites: HTMLCanvasElement[] = [];

  // Pop and fall animations on an own clock that stands still while paused.
  interface Anim {
    kind: BubbleKind;
    x: number;
    y: number;
    start: number;
    type: "pop" | "fall";
  }
  const POP_MS = 250;
  const FALL_MS = 400;
  const FALL_UNITS = 4;
  let anims: Anim[] = [];
  let animClock = 0;
  let lastNow: number | null = null;
  let grid: Readonly<GameState>["grid"] | null = null;

  function resize(): void {
    const vw = window.innerWidth;
    const vh = window.innerHeight - hudHeight;
    const cssW = Math.min(vw, (vh * width) / height);
    const cssH = (cssW * height) / width;
    const dpr = window.devicePixelRatio || 1;
    canvas.style.width = `${cssW}px`;
    canvas.style.height = `${cssH}px`;
    canvas.width = Math.round(cssW * dpr);
    canvas.height = Math.round(cssH * dpr);
    scale = canvas.width / width;
    sprites = buildSprites((0.5 * scale) / dpr, dpr);
  }

  function bubble(kind: BubbleKind, x: number, y: number, size = 1): void {
    const sprite = sprites[kind.colour];
    if (!sprite || !ctx) return;
    if (size === 1) {
      // At its drawn size on whole pixels: a plain copy, no resampling.
      const left = Math.round(x * scale - sprite.width / 2);
      const top = Math.round(y * scale - sprite.height / 2);
      ctx.drawImage(sprite, left, top);
      return;
    }
    // The sprite is the disc plus its glow margin; the disc stays `size` wide.
    const w = sprite.width * size;
    const h = sprite.height * size;
    ctx.drawImage(sprite, x * scale - w / 2, y * scale - h / 2, w, h);
  }

  function handle(events: GameEvent[]): void {
    if (!grid) return;
    for (const e of events) {
      if (e.type !== "popped" && e.type !== "fell") continue;
      e.cells.forEach((cell, i) => {
        const kind = e.type === "popped" ? e.kind : e.kinds[i];
        if (!kind || !grid) return;
        const p = cellCentre(grid, cell);
        anims.push({
          kind,
          x: p.x,
          y: p.y,
          start: animClock,
          type: e.type === "popped" ? "pop" : "fall",
        });
      });
    }
  }

  function drawAnims(): void {
    if (!ctx) return;
    anims = anims.filter(
      (a) => animClock - a.start < (a.type === "pop" ? POP_MS : FALL_MS),
    );
    for (const a of anims) {
      const age = animClock - a.start;
      ctx.save();
      if (a.type === "pop") {
        const f = age / POP_MS;
        ctx.globalAlpha = 1 - f;
        bubble(a.kind, a.x, a.y, 1 + 0.3 * f);
      } else {
        const f = age / FALL_MS;
        ctx.globalAlpha = 1 - f;
        bubble(a.kind, a.x, a.y + FALL_UNITS * f * f);
      }
      ctx.restore();
    }
  }

  function draw(state: Readonly<GameState>, nowMs: number): void {
    if (!ctx) return;
    if (lastNow !== null && state.phase !== "paused") {
      animClock += Math.min(Math.max(nowMs - lastNow, 0), 100);
    }
    lastNow = nowMs;
    grid = state.grid;
    canvas.dataset.phase = state.phase;
    canvas.dataset.aim = ((state.aimAngle * 180) / Math.PI).toFixed(1);
    ctx.fillStyle = theme.field;
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    const rows = state.grid.rows;
    for (let r = 0; r < rows.length; r++) {
      for (let c = 0; c < rowLength(state.grid, r); c++) {
        const kind = rows[r]?.[c];
        if (!kind) continue;
        const p = cellCentre(state.grid, { row: r, col: c });
        bubble(kind, p.x, p.y);
      }
    }

    drawAnims();

    // Lose line at the top edge of row loseRow.
    const loseY =
      cellCentre(state.grid, { row: config.loseRow, col: 0 }).y - 0.5;
    ctx.save();
    ctx.strokeStyle = theme.danger;
    ctx.lineWidth = Math.max(1, 0.05 * scale);
    ctx.beginPath();
    ctx.moveTo(0, loseY * scale);
    ctx.lineTo(canvas.width, loseY * scale);
    ctx.stroke();
    ctx.restore();

    const cx = config.cannon.x;
    const cy = config.cannon.y;
    const dx = Math.cos(state.aimAngle);
    const dy = -Math.sin(state.aimAngle);

    // Aiming line to the side wall or the top.
    let t = Number.POSITIVE_INFINITY;
    if (dx > 1e-9) t = Math.min(t, (width - cx) / dx);
    if (dx < -1e-9) t = Math.min(t, -cx / dx);
    if (dy < -1e-9) t = Math.min(t, -cy / dy);
    ctx.save();
    ctx.strokeStyle = theme.accent;
    ctx.globalAlpha = 0.6;
    ctx.lineWidth = Math.max(1, 0.08 * scale);
    ctx.setLineDash([0.3 * scale, 0.3 * scale]);
    ctx.beginPath();
    ctx.moveTo(cx * scale, cy * scale);
    ctx.lineTo((cx + dx * t) * scale, (cy + dy * t) * scale);
    ctx.stroke();
    ctx.restore();

    // Cannon barrel, turned to the aim.
    ctx.save();
    ctx.translate(cx * scale, cy * scale);
    ctx.rotate(Math.atan2(dy, dx));
    ctx.fillStyle = theme.line;
    ctx.strokeStyle = theme.accent;
    ctx.lineWidth = Math.max(1, 0.06 * scale);
    ctx.beginPath();
    ctx.rect(0, -0.3 * scale, 1.1 * scale, 0.6 * scale);
    ctx.fill();
    ctx.stroke();
    ctx.restore();

    bubble(state.current, cx, cy);
    bubble(state.next, cx - 1.3, cy, 0.75);
    if (state.shot) bubble(state.shot.kind, state.shot.x, state.shot.y);
  }

  function toField(clientX: number, clientY: number): { x: number; y: number } {
    const rect = canvas.getBoundingClientRect();
    return {
      x: ((clientX - rect.left) / rect.width) * width,
      y: ((clientY - rect.top) / rect.height) * height,
    };
  }

  window.addEventListener("resize", resize);
  resize();

  return {
    resize,
    handle,
    draw,
    toField,
  };
}
