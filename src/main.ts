import { createGame, defaultConfig, type Game } from "./core/index.ts";
import { createTranslator } from "./i18n/index.ts";
import { attachInput, attachPauseTriggers } from "./input/input.ts";
import { attachKeys } from "./input/keys.ts";
import { createRenderer } from "./render/renderer.ts";
import { loadHighScore, saveHighScore } from "./storage.ts";
import { createUi } from "./ui/ui.ts";

const STEP_MS = 1000 / 120;
const MAX_FRAME_MS = 250;

const canvas = document.querySelector<HTMLCanvasElement>("#field");
if (!canvas) throw new Error("canvas #field is missing");

const t = createTranslator(navigator.language);
document.title = t("title");

const newGame = (): Game =>
  createGame(defaultConfig, Math.floor(Math.random() * 2 ** 32));

let game = newGame();
let running = false;
let highScore = loadHighScore();
let isNewBest = false;
let detachInput: (() => void) | undefined;
let keys: ReturnType<typeof attachKeys> | undefined;

const ui = createUi(canvas.parentElement ?? document.body, t, {
  onStart: startRound,
  onPause: pause,
  onResume: resume,
  onRestart: startRound,
});
const renderer = createRenderer(canvas, game.config, ui.height);
renderer.resize();

function startRound(): void {
  game = newGame();
  isNewBest = false;
  detachInput?.();
  detachInput = attachInput(canvas as HTMLCanvasElement, renderer, game);
  keys?.detach();
  keys = attachKeys(game);
  running = true;
  ui.show("play");
}
function pause(): void {
  if (!running || game.state.phase === "paused") return;
  game.pause();
  ui.show("pause");
}
function resume(): void {
  if (!running || game.state.phase !== "paused") return;
  game.resume();
  ui.show("play");
}
attachPauseTriggers(
  () => (game.state.phase === "paused" ? resume() : pause()),
  pause,
);
ui.show("start");

let last = performance.now();
let acc = 0;
function frame(now: number): void {
  acc += Math.min(now - last, MAX_FRAME_MS);
  last = now;
  while (running && acc >= STEP_MS) {
    keys?.tick(STEP_MS);
    const events = game.update(STEP_MS);
    renderer.handle(events);
    acc -= STEP_MS;
    if (events.some((e) => e.type === "over")) {
      running = false;
      isNewBest = saveHighScore(game.state.score);
      highScore = Math.max(highScore, game.state.score);
      ui.show("over");
    }
  }
  if (!running) acc = 0;
  renderer.draw(game.state, now);
  ui.update(game.state, highScore, isNewBest);
  requestAnimationFrame(frame);
}
requestAnimationFrame(frame);
