import { RuleTester } from "oxlint/plugins-dev"
import { defineRule } from "../src/kit/Rule.ts"

const tester = new RuleTester({ languageOptions: { sourceType: "module", parserOptions: { lang: "ts" } } })

const firstLine = defineRule({
  docsRoot: "lint/docs",
  name: "first-line",
  docs: { summary: "Test rule.", why: "it is a test.", fix: "nothing to fix.", origin: "This test." },
  create: ({ report }) => ({
    Program: (node) => report(node, "Found a program.", { start: { line: 1, column: 0 }, end: { line: 1, column: 3 } })
  })
})

tester.run("a domain rule reports at a range and points at its own docs", firstLine.oxlint, {
  valid: [],
  invalid: [
    {
      code: "const a = 1\nconst b = 2",
      errors: [
        {
          message: "Found a program. Why: it is a test. Fix: nothing to fix. Docs: lint/docs/first-line.md",
          line: 1,
          endLine: 1
        }
      ]
    }
  ]
})
