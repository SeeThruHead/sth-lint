import { Schema } from "effect"
import { ancestors, field, isFunction, keyName, type Node } from "../kit/Ast.ts"
import { Globs } from "../kit/Options.ts"
import { matchesAny } from "../kit/Paths.ts"
import { defineRuleWithOptions } from "../kit/Rule.ts"

const exemptContainers: ReadonlyArray<string> = ["CatchClause", "TSTypeParameter", "TSSatisfiesExpression"]

const isTypeGuard = (node: Node): boolean =>
  isFunction(node) && field(field(field(node, "returnType"), "typeAnnotation"), "type") === "TSTypePredicate"

const isCatchCallback = (node: Node): boolean => isFunction(node) && keyName(field(node.parent, "key")) === "catch"

const isExempt = (node: Node): boolean =>
  ancestors(node).some((outer) => exemptContainers.includes(outer.type) || isTypeGuard(outer) || isCatchCallback(outer))

export const unknownAtEdge = defineRuleWithOptions({
  name: "unknown-at-edge",
  docs: {
    summary: "`unknown` only where untyped data enters; nothing past the edge takes, returns or stores it.",
    why: "`unknown` that travels past the boundary pushes the decoding job onto every function that touches it, so checks get repeated, skipped or done with casts.",
    fix: "decode where the data enters, `const order = yield* Schema.decodeUnknownEffect(Order)(body)`, and pass the typed value on; files that really are the edge go in the `edges` option.",
    origin: "effect.md, Lessons from reviews: unknown lives only at the edge.",
    options: [
      {
        name: "edges",
        description:
          "Globs of files where untyped data enters (request handlers, decoders, process boundaries). Default: none. Type guards (`(u: unknown): u is X`), catch clauses, `catch:` callbacks, generic constraints and `satisfies` are always allowed."
      }
    ]
  },
  options: Schema.Struct({ edges: Globs([]) }),
  create: ({ report, options, filename }) => ({
    TSUnknownKeyword: (node) => {
      if (matchesAny(filename, options.edges)) return

      if (isExempt(node)) return

      report(node, "Found `unknown` away from the edge.")
    }
  })
})
