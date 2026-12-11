import { isCallOf } from "../kit/Ast.ts"
import { defineRule } from "../kit/Rule.ts"

const syncDecode = /\bdecode\w*Sync\s*\(/

export const configDecodedOnce = defineRule({
  name: "config-decoded-once",
  docs: {
    summary: "No `Schema.decode*Sync` inside `Layer.sync`.",
    why: "a layer is built once and a failed build is cached, so a decode that throws inside Layer.sync turns one bad env value into the same defect on every request until restart.",
    fix: "decode config once at the composition root (or read it with `Config`) and provide the value, `Layer.succeed(AppConfig, config)`.",
    origin: "effect.md, Lessons from reviews: config is decoded once at the composition root."
  },
  create: ({ report, context }) => ({
    CallExpression: (node) => {
      if (!isCallOf(node, { object: "Layer", properties: ["sync"] })) return

      if (!syncDecode.test(context.sourceCode.getText(node))) return

      report(node, "Found a synchronous Schema decode inside `Layer.sync`.")
    }
  })
})
