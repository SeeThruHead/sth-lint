# sth/no-loops

No for, for...in, for...of, while or do...while loops.

## Why

A loop builds its result by changing variables one step at a time, so what it produces is hidden in the body and one more statement can quietly change it.

## Fix

Say what you produce: `items.map((item) => item.price)`, `filter`, `flatMap`, `reduce`, or `Effect.forEach(items, save)` for effects.

## Flagged

```ts
const prices = []
for (const item of items) prices.push(item.price)
```

## Instead

```ts
const prices = items.map((item) => item.price)
```

## More flagged cases

```ts
for (let i = 0; i < 3; i++) run(i)
```
```ts
for (const key in record) use(key)
```
```ts
while (ready()) step()
```
```ts
do { step() } while (ready())
```

## More cases that pass

```ts
const saved = Effect.forEach(items, save)
```

## Where the rule comes from

CLAUDE.md, Code: functional iteration, no for/while loops.
