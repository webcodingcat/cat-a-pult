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
