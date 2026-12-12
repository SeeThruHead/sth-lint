import { field, memberParts } from "../kit/Ast.ts"
import { defineRule } from "../kit/Rule.ts"

export const noReflect = defineRule({
  name: "no-reflect",
  docs: {
    summary: "No `Reflect.get`, `Reflect.apply` or any other `Reflect` call.",
    why: "`Reflect` reads, writes and calls by a name or function picked at run time, so the compiler can't check the property exists, the arguments fit or what comes back.",
    fix: "use typed access and calls: `user.name`, `save(user)`; for a key chosen at run time, decode it into a union first and look it up in a `Record` of that union.",
    origin: "anti-slop no-reflect-apply and no-reflect-get (MIT)."
  },
  create: ({ report }) => ({
    CallExpression: (node) => {
      const callee = memberParts(field(node, "callee"))

      if (callee.object !== "Reflect") return

      report(node, `Found \`Reflect.${callee.property}\`.`)
    }
  })
})
