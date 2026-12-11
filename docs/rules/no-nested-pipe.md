# sth/no-nested-pipe

A `.pipe` is a flat chain of operators; a pipe inside a pipe, or a combinator callback that pipes, flatMaps or spans lines, is written with `Effect.gen` or `Effect.fn`.

## Why

A nested pipe hides the order of steps inside callbacks and parentheses, so a reader has to unwind it inside-out; named `yield*` steps in a generator read top to bottom and name each intermediate value.

## Fix

Rewrite the outer chain as `Effect.gen(function* () { const user = yield* loadUser(id); const plan = yield* planFor(user); return plan })`, keeping `.pipe` only for flat operators such as `.pipe(Effect.retry(policy), Effect.timeout("5 seconds"))`.

## Flagged

```ts
const plan = loadUser(id).pipe(
  Effect.flatMap((user) => planFor(user).pipe(Effect.map(summarize)))
)
```

## Instead

```ts
const fetched = fetchUser(id).pipe(Effect.retry(policy), Effect.timeout('5 seconds'))
```

## More flagged cases

```ts
const nested = pipe(a, (x) => x.pipe(f))
```
```ts
const stepped = load(id).pipe(
  Effect.andThen((row) => {
    const value = decode(row)
    return save(value)
  })
)
```
```ts
const flat = load(id).pipe(Effect.map((row) => Effect.flatMap(row, save)))
```

## More cases that pass

```ts
const names = users.pipe(Effect.map((user) => user.name))
```
```ts
const loaded = load(id).pipe(Effect.flatMap(save))
```
```ts
const chained = load(id).pipe(Effect.retry(policy)).pipe(Effect.orDie)
```
```ts
const tapped = load(id).pipe(Effect.tap(() => Effect.log('loaded')))
```
```ts
const each = Effect.forEach(items, (item) => {
  return save(item)
})
```
```ts
const plain = load(id).pipe(Effect.catch(recover))
```

## Where the rule comes from

Shane via effect.md (Effect.gen/Effect.fn is the default; .pipe only for flat operator chains).
