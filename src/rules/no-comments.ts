import { defineRule } from "../kit/Rule.ts"

const directive =
  /^\s*(oxlint-|eslint-|@ts-expect-error|@vitest-environment|@jsxImportSource|[#@]__PURE__|\/ <reference|global\s)/

export const noComments = defineRule({
  name: "no-comments",
  docs: {
    summary: "No code comments (tool directives such as oxlint-disable and @ts-expect-error are allowed).",
    why: "a comment goes stale while the code moves on, and nothing checks it; needing one is a smell that the code isn't saying what it does. The why of a change belongs in its commit message, where `git blame` on the line finds it.",
    fix: "delete the comment and make the code say it: rename a constant that needs explaining (`const retryAfterRateLimit = 3`), pull hard logic into a named function (`isEligibleForRefund(order)`), and name operations rather than intermediate variables, point-free where it reads well (`Array.filter(orders, isOverdue)`); put the reason in the commit message.",
    origin: "CLAUDE.md, Code: no code comments, the why goes in the commit message."
  },
  create: ({ report, context }) => ({
    Program: () =>
      context.sourceCode
        .getAllComments()
        .filter((comment) => !directive.test(comment.value))
        .forEach((comment) => report(comment, "Found a comment."))
  })
})
