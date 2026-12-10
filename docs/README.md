# Developer documentation

## Prerequisites and setup

- Node.js 24 or 26 (not 25) with npm
- git

```bash
npm ci
npx playwright install chromium webkit
```

## Commands

| Command             | What it does                                                                                                     |
| ------------------- | ---------------------------------------------------------------------------------------------------------------- |
| `npm run dev`       | Starts the development server with live reload.                                                                  |
| `npm run build`     | Builds the static game into `dist/`.                                                                             |
| `npm run preview`   | Serves the built game at http://localhost:4173/cat-a-pult/.                                                      |
| `npm run typecheck` | Checks the types with TypeScript.                                                                                |
| `npm run lint`      | Checks code style and common mistakes with Biome.                                                                |
| `npm run format`    | Fixes formatting and safe lint findings.                                                                         |
| `npm run test`      | Runs the unit tests (seconds).                                                                                   |
| `npm run e2e`       | Builds the game and runs the browser tests on a desktop browser and two emulated phones. Port 4173 must be free. |

## Tests

- `npm run test` runs the unit tests with Vitest; one directory or file:
  `npx vitest run src/core`.
- `npm run e2e` runs the browser tests with Playwright on desktop Chromium,
  emulated Android (Chromium) and an emulated iPhone (WebKit). Filter by name
  with `npm run e2e -- -g <regexp>`, by browser with
  `npm run e2e -- --project desktop|android|iphone`.

## Architecture overview

The game is a static single-page app written in TypeScript and built with
Vite.

- `src/core/` holds the rules and state of a round: the bubble grid, the shot,
  the sticking of shots on the grid, popping and falling groups, the score and
  the tunable `defaultConfig`. It works in field units (one
  unit is one bubble diameter), does not touch the browser and is advanced by
  `game.update(dtMs)`, which returns a list of events (`fired`, `bounced`,
  `stuck`, `popped`, `fell`, `rowAdded`, `over`). It also holds the pressure
  gauge (fills with time and per shot, adds a row when full) and the lose
  check (`loseRow`); `game.pause()` and `game.resume()` stop and restart it.
  A round can start from a given grid (`GameStart`), which the tests use.
- `src/render/` draws the game state on a canvas, fitted to the window, and
  receives the events (`handle`). Popped bubbles swell and fade, fallen
  bubbles drop out of the field; both run on the renderer's own clock, which
  stands still while the game is paused. Bubbles are drawn from pre-rendered
  glow sprites (one per colour, built in `buildSprites`). `src/render/theme.ts`
  holds the colours and the sprites. The canvas
  carries `data-phase` and `data-aim` (degrees) attributes for tests.
- `src/input/` turns pointer input into `game.aim` and `game.fire`. It needs
  only an object with `toField(clientX, clientY)`, which the renderer is.
  `attachKeys` (`src/input/keys.ts`) adds keyboard play: the arrow keys turn
  the aim while held (its `tick` is called every frame) and Space fires; it
  reacts only while a round runs.
  `attachPauseTriggers` calls back on the P and Escape keys and when the page
  becomes hidden.
- `src/ui/ui.ts` builds the HTML around the canvas: the score, pause
  button and pressure bar above the field, and the start, pause and
  game-over screens as dialogs; the best score is shown on the start and
  game-over screens.
- `src/i18n/` holds the texts: `messages/en.ts` is the English table and
  `createTranslator` picks a table by the browser language, falling back to
  English.
- `src/storage.ts` keeps the best score in `localStorage` under the key
  `cat-a-pult.highscore` as JSON `{"version":1,"score":<number>}`; it
  ignores unreadable data and never throws.
- `src/main.ts` wires them together, runs the round flow (start, pause,
  game over, restart) and the frame loop with a fixed time step.

To add a language, copy `src/i18n/messages/en.ts` to a new file named for the
locale (for example `de.ts`), translate the values, keep the keys, and add the
table to `locales` in `src/i18n/index.ts`.

To extend the game, change the numbers in `src/core/config.ts`, add bubble
kinds in `src/core/types.ts` and their look in `src/render/theme.ts`.

## Deployment

A push to `main` runs `.github/workflows/pages.yml`, which builds the game
and publishes `dist/` with GitHub Pages. Pages must be enabled once in the
repository settings with the source "GitHub Actions"; the game is then served
at https://webcodingcat.github.io/cat-a-pult/. The CI workflow
(`.github/workflows/ci.yml`) runs the checks on `main`, on `wcc/milestone-*`
branches and on pull requests.
