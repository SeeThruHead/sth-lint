import { ancestors, field, firstArgument, isCallOf, isFunction, type Node } from "../kit/Ast.ts"
import { defineRule } from "../kit/Rule.ts"

const insideGenerator = (node: Node): boolean =>
  field(
    ancestors(node).find((outer) => isFunction(outer)),
    "generator"
  ) === true

export const noFailNew = defineRule({
  name: "no-fail-new",
  docs: {
    summary: "Inside a generator, yield an error instead of `Effect.fail(new X(...))`.",
    why: "errors made with Schema.TaggedError are already yieldable, so wrapping them in Effect.fail is noise and hides that the step ends there.",
    fix: "`return yield* new NotFound({ id })` inside `Effect.gen` or `Effect.fn`.",
    origin: "effect.md: errors are raised with return yield* new X({...}); Effect.fail(new X()) is unnecessary."
  },
  create: ({ report }) => ({
    CallExpression: (node) => {
      if (!isCallOf(node, "Effect", ["fail"])) return

      if (firstArgument(node)?.type !== "NewExpression") return

      if (!insideGenerator(node)) return

      report(node, "Found `Effect.fail(new ...)` inside a generator.")
    }
  })
})
