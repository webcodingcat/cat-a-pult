# REQUIREMENTS: Cat-a-Pult

One line per requirement: one checkable capability, its goal in IDEA.md, its
test level. IDs are a category prefix and a number; they never change and
are not reused.

Test levels: `unit` (checked in code), `e2e` (against the real environment
or a browser), `none` (wiring or configuration the tests around it cover),
`manual` (only what no test can judge; the user checks it).

## Milestone 1

### Playing field (`FIELD`)

- FIELD-01 A round starts with several rows of coloured bubbles at the top,
  each row shifted by half a bubble against the one above (goal 1) [unit]
- FIELD-02 The upright field fits the screen: full height in portrait on a
  phone, centred on a desktop, also after resizing or rotating (goal 1) [e2e]

### Aiming and shooting (`SHOT`)

- SHOT-01 Player aims with the mouse or a finger, sees an aiming line, and
  fires with a click or by lifting the finger (goal 1) [e2e]
- SHOT-02 The fired bubble flies in the aimed direction and bounces off the
  left and right walls (goal 1) [unit]
- SHOT-03 The fired bubble sticks in the nearest free place of the grid when
  it touches a bubble or the top edge (goal 1) [unit]
- SHOT-04 Player sees the current and the next bubble of the cannon; only
  colours still on the field are handed out (goal 1) [unit]
- SHOT-05 On a desktop the player can also aim with the arrow keys and fire
  with the space bar (goal 1) [e2e]

### Popping (`POP`)

- POP-01 A group of three or more connected bubbles of the same colour pops
  when the fired bubble completes it (goal 1) [unit]
- POP-02 Bubbles that are no longer connected to the top after a pop fall
  down (goal 1) [unit]

### New rows (`ROW`)

- ROW-01 A pressure gauge fills with time and a bit more with every shot;
  when it is full, a new row arrives at the top, all bubbles move down one
  row and the gauge restarts (goal 2) [unit]
- ROW-02 The gauge fills faster the longer the round lasts (goal 2) [unit]
- ROW-03 Player always sees how full the gauge is (goal 2) [e2e]

### Round and score (`ROUND`)

- ROUND-01 The round ends when a bubble reaches the line above the cannon
  (goal 2) [unit]
- ROUND-02 Popped bubbles give points, fallen bubbles give extra points;
  the score is shown during the round (goal 2) [unit]
- ROUND-03 After the round the player sees score and high score and can
  start a new round (goal 2) [e2e]
- ROUND-04 The high score is still there after a reload on the same device
  (goal 2) [e2e]
- ROUND-05 Player can pause and resume; while paused nothing moves and the
  gauge does not fill (goal 2) [unit]
- ROUND-06 A start screen explains controls and rules in English and starts
  the round (goal 1) [e2e]

### Languages (`I18N`)

- I18N-01 Every text the game shows comes from a language table kept apart
  from the code; a further language is added as one more table (goal 1)
  [unit]

### Look (`LOOK`)

- LOOK-01 Bubbles have loud neon colours with a glow and are easy to tell
  apart at a glance while playing (goal 3) [manual]
- LOOK-02 Popping and falling are animated and the game runs smoothly on a
  phone (goal 3) [manual]

- LOOK-03 Every two bubble colours contrast clearly: their distance in the
  CIELAB colour space (CIE76) is at least 50 (goal 3) [unit]

### Publication (`PUB`)

- PUB-01 The built game runs under the sub-path of its GitHub Pages address
  (goal 1) [e2e]
- PUB-02 Every push runs lint, unit tests and build on GitHub; a push to
  `main` hands the built game to GitHub Pages (goal 1) [none]

### Documentation (`DOC`)

They hold at the close of every phase, measured against what is built so
far, and belong to no single phase.

- DOC-01 The README is written for players: what the game is, the link to
  play, how it is played, badges and screenshots; every relative link and
  image in it resolves, and the play link is the public address named in
  SPEC.md [unit]
- DOC-02 Every npm script of the project is described in the developer
  documentation under `docs/` [unit]
- DOC-03 README and developer documentation read well for their audience
  [manual]

## Later

What the target vision in IDEA.md will need, not built yet. No test level
until a milestone takes it in.

- FX-01 Special bubbles (bomb, rainbow)
- FX-02 Combos and particle effects
- FX-03 Sound
- THEME-01 Cat theme: the cannon as a catapult, cat visuals

## Out of scope

| What                                    | Why                                                                     |
| --------------------------------------- | ----------------------------------------------------------------------- |
| Native mobile app                       | Non-goal in IDEA.md                                                     |
| Levels with a win condition             | Possible later; the first version is endless                            |
| Online leaderboard                      | Possible later; needs a server                                          |
| Symbols on bubbles for colour vision deficiency | Possible later; the user: not yet in version 1 |
| Home-screen install and offline play    | Possible later                                                          |
| Further languages and a language switch | Possible later; the first version ships English only, prepared for more |
| Resuming a round after a reload         | Assumption: only the high score is kept                                 |

## Coverage

| Requirement | Phase | Done |
| ----------- | ----- | ---- |
| FIELD-01    | 01    |      |
| FIELD-02    | 01    |      |
| SHOT-01     | 01    |      |
| PUB-01      | 01    |      |
| PUB-02      | 01    |      |
| SHOT-02     | 02    |      |
| SHOT-03     | 02    |      |
| SHOT-04     | 02    |      |
| POP-01      | 02    |      |
| POP-02      | 02    |      |
| ROUND-02    | 02    |      |
| ROW-01      | 03    |      |
| ROW-02      | 03    |      |
| ROW-03      | 03    |      |
| ROUND-01    | 03    |      |
| ROUND-03    | 03    |      |
| ROUND-04    | 03    |      |
| ROUND-05    | 03    |      |
| ROUND-06    | 03    |      |
| I18N-01     | 03    |      |
| SHOT-05     | 04    |      |
| LOOK-01     | 04    |      |
| LOOK-02     | 04    |      |
| LOOK-03     | 04    |      |
