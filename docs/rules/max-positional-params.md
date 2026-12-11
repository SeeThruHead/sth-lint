# sth/max-positional-params

At most two positional parameters, and never two of the same type; past that a function takes one named object.

## Why

A call like `move(from, to, 3, true)` can't be read without the signature, and two parameters of one type swap without a type error, so `transfer(payer, payee)` silently pays the wrong way.

## Fix

Take one object and destructure it: `followChanges({ worktree, session, targets, base })`, `transfer({ from, to })`.

## Flagged

```ts
const transfer = (payer: Account, payee: Account) => ledger.move(payer, payee)
```

## Instead

```ts
const transfer = ({ from, to, amount }: Transfer) => ledger.move({ from, to, amount })
```

## Options

- `max`: Most positional parameters allowed (default 2).

## More flagged cases

```ts
function move(from, to, steps) { return [from, to, steps] }
```
```ts
const save = Effect.fn('save')(function* (a: A, b: B, c: C) { yield* store(a, b, c) })
```
```ts
const save = Effect.fnUntraced(function* (a: A, b: B, c: C) { yield* store(a, b, c) })
```
```ts
type Ledger = { readonly move: (from: Id, to: Id) => Effect.Effect<void> }
```
```ts
type Ledger = { move(from: Id, amount: Money, to: Id): void }
```
```ts
const range = (start: number = 0, end: number = 10) => [start, end]
```

## More cases that pass

```ts
const total = items.reduce((sum, item, index, all) => sum + item, 0)
```
```ts
const label = (name: string, count: number) => `${name}: ${count}`
```
```ts
const add = (a, b) => a + b
```
```ts
const save = Effect.fn('save')(function* (user: User, at: Instant) { yield* store(user, at) })
```
```ts
// options: {"max":3}
const pick = (a, b, c) => a
```
```ts
const now = () => clock.now()
```
```ts
const later = run(0, (a, b, c) => a)
```
```ts
type Callback = (a: string, b: string, c: string) => void
```
```ts
const label = (name: string = 'x', count?: number) => name
```

## Where the rule comes from

CLAUDE.md, Code: no long positional argument lists.
