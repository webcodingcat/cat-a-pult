# DECISIONS

Every decision Claude takes without asking, and every assumption, is recorded
here, as long as it holds. Newest entries first.

Format:

## 2026-12-10 ROUND-07 has its own short browser test

- Type: decision
- Phase: phase 05
- What: ROUND-07 is checked by its own browser test (stored high score, reload, start screen, Play, bar) instead of inside the shared full-round setup.
- Why: It needs no played-out round and still runs when picked alone; the game-over screen is already proven by ROUND-03.
- Cost of change: low

## 2026-12-10 ROUND-04 reads the high score from the start screen

- Type: decision
- Phase: phase 05
- What: The ROUND-04 browser test reads the kept high score from the start screen after the reload instead of from the bar; what it checks is unchanged.
- Why: The bar no longer shows the high score.
- Cost of change: low

## 2026-12-10 DOC-01 test checks one README screenshot

- Type: decision
- Phase: phase 05
- What: The DOC-01 unit test also checks that the README has exactly one image besides the badges, under docs/images/.
- Why: Proves the single-screenshot change at the cheapest level without a new test file.
- Cost of change: low

## 2026-12-10 Score bar keeps its height without the high score

- Type: assumption
- Phase: phase 05
- What: The bar above the field shows the score left and the Pause button right with empty space between, at its old 72 px height.
- Why: The field must not move when the high score leaves the bar.
- Cost of change: low

## 2026-12-10 High score placed above the Play button on the start screen

- Type: assumption
- Phase: phase 05
- What: The start screen shows a small grey "High score" label over the number, below the rule lines and above "Play", with the existing text; it shows the stored value at page load.
- Why: Simplest place that needs no new text; "Play again" skips the start screen, so a new best appears there after a reload.
- Cost of change: low

## 2026-12-10 README screenshot cropped to the game area

- Type: assumption
- Phase: phase 05
- What: The desktop screenshot is retaken after the change, clipped to the game area (bar, gauge, field), and shown 320 px wide.
- Why: The whole 1280 px window shrunk to 320 px would leave the field only about 130 px wide.
- Cost of change: low

## 2026-12-10 README shows one screenshot, smaller and centred

- Type: change
- Phase: feedback
- What: The README shows exactly one screenshot (the desktop one), centred and 320 px wide; the phone screenshot is removed (phase 05). Which of the two stays and the width are Claude's choice.
- Why: The user at the manual check asked why there are two, and decided: "only one screenshot, and that one a bit smaller and centred".
- Cost of change: low

## 2026-12-10 High score hidden during a round

- Type: change
- Phase: feedback
- What: The bar above the field no longer shows the high score during a round; the start screen and the game-over screen show it (ROUND-07, phase 05). Tests that read the high score from the bar (ROUND-04) read it from the start screen instead; README and docs/ follow.
- Why: The user at the manual check: "I don't like the display of the high score at the top of the playing field", and chose to hide it during the round.
- Cost of change: low

## 2026-12-10 Animation clock advances at most 100 ms per frame

- Type: decision
- Phase: phase 04
- What: The renderer's animation clock advances at most 100 ms per drawn frame and places animations by the grid of the last drawn frame.
- Why: A tab switch or slow frame must not skip a pop or fall animation.
- Cost of change: low

## 2026-12-10 Fallen event carries the bubble colours

- Type: decision
- Phase: phase 04
- What: The core event for fallen bubbles gets an added field with the colour of each fallen bubble, in cell order.
- Why: The renderer must draw bubbles that are already off the grid.
- Cost of change: low

## 2026-12-10 Pop and fall animation timings

- Type: decision
- Phase: phase 04
- What: A popped bubble swells to about 1.3 times its size and fades in 250 ms; a fallen bubble drops about four bubble widths with growing speed and fades in 400 ms.
- Why: Stays within the 400 ms limit of UI-SPEC.
- Cost of change: low

## 2026-12-10 Keyboard control tested only in the browser

- Type: decision
- Phase: phase 04
- What: SHOT-05 is proven by two desktop browser tests, with no separate unit test.
- Why: Unit tests run without a page and the keyboard logic is small.
- Cost of change: low

## 2026-12-10 Keyboard aim turns at 90 degrees per second

