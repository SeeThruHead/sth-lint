# sth/no-module-mocking

No module mocking in tests (`vi.mock`, `jest.mock`, `mock.module`).

## Why

A module mock swaps an import behind the code's back, so the test passes against a fake the types never checked and keeps passing when the real module changes.

## Fix

Give the dependency an interface and pass a test version: a service with a test `Layer` (`Users.layerTest`), or a function parameter the test fills in.

## Flagged

```ts
// file: /repo/src/users.test.ts
vi.mock('./users')
```

## Instead

```ts
// file: /repo/src/users.test.ts
it.effect('saves', () => save(user).pipe(Effect.provide(Users.layerTest)))
```

## More flagged cases

```ts
// file: /repo/src/users.test.ts
jest.mock('./users')
```
```ts
// file: /repo/src/users.test.ts
mock.module('./users', () => ({ load }))
```
```ts
// file: /repo/src/users.test.ts
vi.doMock('./users')
```

## More cases that pass

```ts
// file: /repo/src/users.test.ts
const fn = vi.fn()
```
```ts
// file: /repo/src/users.test.ts
const spy = mock(() => 1)
```

## Where the rule comes from

anti-slop no-module-mocking (MIT).
