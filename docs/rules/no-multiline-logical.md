# sth/no-multiline-logical

No && or || chain that spans several lines (?? is fine).

## Why

A condition spread over several lines mixes several decisions into one expression, and it is easy to misread where an && binds against an ||.

## Fix

Name the condition as a helper of one-line guard clauses, `const canShip = (order) => { if (!order.paid) return false; return order.items.length > 0 }`, then `if (canShip(order))`.

## Flagged

```ts
if (
  order.paid &&
  order.items.length > 0
) ship(order)
```

## Instead

```ts
const canShip = (order) => {
  if (!order.paid) return false
  return order.items.length > 0
}
```

## More cases that pass

```ts
const ok = a && b || c
```
```ts
const name =
  first ??
  fallback
```

## Where the rule comes from

CLAUDE.md, Code: no multi-line &&/|| chains.