- Type: assumption
- Phase: phase 04
- What: While the left or right arrow is held, the cannon turns smoothly at about 90 degrees per second; a tap turns it a little.
- Why: Crosses the whole range in under two seconds yet allows fine aiming.
- Cost of change: low

## 2026-12-10 Only left and right arrows aim

- Type: assumption
- Phase: phase 04
- What: Up and down arrows do nothing.
- Why: Aiming is one angle; two keys are enough.
- Cost of change: low

## 2026-12-10 Space fires once per press

- Type: assumption
- Phase: phase 04
- What: Holding the space bar does not keep firing.
- Why: Avoids accidental volleys.
- Cost of change: low

## 2026-12-10 Mouse and keyboard can be mixed

- Type: assumption
- Phase: phase 04
- What: Whichever input moved the cannon last decides the aim.
- Why: Simplest rule without a mode switch.
- Cost of change: low

## 2026-12-10 Keys never scroll or press buttons during a round

- Type: assumption
- Phase: phase 04
- What: During a round, space and the arrows never scroll the page and never press a focused button.
- Why: A focused Pause button would otherwise pause on every shot.
- Cost of change: low

## 2026-12-10 Keys on menu screens press the focused button

- Type: assumption
- Phase: phase 04
- What: On start, pause and game-over screens the arrows and space do not touch the game; space or Enter presses the focused button.
- Why: Keeps the existing keyboard behaviour of the buttons.
- Cost of change: low

## 2026-12-10 Glow reaches a quarter bubble beyond the edge

- Type: assumption
- Phase: phase 04
- What: The glow reaches about a quarter of a bubble's width beyond its edge; the flying bubble and the two bubbles at the cannon glow too.
- Why: Visible neon look without bubbles running together.
- Cost of change: low

## 2026-12-10 Pop swells and fades in 250 ms

- Type: assumption
- Phase: phase 04
- What: A popped bubble swells slightly and fades out within about 250 ms.
- Why: Visible burst well within the 400 ms limit.
- Cost of change: low

## 2026-12-10 Fallen bubbles drop and fade in 400 ms

- Type: assumption
- Phase: phase 04
- What: Fallen bubbles drop with growing speed and fade out within 400 ms.
- Why: Reads as falling within the limit.
- Cost of change: low

## 2026-12-10 Animations freeze during pause

- Type: assumption
- Phase: phase 04
- What: Running animations freeze while paused and continue on resume; those running at round end play out.
- Why: Pause stops the whole picture; the end of a round stays readable.
- Cost of change: low

## 2026-12-10 Start screen names the keyboard

- Type: assumption
- Phase: phase 04
- What: The start screen's control line names the arrow keys and Space too.
- Why: Players learn the new controls where the others are explained.
- Cost of change: low

## 2026-12-10 README screenshots taken once with Playwright

- Type: assumption
- Phase: phase 04
- What: The README gets two screenshots under docs/images/ (phone portrait, desktop, mid-round), taken once with Playwright without a new npm script.
- Why: Success criterion 3 needs them; a script would be a new interface.
- Cost of change: low

## 2026-12-10 HUD row is 72 px tall

- Type: decision
- Phase: phase 03
- What: The HUD row with score, high score, gauge and pause button is 72 CSS px tall, set in index.html and reported by Ui.height.
- Why: The gauge and pause button need room next to the score; renderer and CSS must agree.
- Cost of change: low

## 2026-12-10 A new row replaces the grid object

- Type: decision
- Phase: phase 03
- What: When a row is added, state.grid becomes a new object with the flipped offsetParity.
- Why: Holders of the old grid keep consistent positions; nothing relies on its identity.
- Cost of change: low

## 2026-12-10 Gauge fill time shrinks by 3 % per row

- Type: decision
- Phase: phase 03
- What: The gauge fill time is 20 s x 0.97^rowsAdded with a floor of 8 s.
- Why: Simplest reading of "3 % per row" in the config.
- Cost of change: low

## 2026-12-10 Full gauge restarts at zero, row waits for a flying shot

- Type: decision
- Phase: phase 03
- What: A full gauge restarts at exactly 0 and a due row arrives in the update in which the flying shot sticks.
- Why: The grid never moves under a flying bubble.
- Cost of change: low

