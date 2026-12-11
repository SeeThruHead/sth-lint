# sth/no-gen-wrapper

No named function whose whole body returns `Effect.gen(...)`.

## Why

A plain function around Effect.gen has no span name, so traces show an anonymous step, and it invites piping combinators onto the result instead of passing them to Effect.fn.

## Fix

Write it as `const load = Effect.fn("Users.load")(function* (id: UserId) { ... })`, or `Effect.fnUntraced` for a small helper that is not a tracing boundary.

## Flagged

```ts
const load = (id) => Effect.gen(function* () { return yield* find(id) })
```

## Instead

```ts
const load = Effect.fn('Users.load')(function* (id) { return yield* find(id) })
```

## More flagged cases

```ts
function load(id) { return Effect.gen(function* () { return id }) }
```
```ts
const load = (id) => Effect.gen(function* () { return id }).pipe(Effect.orDie)
```
```ts
const users = { load: (id) => Effect.gen(function* () { return id }) }
```

## More cases that pass

```ts
const layer = Layer.effect(Users, Effect.gen(function* () { return {} }))
```
```ts
it.effect('loads', () => Effect.gen(function* () { yield* load }))
```
```ts
const load = (id) => { log(id); return Effect.gen(function* () { return id }) }
```
```ts
export default () => Effect.gen(function* () { return 1 })
```
```ts
const load = (id) => find(id).pipe(Effect.orDie)
```
```ts
const load = (id) => find(id)
```
```ts
const load = (id) => { Effect.gen(function* () { return id }) }
```
```ts
const steps = { *run() { yield 1 } }
```

## Where the rule comes from

effect.md: never a function that only wraps and returns Effect.gen.
