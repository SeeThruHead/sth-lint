# sth/no-object-type

No `object` or `{}` as a type, including as a `Record` value (`Record<string, object>`).

## Why

`object` and `{}` accept almost anything and promise nothing about the fields, so every reader has to probe or cast, and a wrong value passes the compiler.

## Fix

Name the shape: a `Schema.Struct` and its `typeof X.Type`, or the domain type the value really is; for no fields at all write `Record<string, never>`. A generic constraint (`<T extends object>`), a fieldless variant (`Data.TaggedEnum<{ Pending: {} }>`) and the `string & {}` trick are fine.

## Flagged

```ts
const save = (user: object) => store(user)
```

## Instead

```ts
const User = Schema.Struct({ name: Schema.String })
type User = typeof User.Type
```

## Options

- `edges`: Globs of files that read untyped data (AST walkers, decoders), where `object` is allowed. Default: none.

## More flagged cases

```ts
type Settings = Record<string, {}>
```
```ts
type Lookup = { [key: string]: object }
```
```ts
const empty: {} = load()
```
```ts
type Props = {}
```
```ts
type Wrapper = { readonly inner: {} }
```
```ts
interface Wrapper { readonly inner: {} }
```
```ts
type Settings = Record<string, { readonly theme: {} }>
```
```ts
// file: /repo/src/users.ts
// options: {"edges":["tooling/lint/kit/**"]}
const field = (node: object | undefined, key: string) => node
```

## More cases that pass

```ts
const keys = <T extends object>(value: T) => Object.keys(value)
```
```ts
const pick = <T extends {}>(value: T) => value
```
```ts
type Size = 'sm' | 'lg' | (string & {})
```
```ts
type Point = { readonly x: number }
```
```ts
type Outcome = Data.TaggedEnum<{ Pending: {}; Succeeded: { readonly value: number } }>
```
```ts
type Props = Record<string, never>
```
```ts
const keyOf = <T extends Record<string, object>>(value: T) => value
```
```ts
// file: /repo/tooling/lint/kit/Ast.ts
// options: {"edges":["tooling/lint/kit/**"]}
const field = (node: object | undefined, key: string) => node
```

## Where the rule comes from

anti-slop no-object-parameters and no-unsafe-dictionary-type (MIT).
