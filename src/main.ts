import { createGame, defaultConfig } from "./core/index.ts";
import { attachInput } from "./input/input.ts";
import { createRenderer } from "./render/renderer.ts";
import { createHud } from "./ui/hud.ts";

const STEP_MS = 1000 / 120;
const MAX_FRAME_MS = 250;

const canvas = document.querySelector<HTMLCanvasElement>("#field");
if (!canvas) throw new Error("canvas #field is missing");

const game = createGame(defaultConfig, Math.floor(Math.random() * 2 ** 32));
const hud = createHud(canvas.parentElement ?? document.body, canvas);
const renderer = createRenderer(canvas, game.config, hud.height);
renderer.resize();
attachInput(canvas, renderer, game);

let last = performance.now();
let acc = 0;
function frame(now: number): void {
  acc += Math.min(now - last, MAX_FRAME_MS);
  last = now;
  while (acc >= STEP_MS) {
    renderer.handle(game.update(STEP_MS));
    acc -= STEP_MS;
  }
  renderer.draw(game.state, now);
  hud.update(game.state.score);
  requestAnimationFrame(frame);
}
requestAnimationFrame(frame);
