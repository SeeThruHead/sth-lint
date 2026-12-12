# sth/no-runtime-typeof

No `typeof value === ...` checks, outside a type guard or a Schema/Predicate definition.

## Why

A `typeof` check narrows how a value is stored, not what it means, so `typeof id === 'string'` lets an email through as a user id and every caller repeats the poke.

## Fix

Decode where the data enters (`Schema.decodeUnknownEffect(UserId)(raw)`) and pass the typed value on; where a check is really needed, use `Predicate.isString(value)` or write it once inside a type guard.

## Flagged

```ts
const label = typeof id === 'string' ? id : String(id)
```

## Instead

```ts
const id = Schema.decodeUnknownSync(UserId)(raw)
```

## More flagged cases

```ts
const kind = typeof value
```
```ts
const big = typeof n > 'm'
```

## More cases that pass

```ts
const isUser = (u: unknown): u is User => typeof u === 'object' && u !== null
```
```ts
const Port = Schema.declare((u) => typeof u === 'number')
```
```ts
const hasWindow = typeof window !== 'undefined'
```
```ts
const missing = 'undefined' === typeof document
```
```ts
type Config = typeof config
```
```ts
const off = !ready
```

## Where the rule comes from

anti-slop no-runtime-typeof (MIT).
