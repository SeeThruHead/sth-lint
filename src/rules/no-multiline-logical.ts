import { isSingleLine, stringAt } from "../kit/Ast.ts"
import { defineRule } from "../kit/Rule.ts"

export const noMultilineLogical = defineRule({
  name: "no-multiline-logical",
  docs: {
    summary: "No && or || chain that spans several lines (?? is fine).",
    why: "a condition spread over several lines mixes several decisions into one expression, and it is easy to misread where an && binds against an ||.",
    fix: "name the condition as a helper of one-line guard clauses, `const canShip = (order) => { if (!order.paid) return false; return order.items.length > 0 }`, then `if (canShip(order))`.",
    origin: "CLAUDE.md, Code: no multi-line &&/|| chains."
  },
  create: ({ report }) => ({
    LogicalExpression: (node) => {
      if (node.parent?.type === "LogicalExpression") return

      if (stringAt(node, "operator") === "??") return

      if (isSingleLine(node)) return

      report(
        node,
        `Found a ${stringAt(node, "operator")} chain over ${node.loc.end.line - node.loc.start.line + 1} lines.`
      )
    }
  })
})
