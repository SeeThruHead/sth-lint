import { describe, expect, it } from "vitest"
import { ancestors, isMember, nodeAt, type Node } from "../src/kit/Ast.ts"
import { globPattern, matchesAny } from "../src/kit/Paths.ts"

const loc = { start: { line: 1, column: 0 }, end: { line: 1, column: 1 } }

describe("matchesAny", () => {
  it("matches a glob against the end of an absolute path", () => {
    expect(matchesAny("/repo/src/main.ts", ["src/main.ts"])).toBe(true)
    expect(matchesAny("/repo/src/app/main.ts", ["src/main.ts"])).toBe(false)
  })

  it("treats ** as any depth, * as one segment and ? as one character", () => {
    expect(matchesAny("/repo/tools/db/seed.ts", ["tools/**"])).toBe(true)
    expect(matchesAny("/repo/a/x/b/c.ts", ["/repo/a/**/c.ts"])).toBe(true)
    expect(matchesAny("/repo/bin/run.ts", ["bin/*.ts"])).toBe(true)
    expect(matchesAny("/repo/bin/sub/run.ts", ["bin/*.ts"])).toBe(false)
    expect(matchesAny("/repo/v1.ts", ["v?.ts"])).toBe(true)
  })

  it("reads a dot as a dot and accepts windows separators", () => {
    expect(matchesAny("/repo/mainxts", ["main.ts"])).toBe(false)
    expect(matchesAny("C:\\repo\\src\\main.ts", ["src/main.ts"])).toBe(true)
    expect(globPattern("**/x/**").test("a/x/b")).toBe(true)
  })
})

describe("Ast helpers", () => {
  it("returns nothing for a field that is not a node", () => {
    expect(nodeAt({ body: 1 }, "body")).toBeUndefined()
  })

  it("only treats member expressions as members", () => {
    expect(isMember({ type: "Identifier", name: "Effect" }, { object: "Effect", properties: ["gen"] })).toBe(false)
  })

  it("lists ancestors nearest first", () => {
    const root: Node = { type: "Program", range: [0, 1], loc, parent: null }
    const middle: Node = { type: "BlockStatement", range: [0, 1], loc, parent: root }
    const leaf: Node = { type: "Identifier", range: [0, 1], loc, parent: middle }

    expect(ancestors(leaf).map((node) => node.type)).toEqual(["BlockStatement", "Program"])
  })
})
