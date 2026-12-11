import { Schema } from "effect"
import { firstArgument, functionTypes, isArgument, isCallOf, nodeAt, nodesAt, typeOf, type Node } from "../kit/Ast.ts"
import { Count } from "../kit/Options.ts"
import { defineRuleWithOptions } from "../kit/Rule.ts"

const defaultMax = 2

const effectFns = { object: "Effect", properties: ["fn", "fnUntraced"] }

const effectFn = { object: "Effect", properties: ["fn"] }

const isEffectFnBody = (node: Node): boolean => {
  const call = node.parent

  if (firstArgument(call) !== node) return false

  return isCallOf(call, effectFns) || isCallOf(nodeAt(call, "callee"), effectFn)
}

const isCallback = (node: Node): boolean => isArgument(node) && !isEffectFnBody(node)

const isShapeMember = (node: Node): boolean => typeOf(node.parent?.parent) === "TSPropertySignature"

const annotation = (param: Node): Node | undefined =>
  nodeAt(nodeAt(param, "typeAnnotation") ?? nodeAt(nodeAt(param, "left"), "typeAnnotation"), "typeAnnotation")

export const maxPositionalParams = defineRuleWithOptions({
  name: "max-positional-params",
  options: Schema.Struct({ max: Count(defaultMax) }),
  docs: {
    summary:
      "At most two positional parameters, and never two of the same type; past that a function takes one named object.",
    why: "a call like `move(from, to, 3, true)` can't be read without the signature, and two parameters of one type swap without a type error, so `transfer(payer, payee)` silently pays the wrong way.",
    fix: "take one object and destructure it: `followChanges({ worktree, session, targets, base })`, `transfer({ from, to })`.",
    origin: "CLAUDE.md, Code: no long positional argument lists.",
    options: [{ name: "max", description: `Most positional parameters allowed (default ${defaultMax}).` }]
  },
  create: ({ report, options, context }) => {
    const sourceText = (node: Node | undefined): string =>
      node === undefined ? "" : context.sourceCode.text.slice(node.range[0], node.range[1])

    const sharedType = (params: ReadonlyArray<Node>): string => {
      const [first = "", second] = params.map((param) => sourceText(annotation(param)))

      if (params.length !== 2) return ""

      return first === second ? first : ""
    }

    const check = (node: Node) => {
      if (isCallback(node)) return
      const params = nodesAt(node, "params")

      if (params.length > options.max)
        return report(node, `Found ${params.length} positional parameters (at most ${options.max}).`)

      const shared = sharedType(params)

      if (shared === "") return

      report(node, `Found two positional parameters of the same type, \`${shared}\`.`)
    }

    const checkShapeMember = (node: Node) => {
      if (isShapeMember(node)) check(node)
    }

    return {
      ...Object.fromEntries(functionTypes.map((type) => [type, check])),
      TSMethodSignature: check,
      TSFunctionType: checkShapeMember
    }
  }
})
