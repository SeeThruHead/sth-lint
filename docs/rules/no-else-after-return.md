# sth/no-else-after-return

No `else` after an `if` branch that returns or throws.

## Why

When the `if` branch leaves the function, the `else` only adds a level of nesting and hides that the rest is the main path.

## Fix

Drop the `else` and write its body after the guard: `if (!user) return guest` then the code for a user.

## Flagged

```ts
const greet = (user) => {
  if (!user) {
    return 'hello guest'
  } else {
    return `hello ${user.name}`
  }
}
```

## Instead

```ts
const greet = (user) => {
  if (!user) return 'hello guest'

  return `hello ${user.name}`
}
```

## More flagged cases

```ts
const check = (x) => { if (!x) throw new Error('missing'); else use(x) }
```
```ts
const first = (xs) => { if (xs.length === 0) return undefined; else if (xs.length === 1) return xs[0] }
```

## More cases that pass

```ts
if (ready) start()
else wait()
```
```ts
if (ready) { log(); start() } else { wait() }
```
```ts
if (ready) { log() }
```

## Where the rule comes from

Shane, via chief-of-staff (2026-12-11): guard clauses, no else after return.
