# sth/deterministic

No `new Date`, `Date.now`, `Math.random`, `crypto.randomUUID` or `performance.now`.

## Why

Reading the real clock or a random source inside the program makes it depend on when and where it runs, so tests cannot pin time and a failure cannot be replayed.

## Fix

Read time through `Clock` or `DateTime.now`, ids and randomness through the `Crypto` or `Random` service, and move time in tests with `TestClock.adjust`.

## Flagged

```ts
const now = new Date()
```

## Instead

```ts
const stamp = Effect.map(DateTime.now, DateTime.formatIso)
```

## More flagged cases

```ts
const started = Date.now()
```
```ts
const roll = Math.random()
```
```ts
const id = crypto.randomUUID()
```

## More cases that pass

```ts
const seen = new Map()
```
```ts
const n = Math.max(a, b)
```

## Where the rule comes from

effect.md: use Clock/DateTime services, never Date.now/new Date/Math.random.
