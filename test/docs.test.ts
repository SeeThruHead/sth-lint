import { existsSync, readFileSync } from "node:fs"
import { describe, expect, it } from "vitest"
import { pages } from "../tools/render-docs.ts"

describe("docs", () => {
  it("match the rules and cases they are generated from (run `bun run docs` after changing a rule)", () => {
    const stale = pages()
      .filter((page) => !existsSync(page.path) || readFileSync(page.path, "utf8") !== page.text)
      .map((page) => page.path)

    expect(stale).toEqual([])
  })
})
