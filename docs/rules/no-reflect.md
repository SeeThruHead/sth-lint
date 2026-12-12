# sth/no-reflect

No `Reflect.get`, `Reflect.apply` or any other `Reflect` call.

## Why

`Reflect` reads, writes and calls by a name or function picked at run time, so the compiler can't check the property exists, the arguments fit or what comes back.

## Fix

Use typed access and calls: `user.name`, `save(user)`; for a key chosen at run time, decode it into a union first and look it up in a `Record` of that union.

## Flagged

```ts
const name = Reflect.get(user, key)
```

## Instead

```ts
const name = user.name
const saved = save(user)
```

## More flagged cases

```ts
const saved = Reflect.apply(save, undefined, [user])
```
```ts
Reflect.set(user, 'name', 'Ada')
```

## More cases that pass

```ts
const keys = Object.keys(user)
```

## Where the rule comes from

anti-slop no-reflect-apply and no-reflect-get (MIT).