## 2026-12-10 New rows use all six colours

- Type: decision
- Phase: phase 03
- What: New rows are full rows of random colours from all six colours, so cleared colours can return.
- Why: Simplest rule; keeps the round endless.
- Cost of change: low

## 2026-12-10 Lose check after pop, fall and each new row

- Type: decision
- Phase: phase 03
- What: The round is lost only when a bubble remains in the lose row after pop and fall, or after a new row.
- Why: A shot that pops its group in the lose row does not end the round.
- Cost of change: low

## 2026-12-10 Pause remembers aiming or flying

- Type: decision
- Phase: phase 03
- What: pause() keeps whether a shot was aimed or flying and resume() returns to it; P, Escape and a hidden page pause; while paused or over, update, aim and fire do nothing.
- Why: One pause state for keys, button and page visibility.
- Cost of change: low

## 2026-12-10 Start screen on first load, Play again starts directly

- Type: decision
- Phase: phase 03
- What: The start screen shows only on first load over the frozen field; Play again starts a new round with a new seed.
- Why: ROUND-06 now exists; replays need no extra click.
- Cost of change: low
- Replaces: 2026-12-10 Round starts on page load until the start screen exists

## 2026-12-10 High score saved at round end

- Type: decision
- Phase: phase 03
- What: The high score is saved only when a round ends; the HUD shows the higher of stored best and current score; game over marks a new best.
- Why: One write per round; the player still sees a rising best.
- Cost of change: low

## 2026-12-10 i18n placeholders and locale choice

- Type: decision
- Phase: phase 03
- What: Messages use {name} placeholders; the table is picked by exact locale, then language, else English, from navigator.language.
- Why: Simplest lookup that fits the prepared languages.
- Cost of change: low

## 2026-12-10 Storage functions take an optional store

- Type: decision
- Phase: phase 03
- What: loadHighScore and saveHighScore take an optional store (default guarded localStorage) and saveHighScore returns whether it was a new best.
- Why: Unit tests run in Node; extends the interface without breaking it.
- Cost of change: low

## 2026-12-10 Ui has a height and update with high score

- Type: decision
- Phase: phase 03
- What: Ui gets a read-only height and update(state, highScore, newHighScore?), and the HUD sits before the canvas in #stage.
- Why: The renderer keeps room for the HUD; extends the interface.
- Cost of change: low

## 2026-12-10 ROUND-04 browser test uses a stored high score

- Type: decision
- Phase: phase 03
- What: The browser test stores a high score in the documented format, plays to game over without shots and checks it after a reload; saving a new best is proven by a unit test.
- Why: A browser round cannot score reliably without a seed, and the product gets no test hook.
- Cost of change: low

## 2026-12-10 Lose line drawn in the danger colour

- Type: decision
- Phase: phase 03
- What: The renderer draws the lose line in the danger colour of UI-SPEC.
- Why: ARCHITECTURE says it is drawn; it shows the player the limit.
- Cost of change: low

## 2026-12-10 createGame takes an optional start

- Type: decision
- Phase: phase 02
- What: createGame gets an optional third parameter start with a given grid plus current and next bubble.
- Why: Tests set up exact grids; existing calls stay unchanged.
- Cost of change: low

## 2026-12-10 Grid helpers connectedGroup and floatingCells

- Type: decision
- Phase: phase 02
- What: core adds connectedGroup and floatingCells next to nearestFreeCell, which returns Cell or null.
- Why: Pop and fall rules are tested once where they are implemented.
- Cost of change: low

## 2026-12-10 Events after sticking in fixed order

- Type: decision
- Phase: phase 02
- What: After a shot sticks, stuck, popped and fell come in the same update in this order.
- Why: Tests and renderer rely on one order.
- Cost of change: low

## 2026-12-10 HUD score without its own test

- Type: decision
- Phase: phase 02
- What: The HUD score display has no test row; ROUND-02 is proven by the core score.
- Why: Unit tests run without a DOM and the HUD is glue that phase 03 extends.
- Cost of change: low

## 2026-12-10 Renderer keeps room for the HUD

- Type: decision
- Phase: phase 02
- What: createRenderer takes an optional height kept free for the HUD (default 0), and expectFieldFits checks HUD and canvas together.
- Why: Field and HUD must fit the screen together.
- Cost of change: low

