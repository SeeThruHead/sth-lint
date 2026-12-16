# sth/no-comments

No code comments, except a single upstream issue URL as the first line of a function named for the workaround (tool directives such as oxlint-disable and @ts-expect-error are allowed).

## Why

A comment goes stale while the code moves on, and nothing checks it. Comments are where workarounds, justifications and half-truths pile up, and every later reader (people and coding agents) trusts them; needing one means the code isn't saying what it does. The why of a change belongs in its commit message, where `git blame` on the line finds it.

## Fix

Delete the comment and put what it said into the code: name the constant (`const retryAfterRateLimit = 3`), name a condition as a predicate (`isEligibleForRefund(order)`), turn a commented sequence into named steps in a pipe or `Effect.gen`, make a rule about a value a branded type checked once at the boundary (`Schema.brand("Cents")`), make 'only set when' a tagged union, name a test for the behaviour, and put the reason in the commit message. The only comment allowed is for a bug outside your control: wrap the workaround in a function named for it (`bypassEffect345StreamBug`) whose first line is only the upstream issue URL (`// https://github.com/Effect-TS/effect/issues/345`). The docs page has a before and after for each.

## Flagged

```ts
// retry three times because the API rate-limits
const retries = 3
```

## Instead

```ts
const retryAfterRateLimit = 3
```
```ts
const bypassEffect345StreamBug = (text) => {
  // https://github.com/Effect-TS/effect/issues/345
  return text.pipe(Stream.splitLines)
}
```

## Examples

### Name the constant

```ts
// retry three times because the API rate-limits
const retries = 3
```

Instead:

```ts
const retriesAfterRateLimit = 3
```

### Name the condition

```ts
// refundable if paid within the last 30 days and not shipped
if (order.paidAt > cutoff && order.status !== "shipped") refund(order)
```

Instead:

```ts
const isRefundable = (order: Order) => order.paidAt > refundCutoff && order.status !== "shipped"

if (isRefundable(order)) refund(order)
```

### Name the steps

```ts
const report = (rows: ReadonlyArray<Row>) => {
  // drop test accounts
  const real = rows.filter((row) => !row.email.endsWith("@test.dev"))
  // newest first
  return real.toSorted((a, b) => b.at - a.at)
}
```

Instead:

```ts
const report = (rows: ReadonlyArray<Row>) =>
  pipe(rows, Array.filter(Row.isRealAccount), Array.sort(Row.newestFirst))
```

### Put the rule in a type

```ts
// amount in cents, never negative
const charge = (amount: number) => Payments.charge(amount)
```

Instead:

```ts
const Cents = Schema.Int.pipe(Schema.check(Schema.isGreaterThanOrEqualTo(0)), Schema.brand("Cents"))

const charge = (amount: typeof Cents.Type) => Payments.charge(amount)
```

### Make 'only set when' a tagged union

```ts
type Order = {
  status: "pending" | "shipped"
  // only set when shipped
  trackingId?: string
}
```

Instead:

```ts
const Order = Schema.Union([
  Schema.TaggedStruct("Pending", {}),
  Schema.TaggedStruct("Shipped", { trackingId: TrackingId })
])
```

### A bug outside your control: the one allowed comment

```ts
const lines = body.pipe(
  // splitLines drops a last line with no newline, see Effect issue 345, remove when fixed
  Stream.concat(Stream.succeed("\n")),
  Stream.splitLines
)
```

Instead:

```ts
const bypassEffect345SplitLinesBug = (text: Stream.Stream<string>) => {
  // https://github.com/Effect-TS/effect/issues/345
  return text.pipe(Stream.concat(Stream.succeed("\n")), Stream.splitLines)
}

const lines = body.pipe(bypassEffect345SplitLinesBug)
```


## More flagged cases

```ts
/** The user's id. */
const id = 1
```
```ts
// https://github.com/Effect-TS/effect/issues/345
const lines = text.pipe(Stream.splitLines)
```
```ts
const f = () => {
  // https://example.com/blog/why-we-did-this
  return 1
}
```
```ts
const f = () => {
  // https://github.com/Effect-TS/effect/issues/345 drops the last line
  return 1
}
```
```ts
const f = () => {
  /* https://github.com/Effect-TS/effect/issues/345 */
  return 1
}
```
```ts
const f = () => {
  step()
  // https://github.com/Effect-TS/effect/issues/345
  return 1
}
```
```ts
run(() => {
  // https://github.com/Effect-TS/effect/issues/345
  return 1
})
```
```ts
const f = () => {
  // https://github.com/Effect-TS/effect/issues/345
  // https://github.com/Effect-TS/effect/issues/346
  return 1
}
```
```ts
if (ready) {
  // https://github.com/Effect-TS/effect/issues/345
  go()
}
```
```ts
const fixes = {
  // https://github.com/Effect-TS/effect/issues/345
  lines: 1
}
```

## More cases that pass

```ts
// oxlint-disable-next-line no-console
console.log(1)
```
```ts
// @ts-expect-error the test passes a wrong type on purpose
f(1)
```
```ts
/// <reference types="vite/client" />
const a = 1
```
```ts
function bypassNode5Bug() {
  // https://github.com/nodejs/node/issues/5
  return 1
}
```
```ts
class Reader {
  bypassBug() {
    // https://gitlab.com/group/lib/-/issues/12
    return 1
  }
}
```
```ts
const bypassBun9Bug = () => {
  // https://github.com/oven-sh/bun/pull/9
  return 1
}
```
```ts
const fixes = { bypassBug() {
  // https://bugzilla.mozilla.org/show_bug.cgi?id=77
  return 1
} }
```

## Where the rule comes from

CLAUDE.md, Code: no code comments, the why goes in the commit message. The upstream-link exception is Lauren Tan's (Poteto) rule from Syntax, Dec 2026: a comment is allowed only when it links an issue outside your control.
