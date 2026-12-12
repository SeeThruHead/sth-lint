# sth/no-comments

No code comments (tool directives such as oxlint-disable and @ts-expect-error are allowed).

## Why

A comment goes stale while the code moves on, and nothing checks it; needing one is a smell that the code isn't saying what it does. The why of a change belongs in its commit message, where `git blame` on the line finds it.

## Fix

Delete the comment and make the code say it: rename a constant that needs explaining (`const retryAfterRateLimit = 3`), pull hard logic into a named function (`isEligibleForRefund(order)`), and name operations rather than intermediate variables, point-free where it reads well (`Array.filter(orders, isOverdue)`); put the reason in the commit message.

## Flagged

```ts
// retry three times because the API rate-limits
const retries = 3
```

## Instead

```ts
const retryAfterRateLimit = 3
```

## More flagged cases

```ts
/** The user's id. */
const id = 1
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

## Where the rule comes from

CLAUDE.md, Code: no code comments, the why goes in the commit message.