## 2026-12-10 Shots bounce off side walls without limit

- Type: assumption
- Phase: phase 02
- What: A flying bubble bounces off the left or right wall as soon as its edge reaches it, any number of times, and never leaves the field at the top.
- Why: SHOT-02 does not limit bounces.
- Cost of change: low
- Replaces: 2026-12-10 Shots fly straight until phase 02

## 2026-12-10 Contact without leeway

- Type: assumption
- Phase: phase 02
- What: A flying bubble stops when its centre is one bubble width from another bubble or its edge touches the top.
- Why: Simplest rule that matches SHOT-03.
- Cost of change: low

## 2026-12-10 Snap to the nearest attached free cell

- Type: assumption
- Phase: phase 02
- What: A stopped bubble snaps into the nearest free cell that hangs from the top row or touches a bubble; with none, the shot is dropped.
- Why: Keeps every stuck bubble attached.
- Cost of change: low

## 2026-12-10 Only the fired bubble's group pops

- Type: assumption
- Phase: phase 02
- What: Only a group of three or more completed by the fired bubble pops; groups in the starting rows stay.
- Why: Matches the usual rule and keeps the start field stable.
- Cost of change: low

## 2026-12-10 Loose bubbles of any colour fall

- Type: assumption
- Phase: phase 02
- What: After a pop every bubble no longer connected to the top row falls.
- Why: POP-02 names no colour condition.
- Cost of change: low

## 2026-12-10 Pop and fall without animation until phase 04

- Type: assumption
- Phase: phase 02
- What: Popped and fallen bubbles disappear at once in this phase.
- Why: Animations belong to LOOK-02 in phase 04.
- Cost of change: low

## 2026-12-10 Cannon colours from the field

- Type: assumption
- Phase: phase 02
- What: Cannon bubbles are drawn from colours still on the field, vanished colours in current and next are replaced, and an empty field draws from all six.
- Why: Avoids bubbles that can never be matched.
- Cost of change: low

## 2026-12-10 Next bubble at the bottom left of the cannon

- Type: assumption
- Phase: phase 02
- What: The next bubble is drawn at the bottom left of the cannon at about three quarters of normal size.
- Why: UI-SPEC leaves the exact place open.
- Cost of change: low

## 2026-12-10 HUD row with the score above the field

- Type: assumption
- Phase: phase 02
- What: A HUD row above the field shows "Score" in small grey text above the number; HUD and field fit the screen together, so the field gets slightly smaller.
- Why: ROUND-02 needs a visible score; phase 03 completes the HUD.
- Cost of change: low

## 2026-12-10 Grid rows of 11 and 10 cells, field 11 units wide

- Type: decision
- Phase: phase 01
- What: Unshifted rows hold 11 cells and shifted rows 10, so the field is 11 x 15 units and fieldWidth equals columns.
- Why: The former formula fieldWidth = columns - 0.5 could not hold 11 cells in an unshifted row.
- Cost of change: medium

## 2026-12-10 Renderer takes the game config

- Type: decision
- Phase: phase 01
- What: createRenderer(canvas, config) receives the field size, cannon and palette size from the config.
- Why: GameState does not carry them; the parameter is an addition to the interface.
- Cost of change: low

## 2026-12-10 Aim helper angleTowards in core

- Type: decision
- Phase: phase 01
- What: core exports angleTowards(config, point); a point at or below the cannon aims at 10 degrees on the right and 170 on the left.
- Why: Input and tests share one tested aim rule.
- Cost of change: low

## 2026-12-10 data-aim in degrees with one decimal, aim starts straight up

- Type: decision
- Phase: phase 01
- What: The canvas attribute data-aim holds the aim angle in degrees rounded to one decimal, starting at 90.0.
- Why: Browser tests read it; it is not used elsewhere.
- Cost of change: low

## 2026-12-10 Bubbles without glow until phase 04

- Type: decision
- Phase: phase 01
- What: Phase 01 draws bubbles as pre-rendered sprites with fill and white highlight, without the glow.
- Why: The glow belongs to LOOK-01 in phase 04.
- Cost of change: low

## 2026-12-10 Input depends on a FieldMapper, not the renderer

