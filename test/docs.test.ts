import { existsSync, readFileSync } from "node:fs"
import { describe, expect, it } from "vitest"
import { pages, type Page } from "../tools/render-docs.ts"

const isCurrent = (page: Page): boolean => existsSync(page.path) && readFileSync(page.path, "utf8") === page.text

describe("docs", () => {
  it("match the rules and cases they are generated from (run `bun run docs` after changing a rule)", () => {
    const stale = pages().flatMap((page) => (isCurrent(page) ? [] : [page.path]))

    expect(stale).toEqual([])
  })
})
