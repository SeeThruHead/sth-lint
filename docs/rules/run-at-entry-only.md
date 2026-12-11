# sth/run-at-entry-only

`Effect.run*` and `runMain` only in entry files.

## Why

Running an effect in the middle of the program escapes its scope, error channel and interruption, so failures turn into thrown exceptions or unhandled rejections and resources outlive their owner.

## Fix

Return the effect and compose it (`yield*`, `Effect.flatMap`), and run the whole program once at the entry point, `BunRuntime.runMain(main)`; list real entry files in the `entries` option.

## Flagged

```ts
// file: /repo/src/users/Users.ts
const user = await Effect.runPromise(loadUser(id))
```

## Instead

```ts
// file: /repo/src/main.ts
BunRuntime.runMain(main)
```

## Options

- `entries`: Globs of files allowed to run effects. A glob without a leading `/` or `**/` matches the end of the path. Default: `src/main.ts`, `src/app/main.ts`, `src/app/server.ts`, `src/app/cli.ts`, `src/client/main.ts`, `tools/**`, `scripts/**`, `*-hook.ts`.

## More flagged cases

```ts
// file: /repo/src/main.ts
// options: {"entries":["bin/*.ts"]}
NodeRuntime.runMain(main)
```

## More cases that pass

```ts
// file: /repo/tools/seed.ts
Effect.runPromise(program)
```
```ts
// file: /repo/src/daemon.ts
// options: {"entries":["src/daemon.ts"]}
Effect.runFork(program)
```
```ts
// file: /repo/src/feature.ts
const program = Effect.map(load, render)
```
```ts
// file: /repo/src/feature.ts
job.runNow()
```
```ts
// file: /repo/src/feature.ts
Effect[method](program)
```

## Where the rule comes from

greenfield-personal.md: Effect.run* is called once, at the entry point.
