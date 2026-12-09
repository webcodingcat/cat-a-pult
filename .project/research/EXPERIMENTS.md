# EXPERIMENTS: Cat-a-Pult

What the feasibility check tried and what came out of it. The code of the
experiments is deleted; every entry contains what is needed to understand and
repeat the result.

The planning of every phase reads this file, so nothing is found out
twice.

## E1 The stack versions in SPEC.md install and work together on Node 24

- Result: confirmed
- Checked on: 2026-12-09, with Node 24.6.0, npm 11.5.1, typescript 7.0.2,
  vite 8.4.2, vitest 5.1.2, @playwright/test 1.65.2, @biomejs/biome 2.6.10
- By: experiment
- Status: valid

How it was checked:

```
npm install            # no peer warnings
npx tsc --noEmit       # exit 0; a deliberate type error gives TS2322, exit 1
npx vitest run && npx vite build && npx biome check . && npx playwright test
```

Observed: everything runs. tsconfig used: target/lib ES2023 + DOM,
`module preserve`, `moduleResolution bundler`, `strict`,
`verbatimModuleSyntax`, `allowImportingTsExtensions`, `noEmit`, types
`vite/client` and `node`. Vitest config inside `vite.config.ts` via
`defineConfig` from `vitest/config`, environment `node`.

Consequence: the `typescript` 7 package has no classic JS compiler API; add
no tool that imports it (typescript-eslint, Vite type-check plugins). Biome
formats with tabs by default: set the indent style on purpose and run
`biome check --write` once after scaffolding. Vitest 5.1 excludes Node 25.

## E2 Playwright drives the game without a test hook (clock and touch)

- Result: confirmed, with constraints
- Checked on: 2026-12-09, with Playwright 1.65.2 (Desktop Chrome, Pixel 7 on
  Chromium, iPhone 15 on WebKit)
- By: experiment
- Status: valid

How it was checked:

```ts
await page.clock.install({ time: T0 }); // before goto
await page.goto("./");
await page.clock.pauseAt(new Date(T0.getTime() + 5000));
await page.clock.runFor(1000); // exactly 120 core steps
// touch: page.touchscreen.tap(x, y)             // Chromium and WebKit
// drag (Chromium only): CDP Input.dispatchTouchEvent touchStart/Move/End
```

Observed: rAF and `performance.now()` follow the fake clock; a 1/120 s
accumulator loop is deterministic in all three browsers. `tap` gives real
pointer events of type touch. Playwright has no touch-drag API; a real drag
works only in Chromium through CDP. `Date.now()` is fixed under the clock.

Consequence: advance time with `runFor`, never `fastForward` (one frame
only, the 250 ms cap swallows the rest). Data attributes change only on a
frame: `runFor(17)` after each input before asserting; after CDP touch
moves wrap the assertion in `expect(...).toPass()`. Drag tests run in the
Chromium phone project; the WebKit phone project covers tap and layout.
`setPointerCapture` throws for synthetic events: guard it or listen for
move/up on `window`.

## E3 Pre-rendered glow sprites are fast enough on Canvas 2D

- Result: confirmed in emulation; real phones remain a manual check
  (LOOK-02)
- Checked on: 2026-12-09, with Chromium (GPU, CPU throttled 4x and 6x) and
  WebKit of Playwright 1.65.2
- By: experiment
- Status: valid

How it was checked:

```
174 bubbles per frame on a phone-size canvas (DPR 2.6 to 3):
one drawImage per bubble from six offscreen sprites  vs  live shadowBlur
```

Observed: sprites hold 60 fps even at 6x CPU throttle (draw calls under
0.6 ms per frame); live `shadowBlur` drops to 4.5 to 28 fps.

Consequence: glow sprites per `BubbleKind` in the theme, rebuilt in
`Renderer.resize()` for the current scale and DPR; never `shadowBlur` in
the per-frame path, animations use scaled `drawImage` with `globalAlpha`.
Do not measure performance in the default headless shell (software GPU).

## E4 Vite `base` and browser tests work under the sub-path /cat-a-pult/

- Result: confirmed
- Checked on: 2026-12-09, with vite 8.4.2 and Playwright 1.65.2
- By: experiment
- Status: valid

How it was checked:

```
vite.config.ts: base: "/cat-a-pult/"
playwright: baseURL "http://localhost:4173/cat-a-pult/", webServer
  "vite preview --port 4173 --strictPort", page.goto("./")
```

Observed: all responses 200 and all URLs under `/cat-a-pult/`.

Consequence: `vite preview` also serves `/` with 200, so the PUB-01 test
asserts that every requested URL starts with `/cat-a-pult/` and none fails.
`baseURL` needs the trailing slash; `goto("/")` leaves the sub-path.
Reference public files relatively or through `import.meta.env.BASE_URL`.

## E5 The hex grid keeps positions and neighbours when a row is added

- Result: confirmed
- Checked on: 2026-12-09, with vitest 5.1.2
- By: experiment
- Status: valid

How it was checked:

```
shifted(r) = (r + offsetParity) odd;  x = col + 0.5 (+0.5 if shifted)
y = 0.5 + r * sqrt(3)/2;  adding a row prepends it and flips the parity
neighbours, s = shifted ? 1 : 0: (r, c±1), (r±1, c-1+s), (r±1, c+s)
```

Observed: neighbours are exactly the cells one unit away; after adding a
row every bubble keeps its x and its neighbouring bubbles.

Consequence: `neighbours` and `cellCentre` always take the grid with its
parity; never cache neighbour tables across a row addition.
