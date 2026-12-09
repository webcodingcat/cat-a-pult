# ROADMAP: Cat-a-Pult

<!-- A milestone is a version: it ends with all end-to-end tests and a tag.
     A phase is a slice of it that runs and can be checked.
     /wcc:project inserts feedback phases (F1, ...) for reported bugs,
     backlog phases (B1, ...) for backlog items the user takes in, and further milestones before "Later".
     A finished phase shrinks to one line. -->

## Milestone 1: first playable version

- [ ] 01 Field and first shot: walking skeleton including the test harness
      against a real desktop browser and an emulated phone, and the CI.
      Requirements: FIELD-01, FIELD-02, SHOT-01, PUB-01, PUB-02.
      Success criteria:
      1. The page shows the upright field with offset rows of bubbles, on a
         desktop and on a phone screen.
      2. The player aims with mouse or finger, sees the aiming line and
         fires a bubble.
      3. Unit and browser tests run locally with one command each, and
         lint, unit tests and build run on GitHub for every push.
      4. The built page works under the sub-path `/cat-a-pult/` of its
         later public address.
- [ ] 02 Hit and pop. Requirements: SHOT-02, SHOT-03, SHOT-04, POP-01,
      POP-02, ROUND-02. Depends on: 01.
      Success criteria:
      1. A shot bounces off the side walls and sticks in the grid.
      2. Groups of three or more of one colour pop, loose bubbles fall.
      3. The score counts up; current and next bubble are shown.
- [ ] 03 Pressure and round. Requirements: ROW-01, ROW-02, ROW-03,
      ROUND-01, ROUND-03, ROUND-04, ROUND-05, ROUND-06, I18N-01. Depends on:
      02.
      Success criteria:
      1. The gauge fills with time and shots and a new row arrives when it
         is full, faster as the round goes on.
      2. The round ends at the line above the cannon; score and high score
         are shown and a new round can be started.
      3. The high score survives a reload; the round can be paused.
      4. The start screen shows controls and rules in English.
- [ ] 04 Neon look and keyboard. Requirements: SHOT-05, LOOK-01, LOOK-02,
      LOOK-03. Depends on: 03.
      Success criteria:
      1. Bubbles glow in neon colours that contrast clearly with each
         other; popping and falling are animated.
      2. The game can be played with arrow keys and space bar.
      3. The README shows screenshots of the finished look.

## Later

- Special bubbles (bomb, rainbow), combos and particle effects, sound
- Cat theme
- Further languages with a language switch
