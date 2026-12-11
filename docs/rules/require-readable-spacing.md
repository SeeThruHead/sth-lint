# sth/require-readable-spacing

A blank line separates top-level declarations, multiline bindings, control flow, returns and the statement after a block; short single-line bindings, imports and overloads stay grouped.

## Why

A wall of statements hides where one step ends and the next begins, so a reader has to parse every line to find the flow; blank lines in fixed places make the steps visible at a glance and leave no spacing for reviewers to argue over.

## Fix

Run `oxlint --fix`, which inserts the blank lines; e.g. a blank line before `return total` and after the `if` block above it.

## Flagged

```ts
const total = (items: ReadonlyArray<number>) => {
  const sum = items.reduce((a, b) => a + b, 0)
  return sum / items.length
}
```

## Instead

```ts
const total = (items: ReadonlyArray<number>) => {
  const sum = items.reduce((a, b) => a + b, 0)
  const count = items.length

  return sum / count
}
```

## More flagged cases

```ts
import { a } from 'a'
export const b = a
```
```ts
const step = () => {
  if (done) {
    stop()
  }
  go()
}
```
```ts
type A = string
const a: A = 'x'
```
```ts
const a = 1
export { a }
```
```ts
const a = 1
// b
const b = 2
```

## More cases that pass

```ts
import { a } from 'a'
import { b } from 'b'

export const c = a + b
```
```ts
const a = 1
const b = 2
```
```ts
function f(a: string): string
function f(a: number): number
function f(a: string | number) { return a }
```
```ts
const run = Effect.gen(function* () {
  const a = yield* A
  const b = yield* B

  return a + b
})
```
```ts
const a = 1 // trailing
const b = 2
```

## Where the rule comes from

Shane via effect.md (readable spacing is required); the rule is dmmulroy/anti-slop's require-readable-spacing (MIT) on the padding engine vendored from ESLint Stylistic (MIT).
