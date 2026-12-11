import { field, nodeAt, typeOf } from "../kit/Ast.ts"
import { defineRule } from "../kit/Rule.ts"

export const noElseIfChain = defineRule({
  name: "no-else-if-chain",
  docs: {
    summary: "No `else if` chains.",
    why: "each `else if` only runs when every condition above it was false, so a reader has to carry all of them to know when a branch runs, and a missed case falls through silently.",
    fix: 'match the value exhaustively (`Match.value(x).pipe(Match.when(...), Match.exhaustive)`, `Match.tagsExhaustive`), or write one-line guard clauses that return: `if (late) return "late"` then `if (early) return "early"`.',
    origin: "Shane, via chief-of-staff (2026-12-11): no else-if chains."
  },
  create: ({ report }) => ({
    IfStatement: (node) => {
      if (typeOf(nodeAt(node, "alternate")) !== "IfStatement") return

      if (field(node.parent, "alternate") === node) return

      report(node, "Found an `else if` chain.")
    }
  })
})
