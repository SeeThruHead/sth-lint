import { Schema } from "effect"
import { isCallOf, isFunction, nodeAt, nodesAt, textAt, typeOf, type Node } from "../kit/Ast.ts"
import { Count } from "../kit/Options.ts"
import { defineRuleWithOptions } from "../kit/Rule.ts"

const defaultMaxLoose = 4

const isServiceClass = (statement: Node): boolean => {
  const declaration = typeOf(statement) === "ExportNamedDeclaration" ? nodeAt(statement, "declaration") : statement

  return isCallOf(nodeAt(nodeAt(declaration, "superClass"), "callee"), { object: "Context", properties: ["Service"] })
}

const isFunctionValue = (init: Node | undefined): boolean =>
  isFunction(init) || isCallOf(init, { object: "Effect", properties: ["fn", "fnUntraced"] })

const looseFunctionName = (statement: Node): ReadonlyArray<string> => {
  if (typeOf(statement) === "FunctionDeclaration") return [textAt(nodeAt(statement, "id"), "name")]

  if (typeOf(statement) !== "VariableDeclaration") return []

  return nodesAt(statement, "declarations")
    .filter((declarator) => isFunctionValue(nodeAt(declarator, "init")))
    .map((declarator) => textAt(nodeAt(declarator, "id"), "name"))
}

const looseFunctions = (program: Node): ReadonlyArray<{ readonly node: Node; readonly name: string }> =>
  nodesAt(program, "body").flatMap((statement) =>
    looseFunctionName(statement).map((name) => ({ node: statement, name }))
  )

export const noLooseHelpers = defineRuleWithOptions({
  name: "no-loose-helpers",
  options: Schema.Struct({ maxLoose: Count(defaultMaxLoose) }),
  docs: {
    summary:
      "A file that defines a `Context.Service` holds just the service: no non-exported top-level functions. Any other file keeps at most a few.",
    why: "a pile of loose helpers above the code that uses them hides what the file is about and scatters each domain type's calculations across files, so the same calculation gets written again elsewhere.",
    fix: "move a pure calculation on a domain type into that type's module and call it through it (`Pinned.roots(pins)`, `Array.map(ServiceNode.toView)`); make anything with state or dependencies a service method; inline a helper used once or make it a named `yield*` step.",
    origin: "Shane via CLAUDE.md (a function lives with what it is about).",
    options: [
      {
        name: "maxLoose",
        description: `Most non-exported top-level functions allowed in a file with no service (default ${defaultMaxLoose}).`
      }
    ]
  },
  create: ({ report, options }) => ({
    Program: (program) => {
      const loose = looseFunctions(program)
      const isServiceFile = nodesAt(program, "body").some(isServiceClass)

      if (isServiceFile)
        return loose.forEach(({ node, name }) => report(node, `Found \`${name}\`, a loose function in a service file.`))

      if (loose.length <= options.maxLoose) return

      loose.forEach(({ node, name }) =>
        report(node, `Found \`${name}\`, one of ${loose.length} loose functions (at most ${options.maxLoose}).`)
      )
    }
  })
})
