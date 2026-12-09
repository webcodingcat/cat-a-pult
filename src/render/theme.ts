export const theme = {
  background: "#0a0a14",
  field: "#11111f",
  line: "#2a2a4a",
  accent: "#00f0ff",
  danger: "#ff2b6b",
  bubbles: ["#ff2a2a", "#ffee00", "#2bff4a", "#00e5ff", "#4d5bff", "#ff2bd6"],
} as const;

/** One pre-rendered bubble per colour: a filled disc with a white highlight. */
export function buildSprites(
  radiusPx: number,
  dpr: number,
): HTMLCanvasElement[] {
  const size = Math.max(1, Math.ceil(radiusPx * 2 * dpr));
  const r = size / 2;
  return theme.bubbles.map((colour) => {
    const sprite = document.createElement("canvas");
    sprite.width = size;
    sprite.height = size;
    const ctx = sprite.getContext("2d");
    if (!ctx) return sprite;
    ctx.fillStyle = colour;
    ctx.beginPath();
    ctx.arc(r, r, r * 0.94, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = "rgba(255, 255, 255, 0.75)";
    ctx.beginPath();
    ctx.arc(r * 0.68, r * 0.64, r * 0.22, 0, Math.PI * 2);
    ctx.fill();
    return sprite;
  });
}
