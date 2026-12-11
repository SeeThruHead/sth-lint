import { isFunction, isSingleLine, memberParts, nameOf, nodeAt, nodesAt, typeOf, type Node } from "../kit/Ast.ts"
import { defineRule } from "../kit/Rule.ts"

const combinators: ReadonlyArray<string> = ["flatMap", "andThen", "map", "forEach", "tap"]

const nestingText = /\bpipe\(|\bflatMap\(/

const isPipeCall = (node: Node | undefined): boolean => {
  if (typeOf(node) !== "CallExpression") return false
  const callee = nodeAt(node, "callee")

  return nameOf(callee) === "pipe" || memberParts(callee).property === "pipe"
}

const isArgumentOf = (call: Node, node: Node): boolean => nodesAt(call, "arguments").includes(node)

const insidePipeArgument = (node: Node): boolean => {
  const parent = node.parent ?? undefined

  if (parent === undefined) return false

  if (isPipeCall(parent) && isArgumentOf(parent, node)) return true

  return insidePipeArgument(parent)
}

const isCombinatorCall = (node: Node): boolean => combinators.includes(memberParts(nodeAt(node, "callee")).property)

export const noNestedPipe = defineRule({
  name: "no-nested-pipe",
  docs: {
    summary:
      "A `.pipe` is a flat chain of operators; a pipe inside a pipe, or a combinator callback that pipes, flatMaps or spans lines, is written with `Effect.gen` or `Effect.fn`.",
    why: "a nested pipe hides the order of steps inside callbacks and parentheses, so a reader has to unwind it inside-out; named `yield*` steps in a generator read top to bottom and name each intermediate value.",
    fix: 'rewrite the outer chain as `Effect.gen(function* () { const user = yield* loadUser(id); const plan = yield* planFor(user); return plan })`, keeping `.pipe` only for flat operators such as `.pipe(Effect.retry(policy), Effect.timeout("5 seconds"))`.',
    origin: "Shane via effect.md (Effect.gen/Effect.fn is the default; .pipe only for flat operator chains)."
  },
  create: ({ report, context }) => ({
    CallExpression: (node) => {
      if (!insidePipeArgument(node)) return

      if (isPipeCall(node)) return report(node, "Found a pipe inside another pipe's arguments.")

      if (!isCombinatorCall(node)) return
      const callback = nodesAt(node, "arguments").find(isFunction)

      if (callback === undefined) return

      if (isSingleLine(callback) && !nestingText.test(context.sourceCode.getText(callback))) return

      report(node, "Found a combinator callback inside a pipe that pipes, flatMaps or spans lines.")
    }
  })
})
