import { field, nameOf, type Node } from "../kit/Ast.ts"
import { defineRule } from "../kit/Rule.ts"

const isAsConst = (node: Node): boolean => nameOf(field(field(node, "typeAnnotation"), "typeName")) === "const"

export const noCasts = defineRule({
  name: "no-casts",
  docs: {
    summary: "No `as` casts or `<T>` assertions (`as const` is fine).",
    why: "a cast tells the compiler to trust you, so the check is switched off exactly where the types disagree and the bug moves to run time.",
    fix: "restructure until it typechecks: decode outside data with Schema, narrow with a Predicate or a match, or let a generic resolve at the call site instead of annotating inside.",
    origin: "CLAUDE.md and greenfield-personal.md: no any and no as casts."
  },
  create: ({ report }) => ({
    TSAsExpression: (node) => {
      if (isAsConst(node)) return

      report(node, "Found an `as` cast.")
    },
    TSTypeAssertion: (node) => report(node, "Found a `<T>` type assertion.")
  })
})
