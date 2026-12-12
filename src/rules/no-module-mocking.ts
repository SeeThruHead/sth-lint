import { field, memberParts } from "../kit/Ast.ts"
import { defineRule } from "../kit/Rule.ts"

const mockers: Readonly<Record<string, ReadonlyArray<string>>> = {
  vi: ["mock", "doMock", "importMock"],
  jest: ["mock", "doMock", "unstable_mockModule", "createMockFromModule"],
  mock: ["module"]
}

export const noModuleMocking = defineRule({
  name: "no-module-mocking",
  docs: {
    summary: "No module mocking in tests (`vi.mock`, `jest.mock`, `mock.module`).",
    why: "a module mock swaps an import behind the code's back, so the test passes against a fake the types never checked and keeps passing when the real module changes.",
    fix: "give the dependency an interface and pass a test version: a service with a test `Layer` (`Users.layerTest`), or a function parameter the test fills in.",
    origin: "anti-slop no-module-mocking (MIT)."
  },
  create: ({ report }) => ({
    CallExpression: (node) => {
      const callee = memberParts(field(node, "callee"))

      if (!(mockers[callee.object] ?? []).includes(callee.property)) return

      report(node, `Found \`${callee.object}.${callee.property}\`.`)
    }
  })
})
