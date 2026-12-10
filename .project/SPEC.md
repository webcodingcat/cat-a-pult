# SPEC: Cat-a-Pult

Goals and non-goals are in IDEA.md, the requirements in REQUIREMENTS.md.

## Stack

- Node.js 24 LTS or 26 LTS (development and CI; Vitest excludes 25), npm
- TypeScript 7.0, used for type checking only (`tsc --noEmit`)
- Vite 8.4 (dev server and static build into `dist/`)
- Rendering: HTML Canvas 2D, no game engine; HUD and screens as DOM
- Vitest 5.1 (unit tests of the core, in Node)
- Playwright 1.65 (browser tests; projects: desktop Chromium, emulated
  Android phone on Chromium with touch, emulated iPhone on WebKit with
  touch, there tap and layout only, since a touch drag can be emulated
  only in Chromium, E2). Real iOS Safari and Android Chrome are checked by the user at
  the end of the milestone (LOOK-02).
- Biome 2.6 (lint and format)
- GitHub Actions: `actions/checkout` v7, `actions/setup-node` v7,
  `actions/configure-pages` v6, `actions/upload-pages-artifact` v5,
  `actions/deploy-pages` v5
- (reasoning and sources in DECISIONS.md, checks in
  `research/EXPERIMENTS.md`)
- Package name: `cat-a-pult`

## References

- none

## Accounts and secrets

- GitHub: login of `gh` (account SaijSaij, admin of the organisation
  WebCodingCat), for creating the repository, pushing, enabling Pages and
  releases. No secret is stored in the project.

## Machine prerequisites

- Elevated rights (administrator, root): none
- Node.js 24 or newer, git, `gh`; the Playwright browsers are downloaded
  into the user's cache by `npx playwright install chromium webkit`.

## Repository

- Host: https://github.com/WebCodingCat/cat-a-pult, public from its
  creation (the user's decision at the setup)
- Tool: `gh` logged in with the scopes repo and workflow
- Licence: MIT
- CI: `.github/workflows/ci.yml`, on pushes to `main` and `wcc/milestone-*`
  and on pull requests: `npm run lint`, `npm run typecheck`,
  `npm run test`, `npm run build`; end-to-end tests stay local.
  `.github/workflows/pages.yml`, on pushes to `main`: builds and deploys
  `dist/` to GitHub Pages.

## Release

- Version tag: `vX.Y.Z`; next version: minor per milestone, starting with
  `v0.1.0`, the user confirms
- Remote: `origin`, https://github.com/WebCodingCat/cat-a-pult
- Tools: `gh` logged in with the scopes repo and workflow
- Before the tag: CI and the Pages workflow are green on the pushed commit
  of `main` (`gh run list --branch main --limit 2`); Pages is enabled with
  the source "GitHub Actions"
- The tag starts: nothing; the deployment already ran on the push to `main`
- Notes: the message of the annotated tag (`gh release create
  --notes-from-tag`)
- Done when: `gh release view <tag>` shows the release and
  https://webcodingcat.github.io/cat-a-pult/ serves the game

## Documentation

- D1 User documentation: `README.md`, for players, a short guide: what the
  game is, the link to play, how it is played, badges (CI, licence, play
  link) and exactly one screenshot (the game on a desktop browser, kept under
  `docs/images/`), centred and shown 320 px wide; that the game also runs
  on phones is said in the text. The controls and
  rules are also explained on the start screen of the game.
- D2 Developer documentation: `docs/` (entry `docs/README.md`), for the
  user and outside contributors, covers setup, every npm script, tests,
  architecture overview, how to add a language, deployment.
