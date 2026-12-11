import { Schema } from "effect"
import { memberParts } from "../kit/Ast.ts"
import { Globs } from "../kit/Options.ts"
import { matchesAny } from "../kit/Paths.ts"
import { defineRuleWithOptions } from "../kit/Rule.ts"

const runtimes: ReadonlyArray<string> = ["Effect", "BunRuntime", "NodeRuntime", "ManagedRuntime"]

export const defaultEntries: ReadonlyArray<string> = [
  "src/main.ts",
  "src/app/main.ts",
  "src/app/server.ts",
  "src/app/cli.ts",
  "src/client/main.ts",
  "tools/**",
  "scripts/**",
  "*-hook.ts"
]

export const runAtEntryOnly = defineRuleWithOptions({
  name: "run-at-entry-only",
  docs: {
    summary: "`Effect.run*` and `runMain` only in entry files.",
    why: "running an effect in the middle of the program escapes its scope, error channel and interruption, so failures turn into thrown exceptions or unhandled rejections and resources outlive their owner.",
    fix: "return the effect and compose it (`yield*`, `Effect.flatMap`), and run the whole program once at the entry point, `BunRuntime.runMain(main)`; list real entry files in the `entries` option.",
    origin: "greenfield-personal.md: Effect.run* is called once, at the entry point.",
    options: [
      {
        name: "entries",
        description: `Globs of files allowed to run effects. A glob without a leading \`/\` or \`**/\` matches the end of the path. Default: ${defaultEntries.map((entry) => `\`${entry}\``).join(", ")}.`
      }
    ]
  },
  options: Schema.Struct({ entries: Globs(defaultEntries) }),
  create: ({ report, options, filename }) => ({
    MemberExpression: (node) => {
      const parts = memberParts(node)

      if (!runtimes.includes(parts.object)) return

      if (!parts.property.startsWith("run")) return

      if (matchesAny(filename, options.entries)) return

      report(node, `Found \`${parts.object}.${parts.property}\` outside an entry file.`)
    }
  })
})
