# sth/no-mixed-logical-ternary

No `&&`/`||`/`??` inside a ternary, and no `&&` mixed with `||` or `??` in one expression.

## Why

`a && b ? c : d` and `a || b && c` only read one way if you remember operator precedence, so the reader has to decode the line and a misread changes which branch runs.

## Fix

Name the parts first: `const canEdit = isOwner && isActive` then `canEdit ? edit : view`; or move the decision into a named helper of one-line guard clauses.

## Flagged

```ts
const mode = isOwner && isActive ? 'edit' : 'view'
```

## Instead

```ts
const canEdit = isOwner && isActive
const mode = canEdit ? 'edit' : 'view'
```

## More flagged cases

```ts
const show = admin || owner && active
```
```ts
const label = ready ? name || 'unnamed' : 'loading'
```
```ts
const label = ready ? 'ready' : (name ?? 'unnamed')
```
```ts
const show = (admin || owner) && active
```

## More cases that pass

```ts
const ok = a && b && c
```
```ts
const name = user?.name ?? fallback
```
```ts
const size = big ? 10 : 1
```

## Where the rule comes from

CLAUDE.md, Code: a line should not need decoding.