- Type: decision
- Phase: phase 01
- What: Input receives any object with toField, so render and input are built independently.
- Why: Lets both plans run in parallel and keeps input testable.
- Cost of change: low

## 2026-12-10 Field fits the screen keeping its proportions

- Type: assumption
- Phase: phase 01
- What: The field scales to fit the screen keeping its proportions and is centred; on slim portrait phones it fills the width with empty bands above and below.
- Why: FIELD-02 asks for full height, which an 11 x 15 field cannot have on slim phones without distortion.
- Cost of change: low

## 2026-12-10 Aiming line and cannon style added to the UI spec

- Type: assumption
- Phase: phase 01
- What: Phase 01 adds a colour and style for the aiming line and the cannon to UI-SPEC.md within the existing neon palette.
- Why: UI-SPEC.md names none and both are built in phase 01.
- Cost of change: low

## 2026-12-10 README gets the play link before Pages is live

- Type: assumption
- Phase: phase 01
- What: The README links to https://webcodingcat.github.io/cat-a-pult/ and shows badges now; screenshots follow in phase 04; Pages itself is switched on at the release.
- Why: The address is settled; the Pages API reports Pages as off and the default token cannot switch it on.
- Cost of change: low

## 2026-12-10 Biome leaves Markdown and the planning documents alone

- Type: decision
- Phase: spec
- What: Biome ignores `.project/` and all Markdown files.
- Why: Its Markdown formatter folded the success criteria of ROADMAP.md into one line at the setup, which `wcc check` rejects; the roadmap was restored.
- Cost of change: low

## 2026-12-10 No symbols on bubbles in version 1

- Type: decision
- Phase: spec
- What: Bubbles are told apart by colour only in the first version; symbols for players with a colour vision deficiency are possible later.
- Why: The user: "the symbols do not come in version 1 yet".
- Cost of change: low

## 2026-12-10 Repository created public

- Type: decision
- Phase: spec
- What: The GitHub repository WebCodingCat/cat-a-pult is created public right away, not private first.
- Why: The user at the setup: "Yes, create it, but public right away".
- Cost of change: low

## 2026-12-10 Approval of the spec for milestone 1

- Type: approval
- Phase: spec
- What: The user approved the plan for the first version: stack, components, 24 requirements with their test levels, four phases, repository WebCodingCat/cat-a-pult with the public address https://webcodingcat.github.io/cat-a-pult/, high score only in the browser, MIT licence, start values of the game, touch drag on iPhone checked by hand.
- Why: The user answered "Freigeben" (approve) after the colour contrast requirement was added.
- Cost of change: high

## 2026-12-09 Bubble colours must contrast with each other

- Type: decision
- Phase: spec
- What: The six bubble colours are red, yellow, green, cyan, blue and magenta, about 60 degrees of hue apart; every pair is at least 50 apart in CIELAB (CIE76), checked by a unit test (LOOK-03).
- Why: The user: "important: the colours of the bubbles should have good contrast to each other"; the first palette had lime next to yellow (distance 41) and magenta next to violet (44).
- Cost of change: low

## 2026-12-09 Repository and public address

- Type: decision
- Phase: spec
- What: The repository is github.com/WebCodingCat/cat-a-pult (public); the game is published at https://webcodingcat.github.io/cat-a-pult/.
- Why: The user said the account is provided and the project "should live in the organisation WebCodingCat"; the gh login SaijSaij is admin there.
- Cost of change: high

## 2026-12-09 Languages: prepared for several, English only shipped

- Type: decision
- Phase: spec
- What: All texts of the game come from a language table apart from the code; the first version ships English only and has no language switch.
- Why: The user wants the game "prepared for multilingualism right from the start" and chose English only for the first version.
- Cost of change: low

## 2026-12-09 High score storage format

- Type: decision
- Phase: spec
- What: The high score is stored in the browser's localStorage under the key `cat-a-pult.highscore` as JSON `{"version":1,"score":<number>}`; unreadable content counts as no high score.
- Why: Simplest storage without account or server; the version field lets a later format replace it.
- Cost of change: medium

## 2026-12-09 Browser tests read the page, no test hook

