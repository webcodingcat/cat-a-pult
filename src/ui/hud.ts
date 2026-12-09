export interface Hud {
  /** Height in CSS pixels the HUD row takes above the field. */
  readonly height: number;
  update(score: number): void;
}

export const HUD_HEIGHT = 48;

/** The HUD row with the "Score" value, as wide as the field. */
export function createHud(parent: HTMLElement, before: Node | null): Hud {
  const row = document.createElement("div");
  row.id = "hud";
  const label = document.createElement("div");
  label.className = "hud-label";
  label.textContent = "Score";
  const value = document.createElement("div");
  value.className = "hud-value";
  value.textContent = "0";
  row.append(label, value);
  parent.insertBefore(row, before);
  let shown = 0;
  return {
    height: HUD_HEIGHT,
    update(score: number): void {
      if (score === shown) return;
      shown = score;
      value.textContent = String(score);
    },
  };
}
