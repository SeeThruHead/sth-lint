# sth/no-loose-helpers

A file that defines a `Context.Service` holds just the service: no non-exported top-level functions. Any other file keeps at most a few.

## Why

A pile of loose helpers above the code that uses them hides what the file is about and scatters each domain type's calculations across files, so the same calculation gets written again elsewhere.

## Fix

Move a pure calculation on a domain type into that type's module and call it through it (`Pinned.roots(pins)`, `Array.map(ServiceNode.toView)`); make anything with state or dependencies a service method; inline a helper used once or make it a named `yield*` step.

## Flagged

```ts
const rootsOf = (pins: Pins) => pins.filter(isRoot)
export class Supervisor extends Context.Service<Supervisor, Shape>()('Supervisor') {}
```

## Instead

```ts
export class Pins extends Context.Service<Pins, { readonly roots: () => Effect.Effect<Roots> }>()('Pins') {}
export const layer = Layer.succeed(Pins, { roots: () => Pinned.roots(pins) })
```

## Options

- `maxLoose`: Most non-exported top-level functions allowed in a file with no service (default 4).

## More flagged cases

```ts
const a = () => 1
const b = () => 2
function c() { return 3 }
const d = Effect.fnUntraced(function* () {})
const e = function () {}
```
```ts
// options: {"maxLoose":1}
const a = () => 1
const b = () => 2
```

## More cases that pass

```ts
const a = () => 1
const b = () => 2
function c() { return 3 }
const d = Effect.fn(function* () {})
```
```ts
export const a = () => 1
export function b() { return 2 }
const limit = 3
const c = () => 4, d = 5
```
```ts
// options: {"maxLoose":3}
const a = () => 1
const b = () => 2
const c = () => 3
```

## Where the rule comes from

Shane via CLAUDE.md (a function lives with what it is about).
