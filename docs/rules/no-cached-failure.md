# sth/no-cached-failure

No `Effect.cached`; cache with a time to live.

## Why

Effect.cached keeps the first result forever, failures included, so one transient error is replayed on every later call.

## Fix

Use `Effect.cachedWithTTL(load, ttl)`, whose time to live can be computed from the Exit so a failure expires at once, or `Effect.cachedInvalidateWithTTL` when you also need to reset it.

## Flagged

```ts
const keys = Effect.cached(loadKeys)
```

## Instead

```ts
const keys = Effect.cachedWithTTL(loadKeys, '10 minutes')
```

## Where the rule comes from

sth-retro house rule no-cached-in-apps.
