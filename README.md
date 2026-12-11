# @sth/lint

Shared [oxlint](https://oxc.rs) rules for functional TypeScript on Effect v4. Each rule says what it found, why the rule exists and how to fix the code, so whoever reads the lint output (a person or a coding agent) learns the rule at the moment they break it:

```
src/users/Users.ts:12:16: error sth(run-at-entry-only): Found `Effect.runPromise` outside an entry file.
Why: running an effect in the middle of the program escapes its scope, error channel and interruption, so failures
turn into thrown exceptions or unhandled rejections and resources outlive their owner. Fix: return the effect and
compose it (`yield*`, `Effect.flatMap`), and run the whole program once at the entry point,
`BunRuntime.runMain(main)`; list real entry files in the `entries` option. Docs: @sth/lint/docs/rules/run-at-entry-only.md
```

The `Docs:` path is inside the installed package (`node_modules/@sth/lint/docs/rules/...`), so it can be read offline. [docs/README.md](docs/README.md) lists every rule.

## Install

The package is published to the Gitea npm registry. Point the `@sth` scope at it once per repo.

Bun (`bunfig.toml`):

```toml
[install.scopes]
"@sth" = "https://gitea.sthloc.vip/api/packages/sth/npm/"
```

pnpm or npm (`.npmrc`):

```
@sth:registry=https://gitea.sthloc.vip/api/packages/sth/npm/
```

Then `bun add -d --exact @sth/lint` (or `pnpm add -D --save-exact @sth/lint`). It needs `oxlint` 1.88 or later and `effect` 4.1 or later in the repo.

## Use

Extend the preset. It turns on every rule as an error, plus the built-in rules that go with them (`no-explicit-any`, `consistent-type-definitions: type`, `no-non-null-assertion`, `no-nested-ternary`, `no-param-reassign`), and relaxes `unknown-at-edge`, `no-get-or-throw` and `no-tag-literal` in tests.

```json
{
  "extends": ["./node_modules/@sth/lint/oxlintrc.preset.json"],
  "rules": {
    "sth/run-at-entry-only": ["error", { "entries": ["src/main.ts", "tools/**"] }],
    "sth/transports-from-contract": ["error", { "owners": ["src/framework/Action.ts"] }],
    "sth/unknown-at-edge": ["error", { "edges": ["src/http/**"] }]
  }
}
```

Or load the plugin and pick rules yourself: `"jsPlugins": ["@sth/lint"]`, then `"sth/no-loops": "error"` and so on.

Path options are globs. A glob without a leading `/` or `**/` matches the end of the file's path, so `src/main.ts` matches `/any/repo/src/main.ts`.

## Rules

General: `no-loops`, `no-let`, `no-mutation`, `no-comments`, `no-nested-if`, `no-multiline-logical`, `no-casts`, `no-accumulator-spread`.

Effect: `deterministic`, `run-at-entry-only`, `no-gen-wrapper`, `no-tag-compare`, `no-tag-literal`, `unknown-at-edge`, `try-promise`, `config-decoded-once`, `no-fail-new`, `no-get-or-throw`, `no-cached-failure`, `no-unstable-import`, `transports-from-contract`.

## Domain rules in your own repo

Rules that only make sense in one codebase (which module may spawn processes, which folders may import each other) stay in that repo's plugin, written with the same kit so their messages read the same way:

```ts
import { defineRule, definePlugin, field, matchesAny, stringAt } from "@sth/lint/kit"

const onlyProcSpawns = defineRule({
  docsRoot: "lint/docs",
  name: "only-proc-spawns",
  docs: {
    summary: "Only src/Proc.ts imports node:child_process.",
    why: "a process started anywhere else has no scope, so it outlives the run that started it.",
    fix: "start processes through `Proc.spawn`, which ties them to the caller's scope.",
    origin: "This repo's architecture."
  },
  create: ({ report, filename }) => ({
    ImportDeclaration: (node) => {
      if (matchesAny(filename, ["src/Proc.ts"])) return
      if (stringAt(field(node, "source"), "value") !== "node:child_process") return

      report(node, "Found an import of `node:child_process`.")
    }
  })
})

export default definePlugin("house", [onlyProcSpawns])
```

`report(node, found)` reports at a node; `reportAt({ node, found, loc })` reports a span of lines instead. `docsRoot` is where the rule's page lives (the `Docs:` part of the message); leave it out only for rules in this package. `defineRuleWithOptions` takes an `options` Schema for rules with settings (the kit's `Globs(defaults)`, `Strings(defaults)` and `Count(fallback)`). `isCallOf(node, { object: "Effect", properties: ["fail"] })` and `isMember` match a call or member by module and name.

## Updating

Repos pin an exact version. To take a new one, run `bun add -d --exact @sth/lint@latest` (or `pnpm add -D --save-exact @sth/lint@latest`) and `bun run check`. A minor version can add a rule to the preset, so expect new findings; [CHANGELOG.md](CHANGELOG.md) says which.

## Develop

`bun install`, then `bun run check` (format, lint with this package's own rules, typecheck, tests). Rule docs are generated from each rule's metadata and test cases with `bun run docs`; a test fails if they are stale.

## License

MIT.

## Credits

Several rules come from [dmmulroy/anti-slop](https://github.com/dmmulroy/anti-slop) by Dillon Mulroy (MIT, copyright 2026 Dillon Mulroy; license kept at `src/vendor/ANTI-SLOP-LICENSE`), rewritten or wrapped to give this package's found/why/fix messages. `require-readable-spacing` runs on the `padding-line-between-statements` engine vendored from [ESLint Stylistic](https://github.com/eslint-stylistic/eslint-stylistic) (MIT, license kept at `src/vendor/eslint-stylistic/LICENSE`, provenance in `UPSTREAM.md` there).
