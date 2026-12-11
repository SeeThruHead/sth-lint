# sth/config-decoded-once

No `Schema.decode*Sync` inside `Layer.sync`.

## Why

A layer is built once and a failed build is cached, so a decode that throws inside Layer.sync turns one bad env value into the same defect on every request until restart.

## Fix

Decode config once at the composition root (or read it with `Config`) and provide the value, `Layer.succeed(AppConfig, config)`.

## Flagged

```ts
const AppConfigLive = Layer.sync(AppConfig, () => Schema.decodeUnknownSync(Env)(process.env))
```

## Instead

```ts
const AppConfigLive = Layer.succeed(AppConfig, config)
```

## More cases that pass

```ts
const layer = Layer.sync(Clock, () => makeClock())
```

## Where the rule comes from

effect.md, Lessons from reviews: config is decoded once at the composition root.
