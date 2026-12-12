import { ancestors, nodesAt, type Node } from "../kit/Ast.ts"
import { defineRule } from "../kit/Rule.ts"

const exemptContainers: ReadonlyArray<string> = ["TSTypeParameter", "TSIntersectionType"]

const isExempt = (node: Node): boolean => ancestors(node).some((outer) => exemptContainers.includes(outer.type))

const isEmptyShape = (node: Node): boolean => nodesAt(node, "members").length === 0

export const noObjectType = defineRule({
  name: "no-object-type",
  docs: {
    summary: "No `object` or `{}` as a type, including as a `Record` value (`Record<string, object>`).",
    why: "`object` and `{}` accept almost anything and promise nothing about the fields, so every reader has to probe or cast, and a wrong value passes the compiler.",
    fix: "name the shape: a `Schema.Struct` and its `typeof X.Type`, or the domain type the value really is; a generic constraint (`<T extends object>`) and the `string & {}` trick are fine.",
    origin: "anti-slop no-object-parameters and no-unsafe-dictionary-type (MIT)."
  },
  create: ({ report }) => ({
    TSObjectKeyword: (node) => {
      if (isExempt(node)) return

      report(node, "Found the `object` type.")
    },
    TSTypeLiteral: (node) => {
      if (!isEmptyShape(node)) return

      if (isExempt(node)) return

      report(node, "Found the empty `{}` type.")
    }
  })
})
