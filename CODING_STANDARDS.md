# Coding Standards

How we judge quality. Read during review, not implementation.

Mechanical parts are enforced by `mise run lint` (vp lint, Solid v2 rules) and
`mise run audit` (fallow boundaries, health budgets).

1. **Declarative.** State to UI without imperative branching. Why: fewer
   branches. Solve: replace `if` cascades with a derivation, and JSX
   conditionals with `Show` or `Switch`.

2. **Composable.** Small blocks that pass the deletion test. Why: light
   callers. Solve: keep a file only if deleting it moves complexity into the
   caller.

3. **Composition first.** A root plus parts, filled with children. Why: no
   prop growth. Solve: content as children of named parts. No slot props (no
   `title`, `description`, `label`, `meta`, `action`, `rail`, `command`, or
   `JSX.Element` props). Element via a part, never an `as` prop.

4. **Single source per meaning.** One home, one import path. Why: one place to
   change. Solve: reuse the `ui/` primitive or `pattern/` drop-in instead of
   hand-rolled HTML. Grep `src/ui/` then `src/pattern/` before writing a new
   element. Cross-`feature` reuse moves down to `src/pattern/`.

5. **Types over interfaces, named imports, no casts, infer inside.** Why:
   catches drift. Solve: fix at source, import from the defining module, no
   barrels. Declare once; narrow at the use site with `Pick`, `Omit`,
   `Parameters`, `ReturnType`, `typeof`. Annotate top-level functions,
   signals, and contracts. Locals are arrow consts; hoisted `function` stays
   at module scope only. Absence is `?`; `null` only for serialization and DOM
   boundaries. Named exports everywhere except route files, which default
   export their `*Route` component.

6. **Explicit machines.** Agreeing flags are a discriminated union, not
   booleans. Why: flags admit impossible states. Solve: one `kind` field,
   transitions in one place, an exhaustive `switch` whose `default` assigns
   the value to `const exhaustive: never`.

7. **Named from speech.** Shared names pair a closed kind with a spoken or
   industry word. Why: inventions hide meaning. Solve: kind from `Page`,
   `Section`, `Row`, `Panel`, `Header`, `Heading`, `Column`, `Frame`, `Label`,
   `Rail`. Compounds are parent plus part.

8. **Data lives where it renders.** State stays local; shareable state goes in
   the URL. Why: shared state couples and dies on reload. Solve: keep local;
   shareable in a search parameter; `derive`, never sync. Build-time data from
   the route, runtime data owned by the rendering feature.

9. **Vertical rhythm.** Blank lines mark logical groups, never edges. Why:
   scan by shape. Solve: one blank between groups, no blank at the start or
   end of a block, no blank inside a `const` group. Blank before `return`
   except when return opens its block.

## Project: Solid plus Vite

Run once, subscribe in JSX. Components run once to build the graph; reads live
in JSX or memos.

- Reads of signals and props live in JSX, never captured outside.
- Key lists with `For`; drive conditionals with `Show` and `Switch`.
- Key by stable id; `For` owns item identity, so no `key` prop.
- Props are not destructured; read `props.x` at the use site.
- State stays local; the URL carries anything a refresh should reproduce.

Control flow, lint rules, and boundaries: see `AGENTS.md`. No em dash (U+2014)
in documentation; recast with a comma, colon, full stop, or parentheses.

## Gleam core

One `api` module plus the `ts/` wrapper. Nothing outside the wrapper imports
generated code. Public functions return `Result` with a typed `CoreError`; no
`let assert`, no bare `/.` on computed denominators, validate at the boundary.
