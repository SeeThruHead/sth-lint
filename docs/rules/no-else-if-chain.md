# sth/no-else-if-chain

No `else if` chains.

## Why

Each `else if` only runs when every condition above it was false, so a reader has to carry all of them to know when a branch runs, and a missed case falls through silently.

## Fix

Match the value exhaustively (`Match.value(x).pipe(Match.when(...), Match.exhaustive)`, `Match.tagsExhaustive`), or write one-line guard clauses that return: `if (late) return "late"` then `if (early) return "early"`.

## Flagged

```ts
if (minutes > 0) {
  show('late')
} else if (minutes < 0) {
  show('early')
} else {
  show('on time')
}
```

## Instead

```ts
const label = (minutes) => {
  if (minutes > 0) return 'late'

  if (minutes < 0) return 'early'

  return 'on time'
}
```

## More flagged cases

```ts
if (a) one()
else if (b) two()
else if (c) three()
```

## More cases that pass

```ts
if (ready) start()
else wait()
```

## Where the rule comes from

Shane, via chief-of-staff (2026-12-11): no else-if chains.
