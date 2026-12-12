import { Predicate } from "effect"
import { RuleTester } from "oxlint/plugins-dev"
import { describe, expect, it } from "vitest"
import { cases, type Case, type RuleOptions } from "../src/cases.ts"
import { all } from "../src/rules.ts"
import plugin from "../src/plugin.ts"

const tester = new RuleTester({ languageOptions: { sourceType: "module", parserOptions: { lang: "ts" } } })

const explained = (name: string): RegExp =>
  new RegExp(`^Found .+ Why: \\S.+ Fix: .+ Docs: @sth/lint/docs/rules/${name}\\.md$`)

const jsonValue = (value: ReadonlyArray<string> | number): Array<string> | number =>
  Predicate.isNumber(value) ? value : [...value]

const jsonOptions = (options: RuleOptions): Record<string, Array<string> | number> =>
  Object.fromEntries(Object.entries(options).map(([name, value]) => [name, jsonValue(value)]))

const shaped = (testCase: Case) => ({
  code: testCase.code,
  ...(testCase.filename === undefined ? {} : { filename: testCase.filename }),
  ...(testCase.options === undefined ? {} : { options: [jsonOptions(testCase.options)] })
})

all.forEach((rule) => {
  const ruleCases = cases[rule.name] ?? { valid: [], invalid: [] }

  tester.run(rule.name, plugin.rules[rule.name] ?? rule.oxlint, {
    valid: ruleCases.valid.map(shaped),
    invalid: ruleCases.invalid.map((testCase) => ({
      ...shaped(testCase),
      ...(testCase.output === undefined ? {} : { output: testCase.output }),
      errors: Array.from({ length: testCase.errors }, () => ({ message: explained(rule.name) }))
    }))
  })
})

describe("the rule set", () => {
  it("has passing and failing cases, with a docs example of each, for every rule", () => {
    const missing = all.filter((rule) => {
      const ruleCases = cases[rule.name]

      if (ruleCases === undefined) return true

      if (!ruleCases.valid.some((testCase) => testCase.example)) return true

      return !ruleCases.invalid.some((testCase) => testCase.example)
    })

    expect(missing.map((rule) => rule.name)).toEqual([])
  })

  it("has no cases for rules that do not exist", () => {
    const names = all.map((rule) => rule.name)

    expect(Object.keys(cases).filter((name) => !names.includes(name))).toEqual([])
  })

  it("registers every rule under the sth plugin", () => {
    expect(plugin.meta.name).toBe("sth")
    expect(Object.keys(plugin.rules).toSorted()).toEqual(all.map((rule) => rule.name).toSorted())
  })
})
