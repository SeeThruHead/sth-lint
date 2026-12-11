import { ancestors, field, keyName, typeOf, type Node } from "../kit/Ast.ts"
import { defineRule } from "../kit/Rule.ts"

const keyIsTag = (node: Node): boolean => keyName(field(node, "key")) === "_tag"

const isTypeParameter = (node: Node): boolean => typeOf(node) === "TSTypeParameter"

const isObjectLiteralProperty = (node: Node): boolean => typeOf(node.parent) === "ObjectExpression"

export const noTagLiteral = defineRule({
  name: "no-tag-literal",
  docs: {
    summary: "No `_tag` written by hand in an object literal or a type.",
    why: "a tagged value built by hand skips the union's constructor, so its fields are never checked and the union has no single definition that a new variant must go through.",
    fix: "define the union once (`Schema.TaggedStruct` with `Schema.Union` where it crosses a boundary, `Data.TaggedEnum` otherwise) and build values with its constructors, `State.Running({ since })`.",
    origin: "effect.md, Lessons from reviews: never build a tagged value as an object literal."
  },
  create: ({ report }) => ({
    Property: (node) => {
      if (!keyIsTag(node)) return

      if (!isObjectLiteralProperty(node)) return

      report(node, "Found an object literal with `_tag`.")
    },
    TSPropertySignature: (node) => {
      if (!keyIsTag(node)) return

      if (ancestors(node).some(isTypeParameter)) return

      report(node, "Found a type written with a `_tag` field.")
    }
  })
})
