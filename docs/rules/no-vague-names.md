# sth/no-vague-names

No names that say a value's role instead of what it means (`data`, `result`, `local`, `here`, `common`).

## Why

`result` and `data` tell the reader nothing they didn't know from the line itself, so every use has to be traced back to where it was made to learn what it holds.

## Fix

Name what the value means in the domain: `infraOwnedByThisWorktree` instead of `local`, `unpaidInvoices` instead of `result`.

## Flagged

```ts
const result = invoices.filter(isUnpaid)
```

## Instead

```ts
const unpaidInvoices = invoices.filter(isUnpaid)
```

## Options

- `names`: The names to flag, replacing the default list.

## More flagged cases

```ts
const save = (data) => store(data)
```
```ts
function local(here = 1) { return here }
```
```ts
// options: {"names":["stuff"]}
const stuff = 1
```

## More cases that pass

```ts
const { data } = response
```
```ts
function load(invoiceId) { return invoiceId }
```
```ts
// options: {"names":["stuff"]}
const result = run()
```

## Where the rule comes from

CLAUDE.md, Code: names say what a value means in the domain.
