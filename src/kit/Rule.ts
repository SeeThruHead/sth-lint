import type { Context, CreateRule, Diagnostic, Visitor } from "@oxlint/plugins"
import { Schema } from "effect"
import type { Loc, Node } from "./Ast.ts"

export type { Context, Visitor }

export type OptionDoc = { readonly name: string; readonly description: string }

export type Example = { readonly title: string; readonly flagged: string; readonly instead: string }

export type Docs = {
  readonly summary: string
  readonly why: string
  readonly fix: string
  readonly origin: string
  readonly options?: ReadonlyArray<OptionDoc>
  readonly examples?: ReadonlyArray<Example>
}

export type Reporter = (node: Node, found: string) => void

export type Placement = { readonly node: Node; readonly found: string; readonly loc: Loc }

export type Use<Options> = {
  readonly report: Reporter
  readonly reportAt: (placement: Placement) => void
  readonly options: Options
  readonly filename: string
  readonly context: Context
}

export type Identity = {
  readonly docsRoot: string
  readonly name: string
  readonly docs: Docs
}

export type Rule = Identity & { readonly oxlint: CreateRule }

export const docsPath = (rule: Identity): string => `${rule.docsRoot}/${rule.name}.md`

export const explain = (rule: Identity, found: string): string =>
  `${found} Why: ${rule.docs.why} Fix: ${rule.docs.fix} Docs: ${docsPath(rule)}`

const defaultDocsRoot = "@sth/lint/docs/rules"

type Spec<Options> = {
  readonly name: string
  readonly docs: Docs
  readonly docsRoot?: string
  readonly options: Schema.ConstraintDecoder<Options>
  readonly create: (use: Use<Options>) => Visitor
}

const NoOptions = Schema.Struct({})

const identityOf = (spec: Omit<Identity, "docsRoot"> & { readonly docsRoot?: string }): Identity => ({
  docsRoot: spec.docsRoot ?? defaultDocsRoot,
  name: spec.name,
  docs: spec.docs
})

const reportersFor = (context: Context, rule: Identity): Pick<Use<unknown>, "report" | "reportAt"> => ({
  report: (node, found) => context.report({ node, message: explain(rule, found) }),
  reportAt: ({ node, found, loc }) => context.report({ node, loc, message: explain(rule, found) })
})

export const defineRuleWithOptions = <Options>(spec: Spec<Options>): Rule => {
  const identity = identityOf(spec)
  const decode = Schema.decodeUnknownSync(spec.options)

  return {
    ...identity,
    oxlint: {
      meta: {
        type: "problem",
        docs: { description: spec.docs.summary, url: docsPath(identity) },
        schema: false
      },
      create: (context) =>
        spec.create({
          ...reportersFor(context, identity),
          options: decode(context.options[0] ?? {}),
          filename: context.filename,
          context
        })
    }
  }
}

export const defineRule = (spec: Omit<Spec<typeof NoOptions.Type>, "options">): Rule =>
  defineRuleWithOptions({ ...spec, options: NoOptions })

type Adoption = {
  readonly name: string
  readonly docs: Docs
  readonly docsRoot?: string
  readonly rule: CreateRule
  readonly found: Readonly<Record<string, string>>
}

type Adopted = Identity & Pick<Adoption, "found">

const foundFor = (adopted: Adopted, diagnostic: Diagnostic): string =>
  adopted.found[diagnostic.messageId ?? ""] ?? diagnostic.message ?? adopted.docs.summary

const explainingContext = (context: Context, adopted: Adopted): Context => {
  const report = (diagnostic: Diagnostic) =>
    context.report({
      ...diagnostic,
      messageId: null,
      data: null,
      message: explain(adopted, foundFor(adopted, diagnostic))
    })

  return Object.create(context, { report: { value: report } })
}

export const adoptRule = (adoption: Adoption): Rule => {
  const identity = identityOf(adoption)
  const adopted = { ...identity, found: adoption.found }

  return {
    ...identity,
    oxlint: {
      meta: {
        ...adoption.rule.meta,
        docs: { description: adoption.docs.summary, url: docsPath(identity) },
        messages: {}
      },
      create: (context) => adoption.rule.create(explainingContext(context, adopted))
    }
  }
}

export const definePlugin = (name: string, rules: ReadonlyArray<Rule>) => ({
  meta: { name },
  rules: Object.fromEntries(rules.map((rule) => [rule.name, rule.oxlint]))
})
