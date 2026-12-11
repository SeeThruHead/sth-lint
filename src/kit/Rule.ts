import { Schema } from "effect"
import type { Loc, Node } from "./Ast.ts"

export type Comment = Node & { readonly type: string; readonly value: string }

export type Report = { readonly node: Node; readonly message: string; readonly loc?: Loc }

export type Context = {
  readonly filename: string
  readonly options: ReadonlyArray<unknown>
  report(report: Report): void
  readonly sourceCode: {
    getAllComments(): ReadonlyArray<Comment>
    getText(node?: Node): string
  }
}

export type Visitor = Readonly<Record<string, (node: Node) => void>>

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

export type OxlintRule = {
  readonly meta: {
    readonly type: "problem"
    readonly docs: { readonly description: string; readonly url: string }
    readonly schema: ReadonlyArray<unknown> | false
  }
  readonly create: (context: Context) => Visitor
}

export type Rule = {
  readonly docsRoot: string
  readonly name: string
  readonly docs: Docs
  readonly oxlint: OxlintRule
}

export const docsPath = (docsRoot: string, name: string): string => `${docsRoot}/${name}.md`

export const explain = (docsRoot: string, name: string, docs: Docs, found: string): string =>
  `${found} Why: ${docs.why} Fix: ${docs.fix} Docs: ${docsPath(docsRoot, name)}`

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
  const docsRoot = spec.docsRoot ?? "@sth/lint/docs/rules"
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

export const definePlugin = (name: string, rules: ReadonlyArray<Rule>) => ({
  meta: { name },
  rules: Object.fromEntries(rules.map((rule) => [rule.name, rule.oxlint]))
})
