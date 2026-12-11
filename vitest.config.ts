import { defineConfig } from "vitest/config"

export default defineConfig({
  test: {
    include: ["test/**/*.test.ts"],
    exclude: ["test/**/*.bun.test.ts", "**/node_modules/**"],
    testTimeout: 20_000,
    setupFiles: ["test/setup-rule-tester.ts"],
    coverage: {
      enabled: true,
      provider: "istanbul",
      include: ["src/**/*.ts"],
      exclude: ["src/plugin.ts", "src/kit.ts", "src/kit/index.ts", "src/vendor/**"],
      reporter: ["text-summary"],
      thresholds: { lines: 100, branches: 100, functions: 100, statements: 100 }
    }
  }
})