- Type: decision
- Phase: spec
- What: Browser tests observe only what the page shows (HUD and screens as DOM elements, read-only data attributes on the canvas) and steer time with the test tool's clock; the product gets no test entry.
- Why: The project rules forbid a debugging way into the product; a DOM HUD is also readable for assistive tools.
- Cost of change: low

## 2026-12-09 Stack draft: TypeScript, Vite, plain Canvas 2D

- Type: decision
- Phase: spec
- What: TypeScript 7 (type check only), Vite 8, plain Canvas 2D without a game engine, Vitest 5 for unit tests, Playwright 1.65 for browser tests (desktop and emulated phone), Biome 2 for lint and format, Node 24 LTS or newer, GitHub Actions with the Pages actions for deployment.
- Why: Smallest stack that fits a single-screen game and tests well; PixiJS and Phaser are heavy for it; typescript-eslint does not support TypeScript 7 yet, Biome does not depend on it (researcher, 2026-12-09). Rejected: PixiJS, Phaser, ESLint with typescript-eslint and Prettier. The versions work together (E1).
- Cost of change: medium

## 2026-12-09 Documentation: player README, developer docs under docs/

- Type: decision
- Phase: idea
- What: The README is aimed at players and has badges and screenshots; developers get a documentation of its own under docs/; controls and rules are also explained in the game.
- Why: The user asked for exactly this split instead of the proposed short developer README.
- Cost of change: low

## 2026-12-09 Assumptions after the gap check

- Type: assumption
- Phase: idea
- What: Plain web page without home-screen install or offline play; portrait field on phones, centred on desktop; a reload ends the running round and keeps only the high score; the cat theme later replaces or extends the one look, no theme switch.
- Why: The user skipped the questions on language and offline play and answered about documentation instead; the recommendations stand until the user objects.
- Cost of change: low

## 2026-12-09 New rows: pressure gauge fed by time and shots

- Type: decision
- Phase: idea
- What: A visible gauge fills slowly with time and a bit more with every shot; when full, a new row arrives and the gauge restarts; it fills faster as the round goes on.
- Why: The user did not want rows by time alone but "a mix of move count and time", and chose the shared gauge over two separate counters.
- Cost of change: low

## 2026-12-09 Confirmed assumptions of the idea

- Type: assumption
- Phase: idea
- What: Wall bounce; hanging-free bubbles fall for extra points; current and next bubble shown; aiming line; round lost at the line above the cannon; pause; high score only in the browser on the device; first version without sound, special bubbles and cat visuals; publication on GitHub Pages under the MIT licence; no stack requirements.
- Why: Presented to the user as a list; the user changed only the rule for new rows.
- Cost of change: low

## <date> <short title>

- Type: decision | assumption | change | approval
- Phase: idea | spec | phase <id> | change | feedback | upgrade
- What: <one sentence>
- Why: <one sentence>
- Cost of change: low | medium | high
- Replaces: <date> <title of the earlier entry> (only if it replaces one)

The cost is high when a later change needs a migration or breaks something
others already use: data schema, file and save formats, public URLs and
interfaces, authentication. Claude never takes such decisions alone. They are
taken with the approval of the spec or by an answer from the user.

An entry that revokes or changes an earlier one states in full what holds
now, names the earlier entry under `Replaces:`, and the earlier entry is
deleted, so this file holds only what is valid.

Keep entries short and their titles telling: phases find the entries
they need by their titles and do not read this file in full. Details belong
in ARCHITECTURE.md or the plan.

## 2026-12-09 Platform: browser with mouse and touch

- Type: decision
- Phase: idea
- What: The game runs in the browser on desktop (mouse) and on a phone (touch); no native app.
- Why: The user first chose desktop only, then corrected: "the game should actually also run on the phone with touch".
- Cost of change: medium

## 2026-12-09 Mode: endless with high score

- Type: decision
- Phase: idea
- What: The first version has one endless mode with score and high score; levels are possible later.
- Why: The user chose it; it fits the row timer and is the smallest first version.
- Cost of change: medium

## 2026-12-09 Name and repository

- Type: decision
- Phase: idea
- What: The game is called Cat-a-Pult (slug cat-a-pult) and lives in a public GitHub repository.
- Note: the repository location is settled in "Repository and public address".
- Why: The user chose both; the folder already has the name and it fits the cat theme of the target vision.
- Cost of change: low
