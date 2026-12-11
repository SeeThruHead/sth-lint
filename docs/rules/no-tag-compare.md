# sth/no-tag-compare

No hand-written `_tag` comparison (`x._tag === "A"`, `switch (x._tag)`).

## Why

A hand-written _tag check is not exhaustive, so when a variant is added every === and switch quietly falls through instead of failing to compile.

## Fix

Match exhaustively, `Match.tagsExhaustive({ Running: ..., Stopped: ... })(state)`, the union's `$match`, `Option.match` or `Exit.match`, or use the module's guard such as `Option.isSome`.

## Flagged

```ts
const label = state._tag === 'Running' ? 'on' : 'off'
```

## Instead

```ts
const label = Match.tagsExhaustive({ Running: () => 'on', Stopped: () => 'off' })(state)
```

## More flagged cases

```ts
if ('Stopped' !== state._tag) stop()
```
```ts
switch (state._tag) { case 'Running': break }
```
```ts
const running = state?._tag === 'Running'
```
```ts
switch (state?._tag) { case 'Running': break }
```

## More cases that pass

```ts
expect(error._tag).toBe('NotFound')
```
```ts
const running = Option.isSome(found)
```
```ts
const same = a === b
```
```ts
const before = a._tag < b
```
```ts
switch (state.kind) { case 'on': break }
```

## Where the rule comes from

effect.md, Lessons from reviews: never compare _tag by hand.
