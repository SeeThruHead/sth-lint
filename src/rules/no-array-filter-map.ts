import { field, memberParts, nodeAt, typeOf, type Node } from "../kit/Ast.ts"
import { defineRule } from "../kit/Rule.ts"

const oppositePass: Readonly<Record<string, string>> = { map: "filter", filter: "map" }

const iteratorSources: ReadonlyArray<string> = ["values", "keys", "entries", "from"]

const methodOf = (call: Node | undefined): string =>
  typeOf(call) === "CallExpression" ? memberParts(field(call, "callee")).property : ""

const receiverOf = (call: Node | undefined): Node | undefined => nodeAt(nodeAt(call, "callee"), "object")

const readsIterator = (call: Node | undefined): boolean => {
  if (typeOf(call) !== "CallExpression") return false

  if (iteratorSources.includes(methodOf(call))) return true

  return readsIterator(receiverOf(call))
}

export const noArrayFilterMap = defineRule({
  name: "no-array-filter-map",
  docs: {
    summary: "No `.filter(...).map(...)` or `.map(...).filter(...)` chain on an array.",
    why: "two passes build a throwaway array between them, and the filter's narrowing is lost, so the `map` callback has to re-check or cast what the `filter` already proved.",
    fix: "one pass that keeps and transforms together: `Array.filterMap(users, (user) => user.active ? Option.some(user.name) : Option.none())`, or `flatMap((user) => user.active ? [user.name] : [])`; a lazy iterator chain (`users.values().filter(...).map(...)`) is fine.",
    origin: "anti-slop no-array-filter-map (MIT), forkyard house rules."
  },
  create: ({ report }) => ({
    CallExpression: (node) => {
      const outer = methodOf(node)
      const expected = oppositePass[outer]

      if (expected === undefined) return
      const inner = receiverOf(node)

      if (methodOf(inner) !== expected) return

      if (readsIterator(receiverOf(inner))) return

      report(node, `Found \`.${expected}(...).${outer}(...)\` on an array.`)
    }
  })
})
