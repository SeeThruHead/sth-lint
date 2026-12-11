# sth/no-comments

No code comments (tool directives such as oxlint-disable and @ts-expect-error are allowed).

## Why

Comments drift from the code and nothing checks them; the why of a change belongs in its commit message, where `git blame` on the line finds it, and the what belongs in names and types.

## Fix

Delete the comment, carry the meaning in a name or a type (`const retryAfterRateLimit = ...`, a branded `UserId`), and put the reason in the commit message.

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
