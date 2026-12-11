import { field, nameOf, nodesAt, stringAt, type Node } from "../kit/Ast.ts"
import { defineRule } from "../kit/Rule.ts"

const declaredName = (declaration: Node): string =>
  nameOf(field(nodesAt(declaration, "declarations")[0], "id")) ?? "a variable"

export const noLet = defineRule({
  name: "no-let",
  docs: {
    summary: "Declare with const; no let or var.",
    why: "a variable that can be reassigned holds a different value depending on which line you read it from, so the reader has to replay every assignment to know what it is.",
    fix: "use const and build a new value, `const total = items.reduce((sum, item) => sum + item.price, 0)`; choose between values with a ternary or a small named function.",
    origin: "CLAUDE.md, Code: no mutation, const only, no reassignment."
  },
  create: ({ report }) => ({
    VariableDeclaration: (node) => {
      const kind = stringAt(node, "kind")

      if (kind !== "let" && kind !== "var") return

      report(node, `Found \`${kind} ${declaredName(node)}\`.`)
    }
  })
})
