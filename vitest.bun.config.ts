import { defineConfig } from "vitest/config"

export default defineConfig({
  test: { include: ["test/**/*.bun.test.ts"], testTimeout: 20_000 }
})
