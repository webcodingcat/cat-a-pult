# IDEA: Cat-a-Pult

## Idea

A small bubble shooter on a vertical playing field. At the bottom sits a
"cannon" that shoots bubbles; at the top hang rows of bubbles, each row
shifted by half a bubble against the previous one (internally a bubble is a
hexagon). The player controls the angle of the cannon and decides when to
fire. Three or more connected bubbles of the same colour pop. New rows are
added from the top, driven by a mix of elapsed time and shots fired. The bubble colours are loud and neon-like.

## Problem

The user wants a small game of their own to play; there is no existing
product to replace. (assumption)

## Goals

1. A complete, playable bubble shooter round in the browser, on a desktop
   computer with the mouse and on a phone with touch.
2. Endless play under growing pressure: new rows keep arriving, the
   player tries to reach a high score before the bubbles reach the bottom.
3. A loud, neon look for the bubbles, with colours that contrast well with
   each other.

## Scope of the first version

- Vertical playing field with a hexagonal bubble grid, rows offset by half
  a bubble.
- Cannon at the bottom: the player sets the angle and fires.
- Several colours; a group of three or more connected bubbles of the same
  colour pops.
- A pressure gauge decides when a new row arrives from the top: it fills
  slowly with time, and every shot fills it a bit more; when it is full, a
  row is added and it starts again. The player always sees how close the
  next row is. The gauge fills faster the longer the round lasts.
- The shot bounces off the left and right walls.
- Bubbles that hang on nothing after a pop fall down and give extra points.
- The player sees the current and the next bubble of the cannon, and an
  aiming line for the shot direction.
- The round can be paused.
- The high score is kept in the browser on the device, without account or
  server.
- Endless mode with a score and a high score; the round ends when the
  bubbles reach the bottom line.
- Played in the browser on desktop (mouse) and on a phone (touch).
- Controls and rules are explained on the start screen of the game. The
  game is prepared for several languages from the start: all texts are kept
  apart from the code; the first version ships English only, without a
  language switch.
- On a phone the game is played in portrait; on a desktop the same upright
  field is shown centred. (assumption)
- A reload ends the running round; only the high score is kept.
  (assumption)

## Target vision (final scope)

The architecture is designed for this target vision; only the first version
is built for now.

- Stays a small game; after the first version mostly polish.
- Special bubbles and effects (for example bombs, rainbow bubbles, combos,
  sound, particle effects).
- A cat theme, matching the name "cat-a-pult" (the cannon as a catapult,
  cat visuals).

## Non-goals

- A native mobile app.
- In the first version: sound, special bubbles and cat visuals (they belong
  to the target vision); it has plain neon bubbles and a simple cannon.

## Possible later (neither goal nor ruled out)

- Levels with a fixed starting field that are won by clearing them.
- An online leaderboard.
- Symbols on the bubbles, so players with a colour vision deficiency can
  tell them apart.
- Adding the game to the phone's home screen and playing offline.
- Further languages (for example German) and a language switch.

## Constraints

- Runs in current desktop and phone browsers (checked on a desktop browser,
  iOS Safari and Android Chrome) as a plain web page, without
  installation. (plain page without offline support: assumption)
- No requirements for stack or tools were named; Claude proposes the stack
  in Design. (assumption)

## Repository and publication

- Repository: public on GitHub in the organisation WebCodingCat, under the
  MIT licence (licence: assumption).
- Publication: deployment of the playable game to GitHub Pages.
  (assumption)

## Documentation

- End users: players. Controls and rules are explained on the start screen
  of the game. The README is aimed at players: what the game is, a link to
  play it, how it is played, with badges and a screenshot.
- Developers: the user and possible outside contributors of the public
  repository; a developer documentation of its own under `docs/` (run,
  test, build, structure, deployment).

## Success criterion

On a desktop browser and on a phone browser the user can play a complete
round from the published link: aim and fire, groups of three or more
same-coloured bubbles pop, new rows arrive when the pressure gauge is
full, the round ends
when the bubbles reach the bottom line, and the score and the high score
are shown. Loose bubbles fall after a pop, the round can be paused, and
the high score is still there after a reload.

## In clarification

none

## Open for the SPEC

- Exact controls (mouse, touch, keyboard).
- Number of colours, field size, how much time and a shot fill the
  pressure gauge, and how the pace grows.
- Scoring.
