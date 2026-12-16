import { isFunction, nodeAt, typeOf, type Node } from "../kit/Ast.ts"
import { defineRule, type Context } from "../kit/Rule.ts"

type Comment = ReturnType<Context["sourceCode"]["getAllComments"]>[number]

const directive =
  /^\s*(oxlint-|eslint-|@ts-expect-error|@vitest-environment|@jsxImportSource|[#@]__PURE__|\/ <reference|global\s)/

const upstreamIssueUrl = /^\s*https:\/\/\S+(\/(issues|pull|pulls|merge_requests|bugs?)\/|show_bug\.cgi\?id=)\d+\/?\s*$/

const namingParents: ReadonlyArray<string> = [
  "VariableDeclarator",
  "Property",
  "MethodDefinition",
  "PropertyDefinition"
]

const isNamedFunctionBody = (block: Node | null): boolean => {
  const owner = nodeAt(block, "parent")

  if (typeOf(block) !== "BlockStatement") return false

  if (!isFunction(owner)) return false

  return nodeAt(owner, "id") !== undefined || namingParents.includes(typeOf(nodeAt(owner, "parent")))
}

const opensFunctionBody = (context: Context, comment: Comment): boolean => {
  const before = context.sourceCode.getTokenOrCommentBefore(comment)

  if (before === null || before.value !== "{") return false

  return isNamedFunctionBody(context.sourceCode.getNodeByRangeIndex(before.range[0]))
}

const isPlacedUpstreamLink = (context: Context, comment: Comment): boolean =>
  comment.type === "Line" && upstreamIssueUrl.test(comment.value) && opensFunctionBody(context, comment)

const foundIn = (comment: Comment): string =>
  upstreamIssueUrl.test(comment.value)
    ? "Found an upstream issue link that is not alone on the first line of a named function."
    : "Found a comment."

export const noComments = defineRule({
  name: "no-comments",
  docs: {
    summary:
      "No code comments, except a single upstream issue URL as the first line of a function named for the workaround (tool directives such as oxlint-disable and @ts-expect-error are allowed).",
    why: "a comment goes stale while the code moves on, and nothing checks it. Comments are where workarounds, justifications and half-truths pile up, and every later reader (people and coding agents) trusts them; needing one means the code isn't saying what it does. The why of a change belongs in its commit message, where `git blame` on the line finds it.",
    fix: "delete the comment and put what it said into the code: name the constant (`const retryAfterRateLimit = 3`), name a condition as a predicate (`isEligibleForRefund(order)`), turn a commented sequence into named steps in a pipe or `Effect.gen`, make a rule about a value a branded type checked once at the boundary (`Schema.brand(\"Cents\")`), make 'only set when' a tagged union, name a test for the behaviour, and put the reason in the commit message. The only comment allowed is for a bug outside your control: wrap the workaround in a function named for it (`bypassEffect345StreamBug`) whose first line is only the upstream issue URL (`// https://github.com/Effect-TS/effect/issues/345`). The docs page has a before and after for each.",
    origin:
      "CLAUDE.md, Code: no code comments, the why goes in the commit message. The upstream-link exception is Lauren Tan's (Poteto) rule from Syntax, Dec 2026: a comment is allowed only when it links an issue outside your control.",
    examples: [
      {
        title: "Name the constant",
        flagged: "// retry three times because the API rate-limits\nconst retries = 3",
        instead: "const retriesAfterRateLimit = 3"
      },
      {
        title: "Name the condition",
        flagged:
          '// refundable if paid within the last 30 days and not shipped\nif (order.paidAt > cutoff && order.status !== "shipped") refund(order)',
        instead:
          'const isRefundable = (order: Order) => order.paidAt > refundCutoff && order.status !== "shipped"\n\nif (isRefundable(order)) refund(order)'
      },
      {
        title: "Name the steps",
        flagged:
          'const report = (rows: ReadonlyArray<Row>) => {\n  // drop test accounts\n  const real = rows.filter((row) => !row.email.endsWith("@test.dev"))\n  // newest first\n  return real.toSorted((a, b) => b.at - a.at)\n}',
        instead:
          "const report = (rows: ReadonlyArray<Row>) =>\n  pipe(rows, Array.filter(Row.isRealAccount), Array.sort(Row.newestFirst))"
      },
      {
        title: "Put the rule in a type",
        flagged: "// amount in cents, never negative\nconst charge = (amount: number) => Payments.charge(amount)",
        instead:
          'const Cents = Schema.Int.pipe(Schema.check(Schema.isGreaterThanOrEqualTo(0)), Schema.brand("Cents"))\n\nconst charge = (amount: typeof Cents.Type) => Payments.charge(amount)'
      },
      {
        title: "Make 'only set when' a tagged union",
        flagged:
          'type Order = {\n  status: "pending" | "shipped"\n  // only set when shipped\n  trackingId?: string\n}',
        instead:
          'const Order = Schema.Union([\n  Schema.TaggedStruct("Pending", {}),\n  Schema.TaggedStruct("Shipped", { trackingId: TrackingId })\n])'
      },
      {
        title: "A bug outside your control: the one allowed comment",
        flagged:
          'const lines = body.pipe(\n  // splitLines drops a last line with no newline, see Effect issue 345, remove when fixed\n  Stream.concat(Stream.succeed("\\n")),\n  Stream.splitLines\n)',
        instead:
          'const bypassEffect345SplitLinesBug = (text: Stream.Stream<string>) => {\n  // https://github.com/Effect-TS/effect/issues/345\n  return text.pipe(Stream.concat(Stream.succeed("\\n")), Stream.splitLines)\n}\n\nconst lines = body.pipe(bypassEffect345SplitLinesBug)'
      }
    ]
  },
  create: ({ report, context }) => ({
    Program: () =>
      context.sourceCode
        .getAllComments()
        .filter((comment) => !directive.test(comment.value))
        .filter((comment) => !isPlacedUpstreamLink(context, comment))
        .forEach((comment) => report(comment, foundIn(comment)))
  })
})
