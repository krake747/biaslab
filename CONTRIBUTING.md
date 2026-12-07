# Contributing

Small, honest experiments. Small commits on main, conventional messages with a
lowercase subject.

## Setup

- Node from [`.node-version`](.node-version)
- pnpm pinned by `packageManager` in [`package.json`](package.json)
- Gleam and `vp` pinned in [`mise.toml`](mise.toml)
- Doppler, only if you deploy (see below)

```bash
mise install && pnpm install
mise run check
pnpm --filter @biaslab/web dev
```

## Secrets

`CLOUDFLARE_API_TOKEN` and `CLOUDFLARE_ACCOUNT_ID` are needed to deploy. They
live in Doppler, never in files.

- Local: `doppler run -- wrangler deploy` from `apps/web`, or any command that
  needs them.
- Deploy: Doppler syncs them into the GitHub Actions secrets the
  [`deploy`](.github/workflows/deploy.yml) workflow reads.
- CI needs no keys: tests are local and the static build reads nothing secret.

Without keys, all works except deploying.

## Daily loop: `mise` first

`mise run check` before every commit: web fmt and lint, root fmt, Gleam
format and tests, Vitest, `tsc`, fallow audit. Pre-push runs the same chain.
