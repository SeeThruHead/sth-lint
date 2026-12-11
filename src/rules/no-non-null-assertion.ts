import { defineRule } from "../kit/Rule.ts"

export const noNonNullAssertion = defineRule({
  name: "no-non-null-assertion",
  docs: {
    summary: "No non-null assertions (`x!`, `specs[name]!`).",
    why: "`!` tells the compiler a value is there without checking, so when it is missing the crash happens later and somewhere else, as `cannot read properties of undefined`.",
    fix: "handle the missing case (`Option.fromNullishOr(specs[name])`, a lookup that fails with a typed error, a guard clause) or change the types so it cannot be missing: `const spec = yield* Specs.find(name)`.",
    origin: "CLAUDE.md, Code: no non-null assertions."
  },
  create: ({ report }) => ({
    TSNonNullExpression: (node) => report(node, "Found a non-null assertion (`!`).")
  })
})
