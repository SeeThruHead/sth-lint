import { memberParts, nodeAt, textAt, typeOf, type Node } from "../kit/Ast.ts"
import { defineRule } from "../kit/Rule.ts"

const comparisons: ReadonlyArray<string> = ["===", "!==", "==", "!="]

const unchained = (node: Node | undefined): Node | undefined =>
  typeOf(node) === "ChainExpression" ? nodeAt(node, "expression") : node

const isTagRead = (node: Node | undefined): boolean =>
  typeOf(unchained(node)) === "MemberExpression" && memberParts(unchained(node)).property === "_tag"

export const noTagCompare = defineRule({
  name: "no-tag-compare",
  docs: {
    summary: 'No hand-written `_tag` comparison (`x._tag === "A"`, `switch (x._tag)`).',
    why: "a hand-written _tag check is not exhaustive, so when a variant is added every === and switch quietly falls through instead of failing to compile.",
    fix: "match exhaustively, `Match.tagsExhaustive({ Running: ..., Stopped: ... })(state)`, the union's `$match`, `Option.match` or `Exit.match`, or use the module's guard such as `Option.isSome`.",
    origin: "effect.md, Lessons from reviews: never compare _tag by hand."
  },
  create: ({ report }) => ({
    BinaryExpression: (node) => {
      if (!comparisons.includes(textAt(node, "operator"))) return

      if (!isTagRead(nodeAt(node, "left")) && !isTagRead(nodeAt(node, "right"))) return

      report(node, "Found a `_tag` comparison.")
    },
    SwitchStatement: (node) => {
      if (!isTagRead(nodeAt(node, "discriminant"))) return

      report(node, "Found a `switch` on `_tag`.")
    }
  })
})
