# Changelog

## 0.3.0

New rule in the preset: `no-in-guard` (no `"field" in value` to narrow a value, outside a type guard or a Schema/Predicate call). Expect findings where code narrows unions with `in`.

## 0.2.0

Kit: a rule's `report` takes an optional location (`report(node, found, { start, end })`) for findings that span lines rather than one node, such as a repeated block of code. No rule changes.

## 0.1.0

First release. General rules: no-loops, no-let, no-mutation, no-comments, no-nested-if, no-multiline-logical, no-casts, no-accumulator-spread. Effect rules: deterministic, run-at-entry-only, no-gen-wrapper, no-tag-compare, no-tag-literal, unknown-at-edge, try-promise, config-decoded-once, no-fail-new, no-get-or-throw, no-cached-failure, no-unstable-import, transports-from-contract. The kit (`@sth/lint/kit`) for writing a repo's own rules with the same message shape.
