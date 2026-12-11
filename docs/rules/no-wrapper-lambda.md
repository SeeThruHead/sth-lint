# sth/no-wrapper-lambda

A lambda that only forwards its parameters to a named function, passed as an argument (`(user) => toView(user)`), is written as the function itself (`toView`).

## Why

The wrapper adds a name and a pair of parentheses that say nothing, so the reader has to check that it really only forwards; passing the function point-free says the step is exactly that function and keeps a pipe flat.

## Fix

Pass the function: `Array.map(users, toView)` instead of `Array.map(users, (user) => toView(user))`; for a step that needs arguments, write the helper curried (`withTax(rate)`) so it slots in directly. Keep the lambda only when the callee would receive extra arguments it must not see (an index, for `parseInt`).

## Flagged

```ts
const views = Array.map(users, (user) => toView(user))
```

## Instead

```ts
const views = Array.map(users, toView)
```

## More flagged cases

```ts
const names = users.pipe(Effect.map((user) => Option.some(user)))
```
```ts
const sums = pairs.map((a, b) => add(a, b))
```

## More cases that pass

```ts
const views = users.map((user) => user.view)
```
```ts
const named = users.map((user) => format(user, 'long'))
```
```ts
const swapped = pairs.map((a, b) => pair(b, a))
```
```ts
const own = users.map((user) => user.toView())
```
```ts
const method = users.map((user) => this.render(user))
```
```ts
const typed = users.map((user: User) => toView(user))
```
```ts
const loaded = users.map(async (user) => load(user))
```
```ts
const optional = users.map((user) => maybe?.(user))
```
```ts
const self = fns.map((f) => f(f))
```
```ts
const nothing = later(() => run())
```
```ts
const shaped = users.map(({ id }) => load(id))
```
```ts
const computed = users.map((user) => Views[kind](user))
```
```ts
const lower = users.map((user) => views.render(user))
```
```ts
const kept = (user) => toView(user)
```
```ts
const curried = users.map((user) => make()(user))
```

## Where the rule comes from

Shane via effect.md (point-free and curried style for simple functions).
