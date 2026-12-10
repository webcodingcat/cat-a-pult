import { angleTowards, type Game, type Point } from "../core/index.ts";

export type FieldMapper = {
  toField(clientX: number, clientY: number): Point;
};

export function attachInput(
  canvas: HTMLCanvasElement,
  renderer: FieldMapper,
  game: Game,
): () => void {
  let armed = false;

  const aimAt = (e: PointerEvent) => {
    game.aim(angleTowards(game.config, renderer.toField(e.clientX, e.clientY)));
  };

  const onCanvasMove = (e: PointerEvent) => {
    if (!armed && e.pointerType === "mouse" && e.buttons === 0) aimAt(e);
  };
  const onDown = (e: PointerEvent) => {
    armed = true;
    aimAt(e);
    try {
      canvas.setPointerCapture(e.pointerId);
    } catch {
      // synthetic events have no active pointer; window listeners cover it
    }
  };
  const onMove = (e: PointerEvent) => {
    if (armed) aimAt(e);
  };
  const onUp = (e: PointerEvent) => {
    if (!armed) return;
    armed = false;
    aimAt(e);
    game.fire();
  };
  const onCancel = () => {
    armed = false;
  };

  canvas.addEventListener("pointermove", onCanvasMove);
  canvas.addEventListener("pointerdown", onDown);
  window.addEventListener("pointermove", onMove);
  window.addEventListener("pointerup", onUp);
  window.addEventListener("pointercancel", onCancel);

  return () => {
    canvas.removeEventListener("pointermove", onCanvasMove);
    canvas.removeEventListener("pointerdown", onDown);
    window.removeEventListener("pointermove", onMove);
    window.removeEventListener("pointerup", onUp);
    window.removeEventListener("pointercancel", onCancel);
  };
}

/** P and Escape toggle pause; a page that becomes hidden pauses. */
export function attachPauseTriggers(
  toggle: () => void,
  pause: () => void,
): () => void {
  const onKey = (e: KeyboardEvent) => {
    if (e.repeat) return;
    if (e.key === "p" || e.key === "P" || e.key === "Escape") toggle();
  };
  const onVisibility = () => {
    if (document.hidden) pause();
  };
  window.addEventListener("keydown", onKey);
  document.addEventListener("visibilitychange", onVisibility);
  return () => {
    window.removeEventListener("keydown", onKey);
    document.removeEventListener("visibilitychange", onVisibility);
  };
}
