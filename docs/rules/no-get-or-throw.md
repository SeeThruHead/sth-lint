# sth/no-get-or-throw

No `getOrThrow` or `getOrThrowWith`.

## Why

GetOrThrow turns an expected absence or failure into a thrown exception, which escapes the typed error channel and surfaces as a defect far from the cause.

## Fix

Handle both cases: `Option.match(found, { onNone: ..., onSome: ... })`, `Option.getOrElse`, or fail with a typed error when the value is missing.

## Flagged

```ts
const user = Option.getOrThrow(found)
```

## Instead

```ts
const name = Option.match(found, { onNone: () => 'guest', onSome: (user) => user.name })
```

## More flagged cases

```ts
const user = load().getOrThrow()
```
```ts
const value = Result.getOrThrowWith(result, toError)
```

## More cases that pass

```ts
const name = Option.getOrElse(found, () => 'guest')
```

## Where the rule comes from

sth-retro house rule no-get-or-throw; effect.md: expected failures are typed errors.
