# sth/no-nested-if

No if inside another if in the same function (else-if chains are no-else-if-chain's job).

## Why

Each level of nesting multiplies the paths a reader has to hold in mind, and the condition that guards a line ends up far above it.

## Fix

Return early with one-line guard clauses, `if (!user) return`, or move the inner decision into a named helper.

## Flagged

```ts
if (user) {
  if (user.active) greet(user)
}
```

## Instead

```ts
function f(user) {
  if (!user) return
  if (!user.active) return
  greet(user)
}
```

## More cases that pass

```ts
if (a) one()
else if (b) two()
else three()
```
```ts
if (a) { const g = () => { if (b) return 1; return 2 } }
```

## Where the rule comes from

CLAUDE.md, Code: no nested ifs.
