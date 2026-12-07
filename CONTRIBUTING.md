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

`CLOUDFLARE_API_TOKEN` deploys the lab. It lives as a GitHub repo secret for
CI and in your shell for local deploys, never in files. The account id comes
from `CLOUDFLARE_ACCOUNT_ID`.

- Local: `void deploy --platform cloudflare` from the repo root after
  `mise run build`. Prebuilt only: add `--dir apps/web/dist --spa`.
- CI deploys on main through the same command once the secret is set.

Without keys, all works except deploying.

## Daily loop: `mise` first

`mise run check` before every commit: web fmt and lint, root fmt, Gleam
format and tests, Vitest, `tsc`, fallow audit. Pre-push runs the same chain.
