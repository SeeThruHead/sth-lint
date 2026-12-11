# sth-lint

`@sth/lint`: shared oxlint rules for the house style (functional TypeScript on Effect v4) and a kit for writing a repo's own rules. The README says what it does for users; this file explains the code.

## Commands

All through package.json scripts: `bun run check` runs format check, lint, typecheck and tests. `bun run docs` regenerates `docs/`. `bun run build` bundles `dist/` (lint runs it first, because this repo lints itself with its own built plugin).

Tests run under Node (`vitest run`), because oxlint's `RuleTester` does not run on Bun. Only the attribution test (`test/*.bun.test.ts`) runs under Bun.

## Layout

- `src/kit/`: what every rule is built from. `Ast.ts` reads ESTree nodes without casts, `Paths.ts` matches path globs, `Options.ts` holds option schemas, `Rule.ts` defines a rule and composes its message (`Found ... Why: ... Fix: ... Docs: ...`).
- `src/rules/<name>.ts`: one rule per file. Its `docs` field (summary, why, fix, origin, options) is the single source for the message and the docs page.
- `src/rules.ts`: the rule list, split into general and Effect. `src/plugin.ts`: the oxlint plugin (`sth`).
- `src/cases.ts`: passing and failing cases for every rule. `test/rules.test.ts` runs them through oxlint's `RuleTester` and checks every message has all three parts. Cases marked `example` become the docs page's examples.
- `tools/render-docs.ts`: renders `docs/` from rules and cases; `test/docs.test.ts` fails when `docs/` is stale.
- `src/vendor/`: third-party rule engines kept as close to upstream as possible, each with its LICENSE and an `UPSTREAM.md` saying where it came from and what changed. Excluded from this repo's lint, format and coverage; a rule built on one wraps it with `adoptRule` from `src/kit/Rule.ts`, which maps the upstream message ids to "found" text.
- `oxlintrc.preset.json`: the preset consumers extend. `oxlintrc.json`: this repo's own config.

## Adding a rule

1. Write `src/rules/<name>.ts` with `defineRule` (or `defineRuleWithOptions`). `why` is the bug the rule prevents in one or two plain sentences; `fix` is what to write instead with a tiny example.
2. Add it to `src/rules.ts`, its cases (at least one passing and one failing marked `example`) to `src/cases.ts`, and a line to `oxlintrc.preset.json`.
3. `bun run docs`, `bun run check`. Coverage stays at 100%.

## What the linter enforces

This repo's own rules, via `oxlintrc.json`. `src/kit/Ast.ts` and `src/kit/Rule.ts` are the edge where untyped ESTree enters, so `unknown-at-edge` is off there.

## Releasing

Bump `version` in package.json, add a CHANGELOG entry, commit, tag `vX.Y.Z` and push the tag. The `publish` workflow checks, verifies the tag matches package.json and publishes to the Gitea npm registry with the `NPM_TOKEN` secret.

## Public

Everything here is public-safe: no secrets, hostnames other than the public Gitea registry, or employer details.
