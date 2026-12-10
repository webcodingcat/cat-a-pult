import type { Game } from "../core/index.ts";

export const KEY_TURN_RAD_PER_S = Math.PI / 2;

/** Arrow keys turn the aim, Space fires; only while a round runs. */
export function attachKeys(game: Game): {
  tick(dtMs: number): void;
  detach(): void;
} {
  const held = { left: false, right: false };
  const running = () =>
    game.state.phase === "aiming" || game.state.phase === "flying";

  const onDown = (e: KeyboardEvent) => {
    if (!running()) return;
    if (e.key === "ArrowLeft") held.left = true;
    else if (e.key === "ArrowRight") held.right = true;
    else if (e.key === " " || e.code === "Space") {
      if (!e.repeat) game.fire();
    } else return;
    e.preventDefault();
  };
  const onUp = (e: KeyboardEvent) => {
    if (e.key === "ArrowLeft") held.left = false;
    else if (e.key === "ArrowRight") held.right = false;
  };
  const onBlur = () => {
    held.left = false;
    held.right = false;
  };

  window.addEventListener("keydown", onDown);
  window.addEventListener("keyup", onUp);
  window.addEventListener("blur", onBlur);

  return {
    tick(dtMs) {
      const dir = (held.left ? 1 : 0) - (held.right ? 1 : 0);
      if (dir === 0 || !running()) return;
      game.aim(game.state.aimAngle + (dir * KEY_TURN_RAD_PER_S * dtMs) / 1000);
    },
    detach() {
      window.removeEventListener("keydown", onDown);
      window.removeEventListener("keyup", onUp);
      window.removeEventListener("blur", onBlur);
    },
  };
}
