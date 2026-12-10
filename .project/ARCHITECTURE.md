# ARCHITECTURE: Cat-a-Pult

<!-- What other components build on: components, interfaces and their
     meaning, data schema, formats, flows. How a component works inside
     (timeouts, step orders, retries, workarounds) goes into code comments.
     Every phase reads this file. -->

## Overview

A static single-page web app. The `core` holds all rules and state of a
round and knows neither the browser nor pixels; it works in field units
(one unit = one bubble diameter) and is advanced by `update(dtMs)`. The
`app` runs the frame loop: it feeds `input` into the core, advances it with
a fixed time step, hands the events it returns to `render` (canvas) and
`ui` (DOM HUD and screens). `i18n` supplies every text, `storage` keeps the
high score.

## Components

### core (`src/core/`)

- Purpose: rules and state of a round, deterministic, no DOM access.
- Interface:
  - `createGame(config: GameConfig, seed: number, start?: GameStart): Game`
    (`start`: a given grid plus current and next bubble)
  - `Game.state: Readonly<GameState>`; `Game.aim(angleRad)`,
    `Game.fire()`, `Game.pause()`, `Game.resume()`,
    `Game.update(dtMs): GameEvent[]`
  - `GameState`: `phase: 'aiming' | 'flying' | 'paused' | 'over'`,
    `grid: Grid`, `shot: {x, y, vx, vy, kind} | null`, `aimAngle`,
    `current: BubbleKind`, `next: BubbleKind`, `score`, `gauge` (0..1),
    `rowsAdded`, `elapsedMs`
  - `Grid`: rows of cells `BubbleKind | null`, plus `columns` and
    `offsetParity` (which rows are shifted by half a unit; flips when a row
    is added, so bubbles keep their x position); helpers
    `rowLength(grid, row)`, `neighbours(grid, cell)`,
    `cellCentre(grid, cell)`, `nearestFreeCell(grid, x, y): Cell | null`,
    `connectedGroup(grid, cell)`, `floatingCells(grid)`
  - `BubbleKind`: `{type: 'colour', colour: number}`; a tagged union so
    further types can be added
  - `GameEvent`: `{type: 'fired'} | {type: 'bounced', x, y} | {type:
    'stuck', cell} | {type: 'popped', cells, kind} | {type: 'fell', cells,
    kinds} | {type: 'rowAdded'} | {type: 'over'}`; in `fell`, `kinds[i]` is
    the kind of `cells[i]`
  - `GameConfig` (defaults, all tunable): 11 columns; 6 colours; 8 start
    rows; `fieldHeight` 15 units; `cannon` at `{x: fieldWidth / 2, y:
    14.25}`; `loseRow` 14 (the round is over when a bubble rests in this
    row or below; the lose line is drawn at the top edge of this row); shot speed 18 units/s; aim angle limited to
    10°..170°; gauge: full after 20 s without shots, +8 % per shot, the
    time to fill shrinks by 3 % per added row down to 8 s; score 10 per
    popped bubble, 20 per fallen bubble
  - Angles are radians, 0 = right, π/2 = straight up, measured at the
    cannon. Field origin top left, x right, y down; `fieldWidth` = columns
    units (unshifted rows hold `columns` cells, shifted rows one less); rows are √3/2 units apart, the first row centre at y =
      0.5. `Game.config: Readonly<GameConfig>` and `fieldSize(config):
    {width, height}` give render and input the field size, the cannon
      position and the lose line.
    `angleTowards(config, point): number` gives the aim angle from the
    cannon towards a field point, limited to the allowed range.
- Depends on: nothing

### render (`src/render/`)

- Purpose: draws a `GameState` and running animations onto the canvas.
- Interface: `createRenderer(canvas, config: Readonly<GameConfig>, hudHeight = 0): Renderer`
  (`hudHeight`: screen height kept free above the field for the HUD); `Renderer.resize()`;
  `Renderer.handle(events: GameEvent[])` starts animations;
  `Renderer.draw(state, nowMs)`; `Renderer.toField(clientX, clientY): {x,
  y}` converts screen to field units. Reflects `state.phase` and the aim
  angle in degrees as read-only attributes `data-phase` and `data-aim` on
  the canvas element.
