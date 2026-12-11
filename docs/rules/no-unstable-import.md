# sth/no-unstable-import

No imports from `effect/unstable/*`.

## Why

Effect 4.0 moved every effect/unstable module to a stable effect/* path, so an unstable import is a leftover from a beta and breaks on upgrade.

## Fix

Import the stable path: `effect/unstable/http` becomes `effect/http`, `effect/unstable/httpapi` becomes `effect/http-api`, `effect/unstable/cli` becomes `effect/cli`.

## Flagged

```ts
import { HttpRouter } from 'effect/unstable/http'
```

## Instead

```ts
import { HttpRouter } from 'effect/http'
```

## More flagged cases

```ts
export * from '@effect/platform/unstable'
```
```ts
const m = await import('effect/unstable/cli')
```

## Where the rule comes from

effect.md: never write an effect/unstable/... import.
