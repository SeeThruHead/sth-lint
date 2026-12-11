import { nodeAt, nodesAt, typeOf, type Node } from "../kit/Ast.ts"
import { defineRule } from "../kit/Rule.ts"

const exits: ReadonlyArray<string> = ["ReturnStatement", "ThrowStatement", "ContinueStatement", "BreakStatement"]

const lastStatement = (node: Node | undefined): Node | undefined =>
  typeOf(node) === "BlockStatement" ? nodesAt(node, "body").at(-1) : node

const alwaysExits = (node: Node | undefined): boolean => exits.includes(typeOf(lastStatement(node)))

export const noElseAfterReturn = defineRule({
  name: "no-else-after-return",
  docs: {
    summary: "No `else` after an `if` branch that returns or throws.",
    why: "when the `if` branch leaves the function, the `else` only adds a level of nesting and hides that the rest is the main path.",
    fix: "drop the `else` and write its body after the guard: `if (!user) return guest` then the code for a user.",
    origin: "Shane, via chief-of-staff (2026-12-11): guard clauses, no else after return."
  },
  create: ({ report }) => ({
    IfStatement: (node) => {
      const alternate = nodeAt(node, "alternate")

      if (alternate === undefined) return

      if (!alwaysExits(nodeAt(node, "consequent"))) return

      report(alternate, "Found an `else` after an `if` branch that already returns.")
    }
  })
})
