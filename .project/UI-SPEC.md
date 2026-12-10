# UI-SPEC: Cat-a-Pult

Binding rules for everything the user sees. Whoever builds user interface
follows them and invents nothing on top. What is missing here is added before
it is built.

## Foundation

- Component library or design system: own components (plain DOM and CSS)
- Reference: none

## Colours

- Background: `#0a0a14`; field background: `#11111f`; walls and lines:
  `#2a2a4a`
- Text: `#f2f2ff`; muted text: `#9a9ac0`; accent (buttons, gauge): `#00f0ff`;
  danger (lose line, gauge above 80 %): `#ff2b6b`
- Bubbles, in this order: red `#ff2a2a`, yellow `#ffee00`, green `#2bff4a`,
  cyan `#00e5ff`, blue `#4d5bff`, magenta `#ff2bd6`; hues about 60° apart,
  so every pair contrasts (smallest CIELAB distance 62, blue to magenta;
  LOOK-03 demands at least 50). Each with a white highlight and an outer
  glow in its own colour. A palette with fewer colours uses the first ones
  of this order.
- Light and dark mode: dark only

## Typography

- `system-ui, sans-serif`; body 16 px, HUD numbers 20 px bold, screen
  titles 32 px bold, small print 13 px

## Spacing and grid

- Base unit: 4 px, steps used: 8, 16, 24
- The field keeps the ratio of its field units and is scaled to the largest
  size that fits the viewport (`100dvh`), centred; no breakpoints

## Building blocks

- Button: outlined in accent with a glow; states default, hover, focus
  (visible ring), pressed; minimum size 44 × 44 px
- Overlay panel: centred card over the dimmed field, title, text, one
  primary button
- Gauge: horizontal bar above the field, fills left to right, accent,
  danger above 80 %
- HUD value: label in muted text above a number
- Cannon: a short barrel in walls-and-lines `#2a2a4a` with an accent
  `#00f0ff` outline, centred at the bottom of the field, turning with the
  aim; the current bubble sits at its base
- Aiming line: dashed line in accent `#00f0ff` at 60 % opacity from the
  cannon in the aiming direction to the edge of the field

## Views

- Start: overlay with the title, three lines of rules and controls, the
  high score as a HUD value (0 without a stored one), button "Play"
- Play: HUD row (score, pause button; no high score during a round), gauge, field with the
  cannon and the current and next bubble at the bottom
- Pause: overlay with "Paused" and button "Resume"
- Game over: overlay with score, high score (marked when new) and button
  "Play again"

## Behaviour

- Loading, empty states and errors: no loading state; without a stored high
  score the HUD shows 0
- Keyboard and accessibility: every button reachable and operable by
  keyboard; the gauge is a `progressbar` with its value; score changes are
  not announced live; animations of popping and falling take at most
  400 ms
- Touch: the canvas has `touch-action: none`; no text selection, no page
  scroll or zoom while playing

## Language of the interface

- English, short and playful, informal; all texts from the `i18n` table
