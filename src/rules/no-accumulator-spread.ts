import { field, firstArgument, isCallOf, memberParts, nameOf, nodeAt, nodesAt, typeOf, type Node } from "../kit/Ast.ts"
import { defineRule } from "../kit/Rule.ts"

const reducers: ReadonlyArray<string> = ["reduce", "reduceRight"]

const collectionTypes: ReadonlyArray<string> = ["ObjectExpression", "ArrayExpression"]

const arrayCopies: ReadonlyArray<string> = ["concat", "slice", "toSorted", "toReversed", "toSpliced", "with"]

const objectAssign = { object: "Object", properties: ["assign"] }

const returnedValue = (fn: Node): Node | undefined => {
  const body = nodeAt(fn, "body")

  if (body?.type !== "BlockStatement") return body
  const last = nodesAt(body, "body").at(-1)

  return last?.type === "ReturnStatement" ? nodeAt(last, "argument") : undefined
}

const spreadsName = (value: Node | undefined, name: string): boolean => {
  if (!collectionTypes.includes(typeOf(value))) return false
  const members = [...nodesAt(value, "properties"), ...nodesAt(value, "elements")]

  return members.some((member) => member.type === "SpreadElement" && nameOf(field(member, "argument")) === name)
}

const copiesByCall = (value: Node | undefined, name: string): boolean => {
  if (isCallOf(value, objectAssign)) return nodesAt(value, "arguments").some((argument) => nameOf(argument) === name)

  if (typeOf(value) !== "CallExpression") return false
  const callee = memberParts(field(value, "callee"))

  return callee.object === name && arrayCopies.includes(callee.property)
}

const copiesAccumulator = (callback: Node | undefined): boolean => {
  if (callback === undefined) return false
  const accumulator = nameOf(nodesAt(callback, "params")[0])

  if (accumulator === undefined) return false
  const returned = returnedValue(callback)

  return spreadsName(returned, accumulator) || copiesByCall(returned, accumulator)
}

export const noAccumulatorSpread = defineRule({
  name: "no-accumulator-spread",
  docs: {
    summary:
      "No `reduce` whose callback copies its accumulator into a new object or array (spread, `Object.assign`, `concat` and the like).",
    why: "copying the accumulator copies everything built so far on every step, so the reduce is quadratic and slows down sharply as the input grows.",
    fix: "build the collection in one call: `Object.fromEntries(items.map((item) => [item.id, item]))`, `Map.groupBy`, `Object.groupBy` or `flatMap`.",
    origin: "sth-retro house rule no-accumulator-spread; anti-slop no-reduce-accumulator-copy (MIT)."
  },
  create: ({ report }) => ({
    CallExpression: (node) => {
      if (!reducers.includes(memberParts(field(node, "callee")).property)) return

      if (!copiesAccumulator(firstArgument(node))) return

      report(node, "Found a reduce that copies its accumulator on every step.")
    }
  })
})
