import { field, isCallOf, nodeAt, nodesAt, typeOf, type Node } from "../kit/Ast.ts"
import { defineRule } from "../kit/Rule.ts"

const namingParents: ReadonlyArray<string> = [
  "VariableDeclarator",
  "Property",
  "PropertyDefinition",
  "MethodDefinition"
]

const isNamed = (node: Node): boolean => {
  if (node.type === "FunctionDeclaration") return true

  return namingParents.includes(typeOf(node.parent))
}

const isEffectGen = (node: Node | undefined): boolean => isCallOf(node, "Effect", ["gen"])

const isPipedGen = (node: Node | undefined): boolean => {
  if (typeOf(node) !== "CallExpression") return false
  const callee = nodeAt(node, "callee")

  if (callee?.type !== "MemberExpression") return false

  return isEffectGen(nodeAt(callee, "object"))
}

const returned = (fn: Node): Node | undefined => {
  const body = nodeAt(fn, "body")

  if (body?.type !== "BlockStatement") return body
  const statements = nodesAt(body, "body")

  if (statements.length !== 1) return undefined

  return statements[0]?.type === "ReturnStatement" ? nodeAt(statements[0], "argument") : undefined
}

const wrapsGen = (fn: Node): boolean => {
  if (field(fn, "generator") === true) return false

  if (!isNamed(fn)) return false
  const value = returned(fn)

  return isEffectGen(value) || isPipedGen(value)
}

export const noGenWrapper = defineRule({
  name: "no-gen-wrapper",
  docs: {
    summary: "No named function whose whole body returns `Effect.gen(...)`.",
    why: "a plain function around Effect.gen has no span name, so traces show an anonymous step, and it invites piping combinators onto the result instead of passing them to Effect.fn.",
    fix: 'write it as `const load = Effect.fn("Users.load")(function* (id: UserId) { ... })`, or `Effect.fnUntraced` for a small helper that is not a tracing boundary.',
    origin: "effect.md: never a function that only wraps and returns Effect.gen."
  },
  create: ({ report }) => {
    const check = (node: Node) => {
      if (!wrapsGen(node)) return

      report(node, "Found a function that only returns `Effect.gen`.")
    }

    return { FunctionDeclaration: check, FunctionExpression: check, ArrowFunctionExpression: check }
  }
})
