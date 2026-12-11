import { cases, type Case } from "../src/cases.ts"
import type { Rule } from "../src/kit/Rule.ts"
import { all, effect, general } from "../src/rules.ts"

export type Page = { readonly path: string; readonly text: string }

const block = (testCase: Case): string => {
  const where = testCase.filename === undefined ? "" : `// file: ${testCase.filename}\n`
  const options = testCase.options === undefined ? "" : `// options: ${JSON.stringify(testCase.options)}\n`

  return ["```ts", `${where}${options}${testCase.code}`, "```"].join("\n")
}

const capitalised = (text: string): string => `${text.charAt(0).toUpperCase()}${text.slice(1)}`

const section = (title: string, body: ReadonlyArray<string>): ReadonlyArray<string> =>
  body.length === 0 ? [] : [`## ${title}`, "", ...body, ""]

const rulePage = (rule: Rule): Page => {
  const ruleCases = cases[rule.name] ?? { valid: [], invalid: [] }
  const flagged = ruleCases.invalid.filter((testCase) => testCase.example).map(block)
  const passes = ruleCases.valid.filter((testCase) => testCase.example).map(block)
  const moreFlagged = ruleCases.invalid.filter((testCase) => !testCase.example).map(block)
  const morePasses = ruleCases.valid.filter((testCase) => !testCase.example).map(block)
  const options = (rule.docs.options ?? []).map((option) => `- \`${option.name}\`: ${option.description}`)

  return {
    path: `docs/rules/${rule.name}.md`,
    text: [
      `# sth/${rule.name}`,
      "",
      rule.docs.summary,
      "",
      ...section("Why", [capitalised(rule.docs.why)]),
      ...section("Fix", [capitalised(rule.docs.fix)]),
      ...section("Flagged", flagged),
      ...section("Instead", passes),
      ...section("Options", options),
      ...section("More flagged cases", moreFlagged),
      ...section("More cases that pass", morePasses),
      ...section("Where the rule comes from", [rule.docs.origin])
    ].join("\n")
  }
}

const row = (rule: Rule): string => `| [sth/${rule.name}](rules/${rule.name}.md) | ${rule.docs.summary} |`

const table = (rules: ReadonlyArray<Rule>): ReadonlyArray<string> => [
  "| Rule | What it stops |",
  "| --- | --- |",
  ...rules.map(row)
]

const indexPage = (): Page => ({
  path: "docs/README.md",
  text: [
    "# @sth/lint rules",
    "",
    "Every message reads `Found ... Why: ... Fix: ... Docs: ...`. This folder is generated from the rules and their test cases by `bun run docs`; edit the rule, not the page.",
    "",
    ...section("General", table(general)),
    ...section("Effect", table(effect))
  ].join("\n")
})

export const pages = (): ReadonlyArray<Page> => [indexPage(), ...all.map(rulePage)]
