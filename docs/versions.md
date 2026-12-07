# Versions (001 spike, 2026-12-07)

Source of truth for "latest" at scaffold time. Recheck before 002.

## Toolchain (mise)

- `node` 26.14.0
- `pnpm` 12.27.0 (mise) / npm registry shows 12.26.0 — pin 12.27.0 in `mise.toml`
- `gleam` 1.19.2 (`mise ls-remote gleam` max)

## Hex (Gleam)

- `gleam_stdlib` 1.3.1
- `gleeunit` 1.11.0
- `qcheck` 1.0.5 — `pub fn bounded_float(from low: Float, to high: Float) -> Generator(Float)`
- `prng` 6.0.0
- `gleam_yielder` 1.1.0 (pulled by qcheck, do not pin directly)

## npm (web, via `vp` / `vite-plus`)

`vp` 1.9.0 (mise tool). `vite-plus` 1.9.0 + `vite-plus-core` 8.4.0 via workspace
catalog, `vite@*` overridden to `vite-plus-core` (same as `kevinkraemer`).
`oxfmt` / `oxlint` come with the `vp` stack, no direct deps.
Current vp-stack pins: `oxfmt` 0.82.0, `oxlint` 1.97.0 (both published
2026-12-07, inside the default 24h supply-chain window at the time).
`pnpm install` passes from the committed lockfile with no excludes; only a
fresh resolution pulling young packages needs temporary
`minimumReleaseAgeExclude` pins (see `pnpm-workspace.yaml` comment).

## Root tooling

- `@commitlint/cli` 21.3.0 + `@commitlint/config-conventional` 21.3.0
- `lefthook` 2.3.1 (hook install via `prepare`, skipped on CI)

- `solid-js` 2.0.5 (`@solidjs/web` 2.0.5 must match)
- `@solidjs/router` 2.0.1
- `@solidjs/vite-plugin` 3.0.1
- `eslint-plugin-solid` 0.20.1 (Solid v2 rule set, `solid: { version: 2 }`)
- `@types/node` 26.6.11 (root devDep, satisfies root `types: ["node"]`)
- `vite` 8.4.1 (plain vite, no vite-plus in biaslab)
- `typescript` 7.0.2
- `vitest` 5.1.2
- `oxfmt` 0.82.0
- `oxlint` 1.97.0
- `tailwindcss` 4.3.5 + `@tailwindcss/vite` 4.3.5
- `vite-gleam` 1.7.1 — fallback only. Peer `vite ^7.2.4`, incompatible with vite 8. Do not adopt.

## Gleam JS output (verified in /tmp/opencode/gleam-spike)

Template: `gleam new <name> --template javascript --skip-git --skip-github`.
`gleam.toml` needs `target = "javascript"` + `[javascript] typescript_declarations = true`.

Build: `gleam build --target javascript` writes:

- `build/dev/javascript/<package>/<module>.mjs`
- `build/dev/javascript/<package>/<module>.d.mts` (NOT `.d.ts`)
- `.mjs` starts with `/// <reference types="./<module>.d.mts" />`

Example `spike.mjs`:

```js
import * as $float from "../gleam_stdlib/gleam/float.mjs";
export function try_power(base, exp) {
    return $float.power(base, exp);
}
```

Example `spike.d.mts`:

```ts
import type * as _ from "./gleam.d.mts";
export function try_power(base: number, exp: number): _.Result<number, undefined>;
```

`Nil` error maps to `undefined` in TS. Runtime `Result` uses prelude helpers:
`Result$isOk`, `Result$isError`, `Result$Ok$0`, `Result$Error$0`, `Ok`, `Error`
from `build/dev/javascript/prelude.mjs` (`gleam.mjs` re-exports prelude).

Wrapper rule stands: `ts/index.ts` imports generated files by relative path,
`apps/web` imports `@biaslab/core` only.

## float Result shapes (verified)

- `power(base, exp)`: `Error(Nil)` when `(base < 0 && fractional exp)` or `(base == 0 && exp < 0)`. So `power(-1, 0.5) == Error`.
- `divide(a, b)`: `Error(Nil)` when `b == 0`. Not 0. Plain `/.` operator returns 0 on div-zero, must not use on computed denominators.
- `logarithm(x)`: `Error(Nil)` when `x <= 0`.

All public core fns return `Result`, map `Error(Nil)` to typed `CoreError` in wrapper.
