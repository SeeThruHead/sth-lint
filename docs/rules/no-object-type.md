# sth/no-object-type

No `object` or `{}` as a type, including as a `Record` value (`Record<string, object>`).

## Why

`object` and `{}` accept almost anything and promise nothing about the fields, so every reader has to probe or cast, and a wrong value passes the compiler.

## Fix

Name the shape: a `Schema.Struct` and its `typeof X.Type`, or the domain type the value really is; a generic constraint (`<T extends object>`) and the `string & {}` trick are fine.

## Flagged

```ts
const save = (user: object) => store(user)
```

## Instead

```ts
const User = Schema.Struct({ name: Schema.String })
type User = typeof User.Type
```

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

## Where the rule comes from

anti-slop no-object-parameters and no-unsafe-dictionary-type (MIT).
