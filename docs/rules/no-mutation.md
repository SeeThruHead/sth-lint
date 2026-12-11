# sth/no-mutation

No in-place changes: no mutating array methods, property assignment, ++/--, delete or Object.assign onto an existing object.

## Why

Changing a value in place also changes it for every other piece of code holding the same reference, callers and earlier states included, so the bug shows up far from the line that caused it.

## Fix

Build a new value: `[...items, item]`, `items.toSorted(compare)`, `{ ...user, name }`, `count + 1`, or a destructure that leaves the key out.

## Flagged

```ts
items.push(item)
items.sort(compare)
```

## Instead

```ts
const next = [...items, item]
const sorted = items.toSorted(compare)
```

## More flagged cases

```ts
const zeros = Array.from({ length: 3 }).fill(0)
```
```ts
slots.fill(0)
```
```ts
make().reverse()
```
```ts
items['push'](item)
```
```ts
user.name = 'Ada'
```
```ts
count++
```
```ts
delete record.key
```
```ts
Object.assign(target, patch)
```

## More cases that pass

```ts
const merged = Object.assign({}, defaults, overrides)
```
```ts
const set = HashSet.add(set0, 1)
```
```ts
await page.getByRole('textbox').fill('hello')
```
```ts
const negated = !ready
```
```ts
const flipped = Chunk.reverse(chunk)
```
```ts
total = 1
```
```ts
const next = list.concat(item)
```
```ts
const last = items[key]
```

## Where the rule comes from

CLAUDE.md, Code: no mutation, never mutate a function's arguments or anything it read.
