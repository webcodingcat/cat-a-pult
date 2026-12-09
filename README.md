# Cat-a-Pult

[![CI](https://github.com/webcodingcat/cat-a-pult/actions/workflows/ci.yml/badge.svg)](https://github.com/webcodingcat/cat-a-pult/actions/workflows/ci.yml)
[![Licence: MIT](https://img.shields.io/badge/licence-MIT-blue.svg)](LICENSE)
[![Play](https://img.shields.io/badge/play-in%20your%20browser-ff2bd6.svg)](https://webcodingcat.github.io/cat-a-pult/)

A neon bubble shooter for the browser. It is still early: you can aim and
shoot bubbles from the cannon, clear groups and collect points.

**Play:** https://webcodingcat.github.io/cat-a-pult/ (the link goes live with
the first release)

## How to play

- Move the mouse over the field to aim the cannon; the aiming line follows.
- Click to fire. On a touch screen, press and drag to aim, and lift your
  finger to fire.
- The bubble in the cannon is the one you fire; the smaller bubble at its
  lower left comes next. The cannon only hands out colours that are still on
  the field.
- The shot bounces off the side walls and sticks to the first bubble (or the
  top of the field) it touches.
- A group of three or more bubbles of the same colour pops. Bubbles that are
  no longer connected to the top fall.
- Each popped bubble scores 10 points and each fallen bubble 20; the score is
  shown above the field.
- New rows, losing the game and the other screens are not in the game yet.

## Prerequisites and setup

To work on the game you need Node.js 24 or 26, npm and git. The steps are in
the [developer documentation](docs/README.md).

## Licence

[MIT](LICENSE)
