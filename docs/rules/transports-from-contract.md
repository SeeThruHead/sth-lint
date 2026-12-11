# sth/transports-from-contract

Only the contract module builds RPC procedures, MCP tools and HTTP APIs.

## Why

When a feature builds its own RPC procedure or MCP tool, the transports drift apart and one gets a field or an error the other does not.

## Fix

Declare the action through the module that turns contracts into transports (such as `Action.command(...)` from `framework/Action.ts`); list that module in the `owners` option.

## Flagged

```ts
// file: /repo/src/features/rename.ts
const Rename = Rpc.make('Rename', { payload: RenameInput })
```

## Instead

```ts
export const Rename = Action.command('Rename', { payload: RenameInput })
```

## Options

- `owners`: Globs of the modules allowed to call `Rpc.make`, `RpcGroup.make`, `Tool.make`, `Toolkit.make` and `HttpApi*`. Default: `Action.ts`.

## More flagged cases

```ts
// file: /repo/src/features/tools.ts
const tool = Tool.make('rename')
```
```ts
// file: /repo/src/users.ts
const api = HttpApiGroup.make('users')
```

## More cases that pass

```ts
// file: /repo/src/framework/Action.ts
const group = RpcGroup.make(...procedures)
```
```ts
// file: /repo/src/contract/Contract.ts
// options: {"owners":["src/contract/Contract.ts"]}
const api = HttpApi.make('api')
```
```ts
// file: /repo/src/features/tools.ts
const tool = factory().make('x')
```
```ts
// file: /repo/src/features/tools.ts
const handler = Rpc.handler
```

## Where the rule comes from

greenfield-personal.md: define a contract once and derive every transport from it, enforced with a lint rule.
