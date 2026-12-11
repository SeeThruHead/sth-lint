import { field, firstArgument, isMember, memberParts, nodeAt, stringAt, typeOf, type Node } from "../kit/Ast.ts"
import { defineRule, type Reporter } from "../kit/Rule.ts"

const mutatingMethods: ReadonlyArray<string> = [
  "push",
  "pop",
  "shift",
  "unshift",
  "splice",
  "sort",
  "reverse",
  "fill",
  "copyWithin"
]

const freshValueTypes: ReadonlyArray<string> = [
  "ObjectExpression",
  "ArrayExpression",
  "ArrowFunctionExpression",
  "FunctionExpression"
]

const locatorMethods = /^(getBy[A-Z]\w*|locator|first|last|nth|filter)$/

const isModuleName = (name: string): boolean => /^[A-Z]/.test(name)

const isLocator = (node: Node | undefined): boolean => {
  if (typeOf(node) !== "CallExpression") return false

  return locatorMethods.test(memberParts(nodeAt(node, "callee")).property)
}

const isFresh = (node: Node | undefined): boolean => freshValueTypes.includes(typeOf(node))

const isMutatingCall = (callee: Node | undefined): boolean => {
  const parts = memberParts(callee)

  if (!mutatingMethods.includes(parts.property)) return false

  if (isModuleName(parts.object)) return false

  return !(parts.property === "fill" && isLocator(nodeAt(callee, "object")))
}

const checkCall = (report: Reporter) => (node: Node) => {
  const callee = nodeAt(node, "callee")

  if (isMember(callee, "Object", ["assign"]) && !isFresh(firstArgument(node)))
    return report(node, "Found `Object.assign` onto an existing object.")

  if (!isMutatingCall(callee)) return

  report(node, `Found \`${memberParts(callee).property}()\`, which changes the array in place.`)
}

export const noMutation = defineRule({
  name: "no-mutation",
  docs: {
    summary:
      "No in-place changes: no mutating array methods, property assignment, ++/--, delete or Object.assign onto an existing object.",
    why: "changing a value in place also changes it for every other piece of code holding the same reference, callers and earlier states included, so the bug shows up far from the line that caused it.",
    fix: "build a new value: `[...items, item]`, `items.toSorted(compare)`, `{ ...user, name }`, `count + 1`, or a destructure that leaves the key out.",
    origin: "CLAUDE.md, Code: no mutation, never mutate a function's arguments or anything it read."
  },
  create: ({ report }) => ({
    CallExpression: checkCall(report),
    AssignmentExpression: (node) => {
      if (typeOf(field(node, "left")) !== "MemberExpression") return

      report(node, "Found an assignment to a property.")
    },
    UpdateExpression: (node) => report(node, `Found \`${stringAt(node, "operator")}\`.`),
    UnaryExpression: (node) => {
      if (stringAt(node, "operator") !== "delete") return

      report(node, "Found `delete` on an object.")
    }
  })
})
