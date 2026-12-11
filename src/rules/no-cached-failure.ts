import { isMember } from "../kit/Ast.ts"
import { defineRule } from "../kit/Rule.ts"

export const noCachedFailure = defineRule({
  name: "no-cached-failure",
  docs: {
    summary: "No `Effect.cached`; cache with a time to live.",
    why: "Effect.cached keeps the first result forever, failures included, so one transient error is replayed on every later call.",
    fix: "use `Effect.cachedWithTTL(load, ttl)`, whose time to live can be computed from the Exit so a failure expires at once, or `Effect.cachedInvalidateWithTTL` when you also need to reset it.",
    origin: "sth-retro house rule no-cached-in-apps."
  },
  create: ({ report }) => ({
    MemberExpression: (node) => {
      if (!isMember(node, { object: "Effect", properties: ["cached"] })) return

      report(node, "Found `Effect.cached`.")
    }
  })
})
