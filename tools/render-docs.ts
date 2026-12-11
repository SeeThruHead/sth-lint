import { cases } from "../src/cases.ts"
import type { Rule } from "../src/kit/Rule.ts"
import { all, effect, general } from "../src/rules.ts"
import * as Markdown from "./Markdown.ts"

export type Page = { readonly path: string; readonly text: string }

const rulePage = (rule: Rule): Page => {
  const ruleCases = cases[rule.name] ?? { valid: [], invalid: [] }
  const flagged = ruleCases.invalid.filter((testCase) => testCase.example).map(Markdown.caseBlock)
  const passes = ruleCases.valid.filter((testCase) => testCase.example).map(Markdown.caseBlock)
  const moreFlagged = ruleCases.invalid.filter((testCase) => !testCase.example).map(Markdown.caseBlock)
  const morePasses = ruleCases.valid.filter((testCase) => !testCase.example).map(Markdown.caseBlock)
  const options = (rule.docs.options ?? []).map((option) => `- \`${option.name}\`: ${option.description}`)

  return {
    path: `docs/rules/${rule.name}.md`,
    text: [
      `# sth/${rule.name}`,
      "",
      rule.docs.summary,
      "",
      ...Markdown.section("Why", [Markdown.capitalised(rule.docs.why)]),
      ...Markdown.section("Fix", [Markdown.capitalised(rule.docs.fix)]),
      ...Markdown.section("Flagged", flagged),
      ...Markdown.section("Instead", passes),
      ...Markdown.section("Options", options),
      ...Markdown.section("More flagged cases", moreFlagged),
      ...Markdown.section("More cases that pass", morePasses),
      ...Markdown.section("Where the rule comes from", [rule.docs.origin])
    ].join("\n")
  }
}

const indexPage = (): Page => ({
  path: "docs/README.md",
  text: [
    "# @sth/lint rules",
    "",
    "Every message reads `Found ... Why: ... Fix: ... Docs: ...`. This folder is generated from the rules and their test cases by `bun run docs`; edit the rule, not the page.",
    "",
    ...Markdown.section("General", Markdown.ruleTable(general)),
    ...Markdown.section("Effect", Markdown.ruleTable(effect))
  ].join("\n")
})

export const pages = (): ReadonlyArray<Page> => [indexPage(), ...all.map(rulePage)]
