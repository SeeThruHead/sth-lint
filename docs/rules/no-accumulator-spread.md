# sth/no-accumulator-spread

No `reduce` whose callback copies its accumulator into a new object or array (spread, `Object.assign`, `concat` and the like).

## Why

Copying the accumulator copies everything built so far on every step, so the reduce is quadratic and slows down sharply as the input grows.

## Fix

Build the collection in one call: `Object.fromEntries(items.map((item) => [item.id, item]))`, `Map.groupBy`, `Object.groupBy` or `flatMap`.

## Flagged

```ts
const byId = items.reduce((acc, item) => ({ ...acc, [item.id]: item }), {})
```

## Instead

```ts
const byId = Object.fromEntries(items.map((item) => [item.id, item]))
```

## More flagged cases

```ts
const all = lists.reduce((acc, list) => { return [...acc, ...list] }, [])
```
```ts
const all = items.reduce((acc, item) => acc.concat([item]), [])
```
```ts
const byId = items.reduce((acc, item) => Object.assign({}, acc, { [item.id]: item }), {})
```
```ts
const sorted = items.reduceRight((acc, item) => acc.toSorted(), [])
```

## More cases that pass

```ts
const total = items.reduce((sum, item) => sum + item.price, 0)
```
```ts
const parts = items.reduce((acc, item) => { return [...other, item] }, [])
```
```ts
const last = items.reduce((acc, item) => { use(acc) }, 0)
```
```ts
const merged = items.reduce(merge, {})
```
```ts
const merged = items.reduce(({ a }, item) => ({ a, item }), {})
```
```ts
const merged = items.reduce((acc, item) => other.concat(item), [])
```
```ts
const merged = items.reduce((acc, item) => Object.assign({}, other, item), {})
```
```ts
const merged = items.reduce((acc, item) => acc.at(0), [])
```
```ts
const merged = items.reduce()
```
```ts
const keys = items.map((acc) => ({ ...acc }))
```

## Where the rule comes from

sth-retro house rule no-accumulator-spread; anti-slop no-reduce-accumulator-copy (MIT).
