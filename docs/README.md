# @sth/lint rules

Every message reads `Found ... Why: ... Fix: ... Docs: ...`. This folder is generated from the rules and their test cases by `bun run docs`; edit the rule, not the page.

## General

| Rule | What it stops |
| --- | --- |
| [sth/no-loops](rules/no-loops.md) | No for, for...in, for...of, while or do...while loops. |
| [sth/no-let](rules/no-let.md) | Declare with const; no let or var. |
| [sth/no-mutation](rules/no-mutation.md) | No in-place changes: no mutating array methods, property assignment, ++/--, delete or Object.assign onto an existing object. |
| [sth/no-comments](rules/no-comments.md) | No code comments, except a single upstream issue URL as the first line of a function named for the workaround (tool directives such as oxlint-disable and @ts-expect-error are allowed). |
| [sth/no-nested-if](rules/no-nested-if.md) | No if inside another if in the same function (else-if chains are no-else-if-chain's job). |
| [sth/no-multiline-logical](rules/no-multiline-logical.md) | No && or || chain that spans several lines (?? is fine). |
| [sth/no-casts](rules/no-casts.md) | No `as` casts or `<T>` assertions (`as const` is fine). |
| [sth/no-accumulator-spread](rules/no-accumulator-spread.md) | No `reduce` whose callback copies its accumulator into a new object or array (spread, `Object.assign`, `concat` and the like). |
| [sth/no-in-guard](rules/no-in-guard.md) | No `in` operator as a type guard (`"port" in address`), outside a Schema or Predicate definition. |
| [sth/no-wrapper-lambda](rules/no-wrapper-lambda.md) | A lambda that only forwards its parameters to a named function, passed as an argument (`(user) => toView(user)`), is written as the function itself (`toView`). |
| [sth/no-loose-helpers](rules/no-loose-helpers.md) | A file that defines a `Context.Service` holds just the service: no non-exported top-level functions. Any other file keeps at most a few. |
| [sth/require-readable-spacing](rules/require-readable-spacing.md) | A blank line separates top-level declarations, multiline bindings, control flow, returns and the statement after a block; short single-line bindings, imports and overloads stay grouped. |
| [sth/no-non-null-assertion](rules/no-non-null-assertion.md) | No non-null assertions (`x!`, `specs[name]!`). |
| [sth/no-else-after-return](rules/no-else-after-return.md) | No `else` after an `if` branch that returns or throws. |
| [sth/no-else-if-chain](rules/no-else-if-chain.md) | No `else if` chains. |
| [sth/no-mixed-logical-ternary](rules/no-mixed-logical-ternary.md) | No `&&`/`||`/`??` inside a ternary, and no `&&` mixed with `||` or `??` in one expression. |
| [sth/max-positional-params](rules/max-positional-params.md) | At most two positional parameters, and never two of the same type; past that a function takes one named object. |
| [sth/no-vague-names](rules/no-vague-names.md) | No names that say a value's role instead of what it means (`data`, `result`, `local`, `here`, `common`). |
| [sth/no-array-filter-map](rules/no-array-filter-map.md) | No `.filter(...).map(...)` or `.map(...).filter(...)` chain on an array. |
| [sth/no-reflect](rules/no-reflect.md) | No `Reflect.get`, `Reflect.apply` or any other `Reflect` call. |
| [sth/no-runtime-typeof](rules/no-runtime-typeof.md) | No `typeof value === ...` checks, outside a type guard or a Schema/Predicate definition. |
| [sth/no-object-type](rules/no-object-type.md) | No `object` or `{}` as a type, including as a `Record` value (`Record<string, object>`). |
| [sth/no-module-mocking](rules/no-module-mocking.md) | No module mocking in tests (`vi.mock`, `jest.mock`, `mock.module`). |

## Effect

| Rule | What it stops |
| --- | --- |
| [sth/deterministic](rules/deterministic.md) | No `new Date`, `Date.now`, `Math.random`, `crypto.randomUUID` or `performance.now`. |
| [sth/run-at-entry-only](rules/run-at-entry-only.md) | `Effect.run*` and `runMain` only in entry files. |
| [sth/no-gen-wrapper](rules/no-gen-wrapper.md) | No named function whose whole body returns `Effect.gen(...)`. |
| [sth/no-tag-compare](rules/no-tag-compare.md) | No hand-written `_tag` comparison (`x._tag === "A"`, `switch (x._tag)`). |
| [sth/no-tag-literal](rules/no-tag-literal.md) | No `_tag` written by hand in an object literal or a type. |
| [sth/unknown-at-edge](rules/unknown-at-edge.md) | `unknown` only where untyped data enters; nothing past the edge takes, returns or stores it. |
| [sth/try-promise](rules/try-promise.md) | Use `Effect.tryPromise` with a typed error, never `Effect.promise`. |
| [sth/config-decoded-once](rules/config-decoded-once.md) | No `Schema.decode*Sync` inside `Layer.sync`. |
| [sth/no-fail-new](rules/no-fail-new.md) | Inside a generator, yield an error instead of `Effect.fail(new X(...))`. |
| [sth/no-get-or-throw](rules/no-get-or-throw.md) | No `getOrThrow` or `getOrThrowWith`. |
| [sth/no-nested-pipe](rules/no-nested-pipe.md) | A `.pipe` is a flat chain of operators; a pipe inside a pipe, or a combinator callback that pipes, flatMaps or spans lines, is written with `Effect.gen` or `Effect.fn`. |
| [sth/no-cached-failure](rules/no-cached-failure.md) | No `Effect.cached`; cache with a time to live. |
| [sth/no-unstable-import](rules/no-unstable-import.md) | No imports from `effect/unstable/*`. |
| [sth/transports-from-contract](rules/transports-from-contract.md) | Only the contract module builds RPC procedures, MCP tools and HTTP APIs. |
