import { ancestors, field, isFunction, memberParts, textAt, typeOf, type Node } from "../kit/Ast.ts"
import { defineRule } from "../kit/Rule.ts"

const definitionModules: ReadonlyArray<string> = ["Schema", "Predicate"]

const isTypeGuard = (node: Node): boolean =>
  isFunction(node) && typeOf(field(field(node, "returnType"), "typeAnnotation")) === "TSTypePredicate"

const isDefinitionCall = (node: Node): boolean =>
  node.type === "CallExpression" && definitionModules.includes(memberParts(field(node, "callee")).object)

const insideDefinition = (node: Node): boolean =>
  ancestors(node).some((outer) => isTypeGuard(outer) || isDefinitionCall(outer))

export const noInGuard = defineRule({
  name: "no-in-guard",
  docs: {
    summary: 'No `in` operator as a type guard (`"port" in address`), outside a Schema or Predicate definition.',
    why: 'an `in` check narrows by poking for a field, ignores the union\'s tag and lets the author skip deciding the other cases, so `"port" in server.address ? server.address.port : 0` quietly answers 0 for a Unix socket.',
    fix: "match the tagged union exhaustively (`Match.tagsExhaustive`, the union's `$match`), or decode with Schema where the data enters; a real field test belongs inside a type guard (`(u: unknown): u is X`) or a `Schema`/`Predicate` call.",
    origin: "Shane, via chief-of-staff (2026-12-11), from a forkyard Waker bug."
  },
  create: ({ report }) => ({
    BinaryExpression: (node) => {
      if (textAt(node, "operator") !== "in") return

      if (insideDefinition(node)) return

      report(node, "Found an `in` check used to narrow a value.")
    }
  })
})
