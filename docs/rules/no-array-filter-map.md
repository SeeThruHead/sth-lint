# sth/no-array-filter-map

No `.filter(...).map(...)` or `.map(...).filter(...)` chain on an array.

## Why

Two passes build a throwaway array between them, and the filter's narrowing is lost, so the `map` callback has to re-check or cast what the `filter` already proved.

## Fix

One pass that keeps and transforms together: `Array.filterMap(users, (user) => user.active ? Option.some(user.name) : Option.none())`, or `flatMap((user) => user.active ? [user.name] : [])`; a lazy iterator chain (`users.values().filter(...).map(...)`) is fine.

## Flagged

```ts
const names = users.filter((user) => user.active).map((user) => user.name)
```

## Instead

```ts
const names = Array.filterMap(users, (user) => (user.active ? Option.some(user.name) : Option.none()))
```

## More flagged cases

```ts
const names = users.map(toName).filter(Boolean)
```
```ts
const names = load().filter(isActive).map(toName)
```

## More cases that pass

```ts
const names = users.flatMap((user) => (user.active ? [user.name] : []))
```
```ts
const names = users.values().filter(isActive).map(toName).toArray()
```
```ts
const names = Iterator.from(users).map(toName).filter(Boolean).toArray()
```
```ts
const names = users.filter(isActive).filter(isAdult)
```
```ts
const names = users.map(toName)
```

## Where the rule comes from

anti-slop no-array-filter-map (MIT), forkyard house rules.
