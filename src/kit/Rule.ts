import type { Context, CreateRule, Diagnostic, Visitor } from "@oxlint/plugins"
import { Schema } from "effect"
import type { Loc, Node } from "./Ast.ts"

export type { Context, Visitor }

export type OptionDoc = { readonly name: string; readonly description: string }

export type Docs = {
  readonly summary: string
  readonly why: string
  readonly fix: string
  readonly origin: string
  readonly options?: ReadonlyArray<OptionDoc>
}

export type Reporter = (node: Node, found: string, loc?: Loc) => void

export type Use<Options> = {
  readonly report: Reporter
  readonly options: Options
  readonly filename: string
  readonly context: Context
}

export type Rule = {
  readonly docsRoot: string
  readonly name: string
  readonly docs: Docs
  readonly oxlint: CreateRule
}

export const docsPath = (docsRoot: string, name: string): string => `${docsRoot}/${name}.md`

export const explain = (docsRoot: string, name: string, docs: Docs, found: string): string =>
  `${found} Why: ${docs.why} Fix: ${docs.fix} Docs: ${docsPath(docsRoot, name)}`

const defaultDocsRoot = "@sth/lint/docs/rules"

type Spec<Options> = {
  readonly name: string
  readonly docs: Docs
  readonly docsRoot?: string
  readonly options: Schema.ConstraintDecoder<Options>
  readonly create: (use: Use<Options>) => Visitor
}

const NoOptions = Schema.Struct({})

const reporterFor =
  (context: Context, docsRoot: string, name: string, docs: Docs): Reporter =>
  (node, found, loc) =>
    context.report({ node, message: explain(docsRoot, name, docs, found), ...(loc === undefined ? {} : { loc }) })

export const defineRuleWithOptions = <Options>(spec: Spec<Options>): Rule => {
  const docsRoot = spec.docsRoot ?? defaultDocsRoot
  const decode = Schema.decodeUnknownSync(spec.options)

  return {
    docsRoot,
    name: spec.name,
    docs: spec.docs,
    oxlint: {
      meta: {
        type: "problem",
        docs: { description: spec.docs.summary, url: docsPath(docsRoot, spec.name) },
        schema: false
      },
      create: (context) =>
        spec.create({
          report: reporterFor(context, docsRoot, spec.name, spec.docs),
          options: decode(context.options[0] ?? {}),
          filename: context.filename,
          context
        })
    }
  }
}

export const defineRule = (spec: Omit<Spec<{}>, "options">): Rule =>
  defineRuleWithOptions({ ...spec, options: NoOptions })

type Adoption = {
  readonly name: string
  readonly docs: Docs
  readonly docsRoot?: string
  readonly rule: CreateRule
  readonly found: Readonly<Record<string, string>>
}

const foundFor = (adoption: Adoption, diagnostic: Diagnostic): string =>
  adoption.found[diagnostic.messageId ?? ""] ?? diagnostic.message ?? adoption.docs.summary

const explainingContext = (context: Context, adoption: Adoption, docsRoot: string): Context => {
  const report = (diagnostic: Diagnostic) =>
    context.report({
      ...diagnostic,
      messageId: null,
      data: null,
      message: explain(docsRoot, adoption.name, adoption.docs, foundFor(adoption, diagnostic))
    })

  return Object.create(context, { report: { value: report } })
}

export const adoptRule = (adoption: Adoption): Rule => {
  const docsRoot = adoption.docsRoot ?? defaultDocsRoot

  return {
    docsRoot,
    name: adoption.name,
    docs: adoption.docs,
    oxlint: {
      meta: {
        ...adoption.rule.meta,
        docs: { description: adoption.docs.summary, url: docsPath(docsRoot, adoption.name) },
        messages: {}
      },
      create: (context) => adoption.rule.create(explainingContext(context, adoption, docsRoot))
    }
  }
}

export const definePlugin = (name: string, rules: ReadonlyArray<Rule>) => ({
  meta: { name },
  rules: Object.fromEntries(rules.map((rule) => [rule.name, rule.oxlint]))
})
