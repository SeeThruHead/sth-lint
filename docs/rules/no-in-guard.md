# sth/no-in-guard

No `in` operator as a type guard (`"port" in address`), outside a Schema or Predicate definition.

## Why

An `in` check narrows by poking for a field, ignores the union's tag and lets the author skip deciding the other cases, so `"port" in server.address ? server.address.port : 0` quietly answers 0 for a Unix socket.

## Fix

Match the tagged union exhaustively (`Match.tagsExhaustive`, the union's `$match`), or decode with Schema where the data enters; a real field test belongs inside a type guard (`(u: unknown): u is X`) or a `Schema`/`Predicate` call.

## Flagged

```ts
const port = 'port' in server.address ? server.address.port : 0
```

## Instead

```ts
const port = Match.tagsExhaustive({ Tcp: (address) => address.port, Unix: () => Option.none() })(address)
```

## More flagged cases

```ts
if ('error' in result) fail(result.error)
```
```ts
const check = (u: unknown) => 'id' in u
```

## More cases that pass

```ts
const isServer = (u: unknown): u is Server => Predicate.isObject(u) && 'port' in u
```
```ts
const Port = Schema.declare((u) => typeof u === 'object' && u !== null && 'port' in u)
```
```ts
const has = Predicate.hasProperty(u, 'port')
```
```ts
for (const key in record) use(key)
```

## Where the rule comes from

Shane, via chief-of-staff (2026-12-11), from a forkyard Waker bug.
