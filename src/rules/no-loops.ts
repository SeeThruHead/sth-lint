import type { Node } from "../kit/Ast.ts"
import { defineRule, type Reporter } from "../kit/Rule.ts"

const loop = (report: Reporter, label: string) => (node: Node) => report(node, `Found a ${label} loop.`)

export const noLoops = defineRule({
  name: "no-loops",
  docs: {
    summary: "No for, for...in, for...of, while or do...while loops.",
    why: "a loop builds its result by changing variables one step at a time, so what it produces is hidden in the body and one more statement can quietly change it.",
    fix: "say what you produce: `items.map((item) => item.price)`, `filter`, `flatMap`, `reduce`, or `Effect.forEach(items, save)` for effects.",
    origin: "CLAUDE.md, Code: functional iteration, no for/while loops."
  },
  create: ({ report }) => ({
    ForStatement: loop(report, "for"),
    ForInStatement: loop(report, "for...in"),
    ForOfStatement: loop(report, "for...of"),
    WhileStatement: loop(report, "while"),
    DoWhileStatement: loop(report, "do...while")
  })
})
