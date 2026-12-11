import { memberParts } from "../kit/Ast.ts"
import { defineRule } from "../kit/Rule.ts"

const throwing: ReadonlyArray<string> = ["getOrThrow", "getOrThrowWith"]

export const noGetOrThrow = defineRule({
  name: "no-get-or-throw",
  docs: {
    summary: "No `getOrThrow` or `getOrThrowWith`.",
    why: "getOrThrow turns an expected absence or failure into a thrown exception, which escapes the typed error channel and surfaces as a defect far from the cause.",
    fix: "handle both cases: `Option.match(found, { onNone: ..., onSome: ... })`, `Option.getOrElse`, or fail with a typed error when the value is missing.",
    origin: "sth-retro house rule no-get-or-throw; effect.md: expected failures are typed errors."
  },
  create: ({ report }) => ({
    MemberExpression: (node) => {
      const parts = memberParts(node)

      if (!throwing.includes(parts.property)) return

      report(node, `Found \`${parts.property}\`.`)
    }
  })
})
