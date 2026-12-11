import {
  field,
  forwardsParams,
  identifierNames,
  isArgument,
  isModuleName,
  nodeAt,
  nodesAt,
  textAt,
  typeOf,
  type Node
} from "../kit/Ast.ts"
import { defineRule } from "../kit/Rule.ts"

type Callee = { readonly root: string; readonly name: string }

const calleeOf = (callee: Node | undefined): Callee | undefined => {
  if (typeOf(callee) === "Identifier") return { root: textAt(callee, "name"), name: textAt(callee, "name") }

  if (typeOf(callee) !== "MemberExpression") return undefined

  if (field(callee, "computed") === true) return undefined
  const object = nodeAt(callee, "object")
  const root = textAt(object, "name")

  if (typeOf(object) !== "Identifier" || !isModuleName(root)) return undefined

  return { root, name: `${root}.${textAt(nodeAt(callee, "property"), "name")}` }
}

const isPlainParameter = (param: Node): boolean =>
  typeOf(param) === "Identifier" && field(param, "typeAnnotation") == null

const wrappedName = (fn: Node): string | undefined => {
  if (field(fn, "async") === true) return undefined
  const body = nodeAt(fn, "body")

  if (typeOf(body) !== "CallExpression" || field(body, "optional") === true) return undefined
  const params = nodesAt(fn, "params")

  if (params.length === 0 || !params.every(isPlainParameter)) return undefined
  const callee = calleeOf(nodeAt(body, "callee"))

  if (callee === undefined || identifierNames(params).includes(callee.root)) return undefined

  return forwardsParams(params, body) ? callee.name : undefined
}

export const noWrapperLambda = defineRule({
  name: "no-wrapper-lambda",
  docs: {
    summary:
      "A lambda that only forwards its parameters to a named function, passed as an argument (`(user) => toView(user)`), is written as the function itself (`toView`).",
    why: "the wrapper adds a name and a pair of parentheses that say nothing, so the reader has to check that it really only forwards; passing the function point-free says the step is exactly that function and keeps a pipe flat.",
    fix: "pass the function: `Array.map(users, toView)` instead of `Array.map(users, (user) => toView(user))`; for a step that needs arguments, write the helper curried (`withTax(rate)`) so it slots in directly. Keep the lambda only when the callee would receive extra arguments it must not see (an index, for `parseInt`).",
    origin: "Shane via effect.md (point-free and curried style for simple functions)."
  },
  create: ({ report }) => ({
    ArrowFunctionExpression: (node) => {
      if (typeOf(node.parent) !== "CallExpression" || !isArgument(node)) return
      const name = wrappedName(node)

      if (name === undefined) return

      report(node, `Found a lambda that only forwards to \`${name}\`.`)
    }
  })
})
