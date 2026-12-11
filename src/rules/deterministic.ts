import { field, memberParts, nameOf } from "../kit/Ast.ts"
import { defineRule } from "../kit/Rule.ts"

const nondeterministic: ReadonlyArray<string> = ["Date.now", "Math.random", "crypto.randomUUID", "performance.now"]

export const deterministic = defineRule({
  name: "deterministic",
  docs: {
    summary: "No `new Date`, `Date.now`, `Math.random`, `crypto.randomUUID` or `performance.now`.",
    why: "reading the real clock or a random source inside the program makes it depend on when and where it runs, so tests cannot pin time and a failure cannot be replayed.",
    fix: "read time through `Clock` or `DateTime.now`, ids and randomness through the `Crypto` or `Random` service, and move time in tests with `TestClock.adjust`.",
    origin: "effect.md: use Clock/DateTime services, never Date.now/new Date/Math.random."
  },
  create: ({ report }) => ({
    NewExpression: (node) => {
      if (nameOf(field(node, "callee")) !== "Date") return

      report(node, "Found `new Date`.")
    },
    MemberExpression: (node) => {
      const parts = memberParts(node)
      const name = `${parts.object}.${parts.property}`

      if (!nondeterministic.includes(name)) return

      report(node, `Found \`${name}\`.`)
    }
  })
})
