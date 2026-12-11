import { isMember } from "../kit/Ast.ts"
import { defineRule } from "../kit/Rule.ts"

export const tryPromise = defineRule({
  name: "try-promise",
  docs: {
    summary: "Use `Effect.tryPromise` with a typed error, never `Effect.promise`.",
    why: "a rejected Effect.promise becomes a defect, so it skips every catchTag and the caller gets a crash instead of the typed failure every other path returns.",
    fix: "`Effect.tryPromise({ try: () => fetch(url), catch: (cause) => new FetchFailed({ cause }) })`.",
    origin: "effect.md, Lessons from reviews: anything that can reject gets Effect.tryPromise."
  },
  create: ({ report }) => ({
    MemberExpression: (node) => {
      if (!isMember(node, { object: "Effect", properties: ["promise"] })) return

      report(node, "Found `Effect.promise`.")
    }
  })
})
