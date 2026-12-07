# Agents

Simple static SPA lab: Solid 2 + Tailwind v4, TypeScript, Vite via `vp`.
Maths core in Gleam compiled to JavaScript, behind a typed TS wrapper.
Deploys as static assets to `biaslab.kevinkraemer.com`. No backend, no storage.

## Coding rules

Quality is judged by [`CODING_STANDARDS.md`](CODING_STANDARDS.md). The short
form:

- Write code only; comments only on request.
- Types over interfaces. Props inline first, module-level for reuse. Fix at source instead of casting.
- Curly braces on all control statements.
- Import from the defining module; keep barrels out. Named imports only.
- Components own runtime data fetching and logic; take no environment or host config via props.
- Cover black-box behavior; white-box file tests earn nothing.

## Boundaries

- `routes` composes only: params, then page sections in order.
- `features` owns sections and stateful UI behind domain names, never a `page`.
- `pattern` holds shared drop-in UI; imports only `core`, `ui`, `pattern`.
- `core` is pure logic. `ui` holds Solid-only primitives.
- One Gleam `api` module plus `ts/` wrapper. `apps/web` imports `@biaslab/core` only, never Gleam files.

## Reply contract

- Short declarative sentences. Lead with what changes.
- Every claim carries evidence or a label: measured, inferred, or guess.
- Run the check here and paste the result. Push back when the evidence points the other way.
