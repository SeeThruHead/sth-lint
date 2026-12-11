import { Schema } from "effect"
import { memberParts, type MemberParts } from "../kit/Ast.ts"
import { Globs } from "../kit/Options.ts"
import { matchesAny } from "../kit/Paths.ts"
import { defineRuleWithOptions } from "../kit/Rule.ts"

const builders: ReadonlyArray<string> = ["Rpc", "RpcGroup", "Tool", "Toolkit"]

const buildsTransport = (parts: MemberParts): boolean => {
  if (parts.object.startsWith("HttpApi")) return true

  return builders.includes(parts.object) && parts.property === "make"
}

export const transportsFromContract = defineRuleWithOptions({
  name: "transports-from-contract",
  docs: {
    summary: "Only the contract module builds RPC procedures, MCP tools and HTTP APIs.",
    why: "when a feature builds its own RPC procedure or MCP tool, the transports drift apart and one gets a field or an error the other does not.",
    fix: "declare the action through the module that turns contracts into transports (such as `Action.command(...)` from `framework/Action.ts`); list that module in the `owners` option.",
    origin:
      "greenfield-personal.md: define a contract once and derive every transport from it, enforced with a lint rule.",
    options: [
      {
        name: "owners",
        description:
          "Globs of the modules allowed to call `Rpc.make`, `RpcGroup.make`, `Tool.make`, `Toolkit.make` and `HttpApi*`. Default: `Action.ts`."
      }
    ]
  },
  options: Schema.Struct({ owners: Globs(["Action.ts"]) }),
  create: ({ report, options, filename }) => ({
    MemberExpression: (node) => {
      const parts = memberParts(node)

      if (!buildsTransport(parts)) return

      if (matchesAny(filename, options.owners)) return

      report(node, `Found \`${parts.object}.${parts.property}\` outside the contract module.`)
    }
  })
})
