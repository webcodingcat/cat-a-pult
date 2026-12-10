# Cat-a-Pult

[![CI](https://github.com/webcodingcat/cat-a-pult/actions/workflows/ci.yml/badge.svg)](https://github.com/webcodingcat/cat-a-pult/actions/workflows/ci.yml)
[![Licence: MIT](https://img.shields.io/badge/licence-MIT-blue.svg)](LICENSE)
[![Play](https://img.shields.io/badge/play-in%20your%20browser-ff2bd6.svg)](https://webcodingcat.github.io/cat-a-pult/)

A neon bubble shooter for the browser, on desktop and on phones: aim and shoot
bubbles from the cannon, clear groups, collect points and keep the field from
filling up.

**Play:** https://webcodingcat.github.io/cat-a-pult/ (the link goes live with
the first release)

<p align="center"><img src="docs/images/play-desktop.png" width="320" alt="The game on a desktop browser"></p>

## How to play

- Move the mouse over the field to aim the cannon; the aiming line follows.
  Or aim with the left and right arrow keys (hold to keep turning).
- Click to fire, or press Space. On a touch screen, press and drag to aim, and lift your
  finger to fire.
- The bubble in the cannon is the one you fire; the smaller bubble at its
  lower left comes next. The cannon only hands out colours that are still on
  the field.
- The shot bounces off the side walls and sticks to the first bubble (or the
  top of the field) it touches.
- A group of three or more bubbles of the same colour pops. Bubbles that are
  no longer connected to the top fall.
- Each popped bubble scores 10 points and each fallen bubble 20; the score
  is shown above the field; your best score is on the start and game-over
  screens.
- The pressure bar under the score fills with time and with every shot. When it is
  full, a new row of bubbles pushes in from the top and the bar starts again.
  The more rows have come, the faster the bar fills (up to a limit).
- If bubbles reach the line just above the cannon, the game is over. The
  game-over screen shows your score and best score, and "Play again" starts a
  new round.
- Press P or Escape, or use the Pause button, to pause; the game also pauses
  when you switch to another tab. Your best score is kept in the browser.
- The start screen explains the controls and rules; press "Play" to begin.

## Prerequisites and setup

To work on the game you need Node.js 24 or 26, npm and git. The steps are in
the [developer documentation](docs/README.md).

## Licence

[MIT](LICENSE)
