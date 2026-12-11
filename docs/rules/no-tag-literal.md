# sth/no-tag-literal

No `_tag` written by hand in an object literal or a type.

## Why

A tagged value built by hand skips the union's constructor, so its fields are never checked and the union has no single definition that a new variant must go through.

## Fix

Define the union once (`Schema.TaggedStruct` with `Schema.Union` where it crosses a boundary, `Data.TaggedEnum` otherwise) and build values with its constructors, `State.Running({ since })`.

## Flagged

```ts
const state = { _tag: 'Running', since }
```

## Instead

```ts
const state = State.Running({ since })
```

## More flagged cases

```ts
type State = { readonly _tag: 'Running' } | { readonly _tag: 'Stopped' }
```
```ts
const state = { '_tag': 'Running' }
```

## More cases that pass

```ts
const tag = state._tag
```
```ts
const read = ({ _tag }) => _tag
```
```ts
type Point = { readonly x: number }
const p = { x: 1 }
```
```ts
const tagOf = <T extends { readonly _tag: string }>(value: T): T['_tag'] => value._tag
```

## Where the rule comes from

effect.md, Lessons from reviews: never build a tagged value as an object literal.
