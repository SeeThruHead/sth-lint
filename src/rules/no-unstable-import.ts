import { field, stringAt, type Node } from "../kit/Ast.ts"
import { defineRule, type Reporter } from "../kit/Rule.ts"

const unstable = /^(effect|@effect\/[^/]+)\/unstable(\/|$)/

const checkSource = (report: Reporter) => (node: Node) => {
  const source = stringAt(field(node, "source"), "value")

  if (source === undefined || !unstable.test(source)) return

  report(node, `Found an import from \`${source}\`.`)
}

export const noUnstableImport = defineRule({
  name: "no-unstable-import",
  docs: {
    summary: "No imports from `effect/unstable/*`.",
    why: "Effect 4.0 moved every effect/unstable module to a stable effect/* path, so an unstable import is a leftover from a beta and breaks on upgrade.",
    fix: "import the stable path: `effect/unstable/http` becomes `effect/http`, `effect/unstable/httpapi` becomes `effect/http-api`, `effect/unstable/cli` becomes `effect/cli`.",
    origin: "effect.md: never write an effect/unstable/... import."
  },
  create: ({ report }) => {
    const check = checkSource(report)

    return {
      ImportDeclaration: check,
      ExportNamedDeclaration: check,
      ExportAllDeclaration: check,
      ImportExpression: check
    }
  }
})
