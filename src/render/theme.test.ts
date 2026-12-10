import { describe, expect, test } from "vitest";
import { theme } from "./theme.ts";

type Lab = { l: number; a: number; b: number };

/** sRGB "#rrggbb" to CIELAB with the D65 white point. */
function toLab(hex: string): Lab {
  const match = /^#([0-9a-f]{2})([0-9a-f]{2})([0-9a-f]{2})$/i.exec(hex);
  if (!match) throw new Error(`not a #rrggbb colour: ${hex}`);
  const [r, g, b] = [match[1], match[2], match[3]].map((h) => {
    const c = Number.parseInt(h ?? "0", 16) / 255;
    return c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4;
  }) as [number, number, number];
  const x = 0.4124564 * r + 0.3575761 * g + 0.1804375 * b;
  const y = 0.2126729 * r + 0.7151522 * g + 0.072175 * b;
  const z = 0.0193339 * r + 0.119192 * g + 0.9503041 * b;
  const white = { x: 0.95047, y: 1, z: 1.08883 };
  const f = (t: number) =>
    t > (6 / 29) ** 3 ? Math.cbrt(t) : t / (3 * (6 / 29) ** 2) + 4 / 29;
  const fx = f(x / white.x);
  const fy = f(y / white.y);
  const fz = f(z / white.z);
  return { l: 116 * fy - 16, a: 500 * (fx - fy), b: 200 * (fy - fz) };
}

/** CIE76 colour difference. */
function deltaE(p: Lab, q: Lab): number {
  return Math.hypot(p.l - q.l, p.a - q.a, p.b - q.b);
}

describe("render/LOOK_03", () => {
  test("colours contrast", () => {
    expect(theme.bubbles).toHaveLength(6);
    const labs = theme.bubbles.map(toLab);
    const pairs: string[] = [];
    for (let i = 0; i < labs.length; i++) {
      for (let j = i + 1; j < labs.length; j++) {
        const p = labs[i];
        const q = labs[j];
        if (!p || !q) throw new Error("missing colour");
        const d = deltaE(p, q);
        pairs.push(`${theme.bubbles[i]}-${theme.bubbles[j]}`);
        expect(
          d,
          `${theme.bubbles[i]} to ${theme.bubbles[j]}`,
        ).toBeGreaterThanOrEqual(50);
      }
    }
    expect(pairs).toHaveLength(15);
  });
});
