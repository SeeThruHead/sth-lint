# sth/no-casts

No `as` casts or `<T>` assertions (`as const` is fine).

## Why

A cast tells the compiler to trust you, so the check is switched off exactly where the types disagree and the bug moves to run time.

## Fix

Restructure until it typechecks: decode outside data with Schema, narrow with a Predicate or a match, or let a generic resolve at the call site instead of annotating inside.

## Flagged

```ts
const order = body as Order
```

## Instead

```ts
const order = Schema.decodeUnknownEffect(Order)(body)
```

## More flagged cases

```ts
// file: file.ts
const order = <Order>body
```

## More cases that pass

```ts
const modes = ['a', 'b'] as const
```

## Where the rule comes from

CLAUDE.md and greenfield-personal.md: no any and no as casts.
