import type { Case } from "../src/cases.ts"
import type { Example, Rule } from "../src/kit/Rule.ts"

export const caseBlock = (testCase: Case): string => {
  const where = testCase.filename === undefined ? "" : `// file: ${testCase.filename}\n`
  const options = testCase.options === undefined ? "" : `// options: ${JSON.stringify(testCase.options)}\n`

  return ["```ts", `${where}${options}${testCase.code}`, "```"].join("\n")
}

export type CaseBlocks = { readonly examples: ReadonlyArray<string>; readonly others: ReadonlyArray<string> }

export const caseBlocks = (testCases: ReadonlyArray<Case>): CaseBlocks => ({
  examples: testCases.flatMap((testCase) => (testCase.example ? [caseBlock(testCase)] : [])),
  others: testCases.flatMap((testCase) => (testCase.example ? [] : [caseBlock(testCase)]))
})

export const exampleBlocks = (example: Example): ReadonlyArray<string> => [
  `### ${example.title}`,
  "",
  ["```ts", example.flagged, "```"].join("\n"),
  "",
  "Instead:",
  "",
  ["```ts", example.instead, "```"].join("\n"),
  ""
]

export const capitalised = (text: string): string => `${text.charAt(0).toUpperCase()}${text.slice(1)}`

export const section = (title: string, body: ReadonlyArray<string>): ReadonlyArray<string> =>
  body.length === 0 ? [] : [`## ${title}`, "", ...body, ""]

export const ruleTable = (rules: ReadonlyArray<Rule>): ReadonlyArray<string> => [
  "| Rule | What it stops |",
  "| --- | --- |",
  ...rules.map((rule) => `| [sth/${rule.name}](rules/${rule.name}.md) | ${rule.docs.summary} |`)
]
