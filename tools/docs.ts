import { mkdirSync, writeFileSync } from "node:fs"
import { pages } from "./render-docs.ts"

mkdirSync("docs/rules", { recursive: true })

pages().forEach((page) => writeFileSync(page.path, page.text))
