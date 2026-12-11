import { nodeAt, textAt, typeOf, type Node } from "../kit/Ast.ts"
import { defineRule } from "../kit/Rule.ts"

const isLogical = (node: Node | undefined): boolean => typeOf(node) === "LogicalExpression"

const mixesOperator = (node: Node, side: Node | undefined): boolean =>
  isLogical(side) && textAt(side, "operator") !== textAt(node, "operator")

const ternaryParts = (node: Node): ReadonlyArray<Node | undefined> => [
  nodeAt(node, "test"),
  nodeAt(node, "consequent"),
  nodeAt(node, "alternate")
]

export const noMixedLogicalTernary = defineRule({
  name: "no-mixed-logical-ternary",
  docs: {
    summary: "No `&&`/`||`/`??` inside a ternary, and no `&&` mixed with `||` or `??` in one expression.",
    why: "`a && b ? c : d` and `a || b && c` only read one way if you remember operator precedence, so the reader has to decode the line and a misread changes which branch runs.",
    fix: "name the parts first: `const canEdit = isOwner && isActive` then `canEdit ? edit : view`; or move the decision into a named helper of one-line guard clauses.",
    origin: "CLAUDE.md, Code: a line should not need decoding."
  },
  create: ({ report }) => ({
    ConditionalExpression: (node) => {
      if (!ternaryParts(node).some(isLogical)) return

      report(node, "Found a ternary with `&&`, `||` or `??` inside it.")
    },
    LogicalExpression: (node) => {
      const sides = [nodeAt(node, "left"), nodeAt(node, "right")]

      if (!sides.some((side) => mixesOperator(node, side))) return

      report(node, `Found \`${textAt(node, "operator")}\` mixed with another logical operator.`)
    }
  })
})
