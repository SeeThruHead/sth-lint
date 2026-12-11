# sth/no-fail-new

Inside a generator, yield an error instead of `Effect.fail(new X(...))`.

## Why

Errors made with Schema.TaggedError are already yieldable, so wrapping them in Effect.fail is noise and hides that the step ends there.

## Fix

`return yield* new NotFound({ id })` inside `Effect.gen` or `Effect.fn`.

## Flagged

```ts
const find = Effect.fn('Users.find')(function* (id) {
  return yield* Effect.fail(new NotFound({ id }))
})
```

## Instead

```ts
const find = Effect.fn('Users.find')(function* (id) {
  return yield* new NotFound({ id })
})
```

## More cases that pass

```ts
const recover = Effect.catchTag('A', () => Effect.fail(new B()))
```
```ts
const find = Effect.fn('Users.find')(function* (id) {
  return yield* Effect.fail(reason)
})
```

## Where the rule comes from

effect.md: errors are raised with return yield* new X({...}); Effect.fail(new X()) is unnecessary.
