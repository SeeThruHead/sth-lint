# sth/no-non-null-assertion

No non-null assertions (`x!`, `specs[name]!`).

## Why

`!` tells the compiler a value is there without checking, so when it is missing the crash happens later and somewhere else, as `cannot read properties of undefined`.

## Fix

Handle the missing case (`Option.fromNullishOr(specs[name])`, a lookup that fails with a typed error, a guard clause) or change the types so it cannot be missing: `const spec = yield* Specs.find(name)`.

## Flagged

```ts
const spec = specs[name]!
```

## Instead

```ts
const spec = Option.fromNullishOr(specs[name])
```

## More flagged cases

```ts
const port = server.address()!.port
```

## More cases that pass

```ts
const ready = !loading
```

## Where the rule comes from

CLAUDE.md, Code: no non-null assertions.
