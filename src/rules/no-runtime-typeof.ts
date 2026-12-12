import { field, insideDefinition, nodeAt, textAt, typeOf, type Node } from "../kit/Ast.ts"
import { defineRule } from "../kit/Rule.ts"

const equalities: ReadonlyArray<string> = ["===", "!==", "==", "!="]

const otherSide = (comparison: Node | null | undefined, node: Node): Node | undefined =>
  nodeAt(comparison, "left") === node ? nodeAt(comparison, "right") : nodeAt(comparison, "left")

const isExistenceProbe = (node: Node): boolean => {
  const comparison = node.parent

  if (typeOf(comparison) !== "BinaryExpression") return false

  if (!equalities.includes(textAt(comparison, "operator"))) return false

  return field(otherSide(comparison, node), "value") === "undefined"
}

export const noRuntimeTypeof = defineRule({
  name: "no-runtime-typeof",
  docs: {
    summary: "No `typeof value === ...` checks, outside a type guard or a Schema/Predicate definition.",
    why: "a `typeof` check narrows how a value is stored, not what it means, so `typeof id === 'string'` lets an email through as a user id and every caller repeats the poke.",
    fix: "decode where the data enters (`Schema.decodeUnknownEffect(UserId)(raw)`) and pass the typed value on; where a check is really needed, use `Predicate.isString(value)` or write it once inside a type guard.",
    origin: "anti-slop no-runtime-typeof (MIT)."
  },
  create: ({ report }) => ({
    UnaryExpression: (node) => {
      if (textAt(node, "operator") !== "typeof") return

      if (isExistenceProbe(node)) return

      if (insideDefinition(node)) return

      report(node, "Found a `typeof` check.")
    }
  })
})
