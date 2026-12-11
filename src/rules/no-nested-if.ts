import { field, isFunction, isNode, type Node } from "../kit/Ast.ts"
import { defineRule } from "../kit/Rule.ts"

const nestedInIf = (node: Node): boolean => {
  const parent = node.parent

  if (!isNode(parent)) return false

  if (isFunction(parent)) return false

  if (parent.type === "IfStatement" && field(parent, "alternate") === node) return nestedInIf(parent)

  if (parent.type === "IfStatement") return true

  return nestedInIf(parent)
}

export const noNestedIf = defineRule({
  name: "no-nested-if",
  docs: {
    summary: "No if inside another if in the same function (else-if chains are no-else-if-chain's job).",
    why: "each level of nesting multiplies the paths a reader has to hold in mind, and the condition that guards a line ends up far above it.",
    fix: "return early with one-line guard clauses, `if (!user) return`, or move the inner decision into a named helper.",
    origin: "CLAUDE.md, Code: no nested ifs."
  },
  create: ({ report }) => ({
    IfStatement: (node) => {
      if (!nestedInIf(node)) return

      report(node, "Found an if nested inside another if.")
    }
  })
})
