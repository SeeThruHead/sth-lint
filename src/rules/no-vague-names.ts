import { Schema } from "effect"
import { functionTypes, nodeAt, nodesAt, textAt, typeOf, type Node } from "../kit/Ast.ts"
import { Strings } from "../kit/Options.ts"
import { defineRuleWithOptions } from "../kit/Rule.ts"

const defaultNames: ReadonlyArray<string> = [
  "local",
  "here",
  "common",
  "everything",
  "data",
  "result",
  "results",
  "tmp",
  "temp",
  "stuff",
  "thing",
  "things",
  "info",
  "obj",
  "val",
  "ret"
]

const bindingName = (node: Node | undefined): Node | undefined => {
  if (typeOf(node) === "Identifier") return node

  return typeOf(node) === "AssignmentPattern" ? bindingName(nodeAt(node, "left")) : undefined
}

export const noVagueNames = defineRuleWithOptions({
  name: "no-vague-names",
  options: Schema.Struct({ names: Strings(defaultNames) }),
  docs: {
    summary: "No names that say a value's role instead of what it means (`data`, `result`, `local`, `here`, `common`).",
    why: "`result` and `data` tell the reader nothing they didn't know from the line itself, so every use has to be traced back to where it was made to learn what it holds.",
    fix: "name what the value means in the domain: `infraOwnedByThisWorktree` instead of `local`, `unpaidInvoices` instead of `result`.",
    origin: "CLAUDE.md, Code: names say what a value means in the domain.",
    options: [{ name: "names", description: "The names to flag, replacing the default list." }]
  },
  create: ({ report, options }) => {
    const check = (node: Node | undefined) => {
      const binding = bindingName(node)

      if (binding === undefined) return
      const name = textAt(binding, "name")

      if (!options.names.includes(name)) return

      report(binding, `Found a value named \`${name}\`.`)
    }

    const checkFunction = (node: Node) => {
      check(nodeAt(node, "id"))
      nodesAt(node, "params").forEach(check)
    }

    return {
      VariableDeclarator: (node) => check(nodeAt(node, "id")),
      ...Object.fromEntries(functionTypes.map((type) => [type, checkFunction]))
    }
  }
})
