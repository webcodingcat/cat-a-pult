# DECISIONS

Every decision Claude takes without asking, and every assumption, is recorded
here, as long as it holds. Newest entries first.

Format:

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
