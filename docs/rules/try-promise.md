# sth/try-promise

Use `Effect.tryPromise` with a typed error, never `Effect.promise`.

## Why

A rejected Effect.promise becomes a defect, so it skips every catchTag and the caller gets a crash instead of the typed failure every other path returns.

## Fix

`Effect.tryPromise({ try: () => fetch(url), catch: (cause) => new FetchFailed({ cause }) })`.

## Flagged

```ts
const page = Effect.promise(() => fetch(url))
```

## Instead

```ts
const page = Effect.tryPromise({ try: () => fetch(url), catch: (cause) => new FetchFailed({ cause }) })
```

## Where the rule comes from

effect.md, Lessons from reviews: anything that can reject gets Effect.tryPromise.
