import { defineRule } from "../kit/Rule.ts"

const directive =
  /^\s*(oxlint-|eslint-|@ts-expect-error|@vitest-environment|@jsxImportSource|[#@]__PURE__|\/ <reference|global\s)/

export const noComments = defineRule({
  name: "no-comments",
  docs: {
    summary: "No code comments (tool directives such as oxlint-disable and @ts-expect-error are allowed).",
    why: "comments drift from the code and nothing checks them; the why of a change belongs in its commit message, where `git blame` on the line finds it, and the what belongs in names and types.",
    fix: "delete the comment, carry the meaning in a name or a type (`const retryAfterRateLimit = ...`, a branded `UserId`), and put the reason in the commit message.",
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
