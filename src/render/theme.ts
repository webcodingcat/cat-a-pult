export const theme = {
  background: "#0a0a14",
  field: "#11111f",
  line: "#2a2a4a",
  accent: "#00f0ff",
  danger: "#ff2b6b",
  bubbles: ["#ff2a2a", "#ffee00", "#2bff4a", "#00e5ff", "#4d5bff", "#ff2bd6"],
} as const;

/** Glow margin around the disc, as a fraction of the disc diameter. */
export const GLOW_MARGIN = 0.3;

/**
 * One pre-rendered bubble per colour: a glowing disc with a white highlight.
 * The sprite is larger than the disc by GLOW_MARGIN on each side.
 */
export function buildSprites(
  radiusPx: number,
  dpr: number,
): HTMLCanvasElement[] {
  const disc = Math.max(1, Math.ceil(radiusPx * 2 * dpr));
  const margin = Math.ceil(disc * GLOW_MARGIN);
  const size = disc + 2 * margin;
  const r = disc / 2;
  const c = size / 2;
  return theme.bubbles.map((colour) => {
    const sprite = document.createElement("canvas");
    sprite.width = size;
    sprite.height = size;
    const ctx = sprite.getContext("2d");
    if (!ctx) return sprite;
    ctx.fillStyle = colour;
    ctx.shadowColor = colour;
    ctx.shadowBlur = margin * 0.8;
    ctx.beginPath();
    ctx.arc(c, c, r * 0.94, 0, Math.PI * 2);
    ctx.fill();
    ctx.shadowBlur = 0;
    ctx.shadowColor = "transparent";
    ctx.fillStyle = "rgba(255, 255, 255, 0.75)";
    ctx.beginPath();
    ctx.arc(c - r * 0.32, c - r * 0.36, r * 0.22, 0, Math.PI * 2);
    ctx.fill();
    return sprite;
  });
}
