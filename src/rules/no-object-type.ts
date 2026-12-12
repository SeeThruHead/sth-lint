import { Schema } from "effect"
import { ancestors, nameOf, nodeAt, nodesAt, typeOf, type Node } from "../kit/Ast.ts"
import { Globs } from "../kit/Options.ts"
import { matchesAny } from "../kit/Paths.ts"
import { defineRuleWithOptions } from "../kit/Rule.ts"

const exemptContainers: ReadonlyArray<string> = ["TSTypeParameter", "TSIntersectionType"]

const isExempt = (node: Node): boolean => ancestors(node).some((outer) => exemptContainers.includes(outer.type))

const isEmptyShape = (node: Node): boolean => nodesAt(node, "members").length === 0

const isFieldlessVariant = (node: Node): boolean => {
  const [annotation, property, shape, typeArguments] = ancestors(node)

  if (typeOf(annotation) !== "TSTypeAnnotation") return false

  if (typeOf(property) !== "TSPropertySignature") return false

  if (typeOf(shape) !== "TSTypeLiteral") return false

  if (typeOf(typeArguments) !== "TSTypeParameterInstantiation") return false

  return nameOf(nodeAt(typeArguments?.parent, "typeName")) !== "Record"
}

export const noObjectType = defineRuleWithOptions({
  name: "no-object-type",
  docs: {
    summary: "No `object` or `{}` as a type, including as a `Record` value (`Record<string, object>`).",
    why: "`object` and `{}` accept almost anything and promise nothing about the fields, so every reader has to probe or cast, and a wrong value passes the compiler.",
    fix: "name the shape: a `Schema.Struct` and its `typeof X.Type`, or the domain type the value really is; for no fields at all write `Record<string, never>`. A generic constraint (`<T extends object>`), a fieldless variant (`Data.TaggedEnum<{ Pending: {} }>`) and the `string & {}` trick are fine.",
    origin: "anti-slop no-object-parameters and no-unsafe-dictionary-type (MIT).",
    options: [
      {
        name: "edges",
        description:
          "Globs of files that read untyped data (AST walkers, decoders), where `object` is allowed. Default: none."
      }
    ]
  },
  options: Schema.Struct({ edges: Globs([]) }),
  create: ({ report, options, filename }) => {
    const isEdge = matchesAny(filename, options.edges)

    return {
      TSObjectKeyword: (node) => {
        if (isEdge) return

        if (isExempt(node)) return

        report(node, "Found the `object` type.")
      },
      TSTypeLiteral: (node) => {
        if (!isEmptyShape(node)) return

        if (isExempt(node)) return

        if (isFieldlessVariant(node)) return

        report(node, "Found the empty `{}` type.")
      }
    }
  }
})
