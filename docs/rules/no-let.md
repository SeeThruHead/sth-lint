# sth/no-let

Declare with const; no let or var.

## Why

A variable that can be reassigned holds a different value depending on which line you read it from, so the reader has to replay every assignment to know what it is.

## Fix

Use const and build a new value, `const total = items.reduce((sum, item) => sum + item.price, 0)`; choose between values with a ternary or a small named function.

## Flagged

```ts
let total = 0
items.forEach((item) => { total += item.price })
```

## Instead

```ts
const total = items.reduce((sum, item) => sum + item.price, 0)
```

## More flagged cases

```ts
var count = 1
```
```ts
let [first] = list
```

## Where the rule comes from

CLAUDE.md, Code: no mutation, const only, no reassignment.
