# biaslab

Small, honest experiments about how people decide with money.

Each module is an experiment, then results, then an explainer with sources.
Module 1 is the Prospect Theory Playground: a value chart, a probability
weighting chart, a ten-question bet game, and a fit to your answers.

Hypothetical euros only. Nothing is stored or sent: no backend, no accounts,
no analytics, no cookies, no storage. A test fails if app code gains a network
or storage call.

## Stack

- Solid 2 and Tailwind v4, built by Vite through `vp`
- Maths core in Gleam compiled to JavaScript, behind a typed TypeScript wrapper
- Charts by TanStack Charts through its DOM host
- Static deploy to Cloudflare Workers, served at `biaslab.kevinkraemer.com`

## Develop

```sh
mise install
pnpm install
mise run check
pnpm --filter @biaslab/web dev
```

`mise run check` runs formatting, lint, types, the Gleam tests, Vitest and the
fallow audit. `mise run build` builds the Gleam core, then the site.

## Deploy

`void deploy --platform cloudflare` after a build, or let the Cloudflare Git
integration build on main. The token lives outside the repo.

## Docs

- `CODING_STANDARDS.md` for how the code is judged
- `docs/versions.md` for pinned versions and the Gleam output shape
- `docs/recovery-study.md` for the fitter's measured coverage
- `CONTRIBUTING.md` for setup and secrets
