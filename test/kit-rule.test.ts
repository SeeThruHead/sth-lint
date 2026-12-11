import { RuleTester } from "oxlint/plugins-dev"
import { adoptRule, defineRule } from "../src/kit/Rule.ts"

const tester = new RuleTester({ languageOptions: { sourceType: "module", parserOptions: { lang: "ts" } } })

const firstLine = defineRule({
  docsRoot: "lint/docs",
  name: "first-line",
  docs: { summary: "Test rule.", why: "it is a test.", fix: "nothing to fix.", origin: "This test." },
  create: ({ reportAt }) => ({
    Program: (node) =>
      reportAt({ node, found: "Found a program.", loc: { start: { line: 1, column: 0 }, end: { line: 1, column: 3 } } })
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

const docs = { summary: "Programs are reported.", why: "it is a test.", fix: "nothing to fix.", origin: "This test." }

const reportingWith = (diagnostic: { readonly messageId: string } | { readonly message: string }) =>
  adoptRule({
    docsRoot: "lint/docs",
    name: "adopted",
    docs,
    found: { known: "Found a known thing." },
    rule: {
      meta: { messages: { known: "known", other: "other" } },
      create: (context) => ({ Program: (node) => context.report({ node, ...diagnostic }) })
    }
  })

const explained = (found: string) => `${found} Why: it is a test. Fix: nothing to fix. Docs: lint/docs/adopted.md`

tester.run("an adopted rule says what it found from its message id", reportingWith({ messageId: "known" }).oxlint, {
  valid: [],
  invalid: [{ code: "run()", errors: [{ message: explained("Found a known thing.") }] }]
})

tester.run(
  "an adopted rule's own message stands in for a missing id",
  reportingWith({ message: "Found a plain message." }).oxlint,
  {
    valid: [],
    invalid: [{ code: "run()", errors: [{ message: explained("Found a plain message.") }] }]
  }
)

tester.run(
  "an adopted rule falls back to its summary for an unknown id",
  reportingWith({ messageId: "other" }).oxlint,
  {
    valid: [],
    invalid: [{ code: "run()", errors: [{ message: explained("Programs are reported.") }] }]
  }
)
