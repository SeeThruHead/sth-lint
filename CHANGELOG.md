# Changelog

## 0.9.0

- `no-comments` allows one kind of comment: a line that is only an upstream issue URL (`/issues/N`, `/pull/N`, `/-/issues/N`, `show_bug.cgi?id=N`), as the first thing in the body of a named function, the function being named for the workaround (`bypassEffect345StreamBug`). An issue URL anywhere else is reported with its own message.
- `no-comments` names every alternative in its message (named constant, named predicate, named steps, branded type, tagged union, a test, the commit message), and its docs page has a before and after for each.
- Kit: a rule's `docs` take optional `examples` (`{ title, flagged, instead }`), rendered as an Examples section on its docs page.

## 0.8.2

- `no-comments` explains more in its message: a comment goes stale, needing one means the code isn't self-documenting, and the fix is a better constant name, a named function for hard logic, or named operations in place of intermediate variables.

## 0.8.1

- `no-object-type` no longer reports `{}` as a fieldless variant in an object type passed as a type argument (`Data.TaggedEnum<{ Pending: {}; Succeeded: { value: number } }>`). `Record<string, {}>` and `{}` fields elsewhere are still reported.
- `no-object-type` takes an `edges` option: globs of files that read untyped data (AST walkers, decoders), where `object` is allowed.

## 0.8.0

Five new rules in the preset, written natively from dmmulroy/anti-slop's rules (MIT). Expect findings on upgrade, many of them from `no-runtime-typeof` and `no-array-filter-map`.

- `no-array-filter-map`: no `.filter(...).map(...)` or `.map(...).filter(...)` on an array; use `Array.filterMap` or `flatMap`. Lazy iterator chains (`.values()`, `Iterator.from`) are skipped.
- `no-reflect`: no `Reflect.*` calls.
- `no-runtime-typeof`: no `typeof` checks outside a type guard or a Schema/Predicate call; `typeof x === "undefined"` probes are allowed.
- `no-object-type`: no `object` or `{}` type, including as a `Record` or index-signature value; generic constraints and `string & {}` are allowed.
- `no-module-mocking`: no `vi.mock`, `vi.doMock`, `jest.mock`, `mock.module` and the like.

Changed: `no-accumulator-spread` also catches a reduce that copies its accumulator with `Object.assign`, `concat`, `slice`, `toSorted`, `toReversed`, `toSpliced` or `with` (anti-slop's no-reduce-accumulator-copy).

Kit: `isTypeGuard` and `insideDefinition` (inside a type guard or a `Schema`/`Predicate` call) in `Ast`.

Covered already, so not added: anti-slop's no-chained-type-assertions and no-widen-then-assert (`no-casts`), no-unknown-parameters, no-unknown-returns and no-unknown-type-aliases (`unknown-at-edge`).

## 0.7.0

Six new rules in the preset, from Shane's CLAUDE.md rules. Expect findings on upgrade.

- `no-non-null-assertion`: no `x!`. Replaces oxlint's `typescript/no-non-null-assertion` in the preset, now with a found/why/fix message.
- `no-else-after-return`: no `else` after an `if` branch that returns, throws, breaks or continues.
- `no-else-if-chain`: no `else if`; match exhaustively or write guard clauses that return.
- `no-mixed-logical-ternary`: no `&&`/`||`/`??` inside a ternary, and no `&&` mixed with `||` or `??`.
- `max-positional-params`: at most `max` (default 2) positional parameters, and never two of the same type; covers functions, `Effect.fn` bodies and function-typed members of object types. Callbacks passed inline are skipped, since the caller sets their shape.
- `no-vague-names`: no bindings named `data`, `result`, `local`, `here`, `common`, `everything` and similar; `names` replaces the list.

Kit, breaking: `isCallOf(node, { object, properties })` and `isMember(node, { object, properties })` take one named object; a report at a span is `reportAt({ node, found, loc })` (the third argument to `report` is gone); `explain(rule, found)` and `docsPath(rule)` take the rule. New: `Strings(defaults)` in `Options`.

## 0.6.1

- `no-tag-compare` also catches optional-chain reads (`x?._tag === "Y"`, `switch (x?._tag)`). Expect new findings.
- `no-tag-literal` no longer reports a `_tag` field in a generic constraint (`<T extends { readonly _tag: string }>`), which describes any tagged value rather than building one.

## 0.6.0

Two new rules in the preset:

- `no-wrapper-lambda`: a lambda passed as an argument that only forwards its parameters to a named function (`(user) => toView(user)`) is written as the function (`toView`).
- `no-loose-helpers`: a file that defines a `Context.Service` class has no non-exported top-level functions; any other file has at most `maxLoose` (default 4).

Kit: `isModuleName`, `isArgument`, `returnedExpression`, `identifierNames`, `forwardsParams` in `Ast`, and `Count` in `Options`; rule options may be numbers.

## 0.5.0

New rule in the preset: `no-nested-pipe`. A pipe inside another pipe's arguments, or a `flatMap`/`andThen`/`map`/`forEach`/`tap` callback inside a pipe that pipes, flatMaps or spans lines, is reported; write it with `Effect.gen` or `Effect.fn` and named `yield*` steps.

## 0.4.0

New rule in the preset: `require-readable-spacing`, with autofix. It adds blank lines between top-level declarations, around multiline bindings, before control flow and returns, and after blocks. Expect many findings on first upgrade; run `oxlint --fix`, then your formatter.

Kit: `adoptRule` wraps an existing oxlint rule so its reports carry the found/why/fix message. The kit's `Context`, `Visitor` and `Rule.oxlint` are now oxlint's own types from `@oxlint/plugins` (a new dependency).

## 0.3.0

New rule in the preset: `no-in-guard` (no `"field" in value` to narrow a value, outside a type guard or a Schema/Predicate call). Expect findings where code narrows unions with `in`.

## 0.2.0

Kit: a rule's `report` takes an optional location (`report(node, found, { start, end })`) for findings that span lines rather than one node, such as a repeated block of code. No rule changes.

## 0.1.0

First release. General rules: no-loops, no-let, no-mutation, no-comments, no-nested-if, no-multiline-logical, no-casts, no-accumulator-spread. Effect rules: deterministic, run-at-entry-only, no-gen-wrapper, no-tag-compare, no-tag-literal, unknown-at-edge, try-promise, config-decoded-once, no-fail-new, no-get-or-throw, no-cached-failure, no-unstable-import, transports-from-contract. The kit (`@sth/lint/kit`) for writing a repo's own rules with the same message shape.
