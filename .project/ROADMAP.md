# ROADMAP: Cat-a-Pult

<!-- A milestone is a version: it ends with all end-to-end tests and a tag.
     A phase is a slice of it that runs and can be checked.
     /wcc:project inserts feedback phases (F1, ...) for reported bugs,
     backlog phases (B1, ...) for backlog items the user takes in, and further milestones before "Later".
     A finished phase shrinks to one line. -->

## Milestone 1: first playable version

- [x] 01 Field and first shot (FIELD-01, FIELD-02, SHOT-01, PUB-01, PUB-02)
- [x] 02 Hit and pop (SHOT-02, SHOT-03, SHOT-04, POP-01, POP-02, ROUND-02)
- [x] 03 Pressure and round (ROW-01, ROW-02, ROW-03, ROUND-01, ROUND-03, ROUND-04, ROUND-05, ROUND-06, I18N-01)
- [x] 04 Neon look and keyboard (SHOT-05, LOOK-01, LOOK-02, LOOK-03)
- [ ] 05 High score off the play bar, one README screenshot. Requirements: ROUND-07. Depends on:
      04.
      Success criteria:
      1. During a round the bar above the field shows only the score and
         the pause button.
      2. The start screen shows the high score, also right after a reload.
      3. The game-over screen still shows score and high score.
      4. The README shows one screenshot, centred and smaller than before;
         the second image is gone from the repository.

## Later

- Special bubbles (bomb, rainbow), combos and particle effects, sound
- Cat theme
- Further languages with a language switch