- Depends on: core (types), `theme` (colours and glow sprites per
  `BubbleKind`, `src/render/theme.ts`)

### input (`src/input/`)

- Purpose: turns pointer and keyboard input into calls on the game.
- Interface: `attachInput(canvas, renderer: FieldMapper, game): () =>
  void` (returns detach; `FieldMapper` is any object with `toField`, such
  as the renderer). Pointer move or drag aims, pointer up fires.
  `attachKeys(game): {tick(dtMs): void; detach(): void}`: held arrow
  left/right turn the aim at `KEY_TURN_RAD_PER_S` (called once per fixed
  step), space fires once per press; during a round arrows and space do
  not scroll or press a focused button. `attachPauseTriggers(toggle, pause): () => void`:
  `P` or Escape calls `toggle`, a hidden page calls `pause`.
- Depends on: core, render (`toField`)

### ui (`src/ui/`)

- Purpose: DOM HUD (score, pressure gauge as
  `role="progressbar"`, pause button) and the screens start, pause, game
  over; the high score is shown on the start and game-over screens only.
- Interface: `createUi(root, t, handlers: {onStart, onPause, onResume,
  onRestart}): Ui`; `Ui.show(screen: 'start' | 'play' | 'pause' | 'over')`;
  `Ui.update(state, highScore, newHighScore?)`; `Ui.height` (read-only,
  the room the HUD row takes in `#stage` before the canvas).
- Depends on: core (types), i18n

### i18n (`src/i18n/`)

- Purpose: every text the game shows.
- Interface: `src/i18n/index.ts` exports `type Messages` (all keys),
  `MessageKey`, `Translate`, `locales: Record<string, Messages>` and
  `createTranslator(locale, tables = locales): Translate`, which picks the
  table by exact locale, then by language part, else `en`, and fills
  `{name}` placeholders; `messages/en.ts` exports the table `en`. A
  language is added by one file and one entry in `locales`.
- Depends on: nothing

### storage (`src/storage.ts`)

- Purpose: keeps the high score on the device.
- Interface: `loadHighScore(store?): number`, `saveHighScore(score,
  store?): boolean` (true for a new best); `store` defaults to a guarded
  `localStorage`; format in
  DECISIONS.md ("High score storage format").
- Depends on: nothing

### app (`src/main.ts`, `index.html`)

- Purpose: wires everything, owns the frame loop (fixed step of 1/120 s
  with an accumulator, at most 250 ms per frame), pauses when the page is
  hidden.
- Depends on: all others

## Extension to the target vision

- Special bubbles: new members of `BubbleKind` with their own rule in the
  core's resolve step after a shot sticks, and a sprite in the theme; grid,
  shot and gauge stay as they are.
- Combos, particle effects, sound: consumers of `GameEvent`s next to the
  renderer; a combo counter is a field of `GameState` and a new event.
- Cat theme: a second `theme` for the renderer (sprites instead of drawn
  bubbles, catapult instead of cannon) and new texts; the core is untouched.
- Possible later, not ruled out: levels are another start grid, row supply
  and end condition in `GameConfig`; further languages are entries in
  `locales` plus a switch in the ui; offline play is a service worker around
  the static build; a leaderboard is a second implementation beside
  `storage`.

## Verified assumptions

- The stack versions work together on Node 24: confirmed (E1).
- Browser tests need no test hook; clock and touch emulation suffice:
  confirmed with constraints (E2). `input` guards `setPointerCapture`.
- Glow from pre-rendered sprites is fast enough: confirmed in emulation
  (E3); `render` never uses `shadowBlur` per frame.
- The page works under `/cat-a-pult/`: confirmed (E4).
- Grid with flipping `offsetParity`: confirmed (E5).
- Details in `research/EXPERIMENTS.md`.
