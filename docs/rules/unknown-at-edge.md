# sth/unknown-at-edge

`unknown` only where untyped data enters; nothing past the edge takes, returns or stores it.

## Why

`unknown` that travels past the boundary pushes the decoding job onto every function that touches it, so checks get repeated, skipped or done with casts.

## Fix

Decode where the data enters, `const order = yield* Schema.decodeUnknownEffect(Order)(body)`, and pass the typed value on; files that really are the edge go in the `edges` option.

## Flagged

```ts
const total = (order: unknown): number => count(order)
```

## Instead

```ts
const total = (order: Order): number => order.items.length
```

## Options

- `edges`: Globs of files where untyped data enters (request handlers, decoders, process boundaries). Default: none. Type guards (`(u: unknown): u is X`), catch clauses, `catch:` callbacks, generic constraints and `satisfies` are always allowed.

## More flagged cases

```ts
type Event = { readonly payload: Record<string, unknown> }
```
```ts
const load = (): unknown => read()
```

## More cases that pass

```ts
const isUser = (value: unknown): value is User => Predicate.hasProperty(value, 'id')
```
```ts
try { run() } catch (error: unknown) { report(error) }
```
```ts
const f = <A extends unknown>(a: A) => a
```
```ts
Effect.tryPromise({ try: () => load(), catch: (cause: unknown) => new Failed({ cause }) })
```
```ts
// file: /repo/src/http/Routes.ts
// options: {"edges":["src/http/**"]}
export const parse = (body: unknown) => decode(body)
```

## Where the rule comes from

effect.md, Lessons from reviews: unknown lives only at the edge.
