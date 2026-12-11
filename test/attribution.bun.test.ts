import { assert, describe, it } from "@effect/vitest"
import { BunServices } from "@effect/platform-bun"
import { Effect, FileSystem, Schema } from "effect"
import { main, offendingLines } from "../tools/attribution.ts"

const root = new URL("..", import.meta.url).pathname

class Unreadable extends Schema.TaggedError<Unreadable, { readonly brand: unique symbol }>()("Unreadable", {
  what: Schema.String
}) {}

const git = (args: ReadonlyArray<string>) =>
  Effect.tryPromise({
    try: () =>
      new Response(Bun.spawn(["git", "-C", root, ...args], { stdout: "pipe", stderr: "ignore" }).stdout).text(),
    catch: () => new Unreadable({ what: `git ${args.join(" ")}` })
  }).pipe(Effect.orDie)

const guardFiles = new Set(["tools/attribution.ts", "test/attribution.bun.test.ts"])

const trackedText = Effect.gen(function* () {
  const files = (yield* git(["ls-files"]))
    .split("\n")
    .filter((file) => file.length > 0)
    .filter((file) => !guardFiles.has(file))

  return yield* Effect.forEach(
    files,
    (file) =>
      Effect.tryPromise({
        try: () => Bun.file(`${root}${file}`).text(),
        catch: () => new Unreadable({ what: file })
      }).pipe(Effect.orDie),
    {
      concurrency: 16
    }
  )
})

describe("AI attribution guard", () => {
  it("flags attribution trailers and footers", () => {
    const message = [
      "Add the tool flags",
      "",
      "Co-Authored-By: Claude <noreply@anthropic.com>",
      "Generated with Claude Code",
      "Claude-Session: https://claude.ai/code/session_01ABC",
      "https://claude.ai/code/session_01ABC"
    ].join("\n")

    assert.deepStrictEqual(offendingLines(message), message.split("\n").slice(2))
  })

  it("leaves ordinary messages alone", () => {
    assert.deepStrictEqual(offendingLines("Co-authored-by: A Person <person@example.com>\nGenerated flags"), [])
  })

  it.effect("passes a clean commit message and rejects one with a trailer", () =>
    Effect.gen(function* () {
      const fs = yield* FileSystem.FileSystem
      const folder = yield* fs.makeTempDirectoryScoped()
      yield* fs.writeFileString(`${folder}/clean`, "Add the tool flags\n")
      yield* fs.writeFileString(
        `${folder}/tagged`,
        "Add the tool flags\n\nCo-Authored-By: Claude <noreply@anthropic.com>\n"
      )

      yield* main(["bun", "hook", `${folder}/clean`])
      const error = yield* Effect.flip(main(["bun", "hook", `${folder}/tagged`]))

      assert.strictEqual(error._tag, "AttributionFound")
      assert.include(error.message, "Co-Authored-By: Claude")
    }).pipe(Effect.scoped, Effect.provide(BunServices.layer))
  )

  it.effect("says which message file it could not read", () =>
    Effect.gen(function* () {
      const error = yield* Effect.flip(main(["bun", "hook", "/nonexistent/COMMIT_EDITMSG"]))

      assert.strictEqual(error.message, "cannot read the commit message at /nonexistent/COMMIT_EDITMSG")
    })
  )

  it.effect("refuses to run without a message file", () =>
    Effect.gen(function* () {
      const error = yield* Effect.flip(main(["bun", "hook"]))

      assert.strictEqual(error.message, "usage: bun tools/attribution-hook.ts <commit-message-file>")
    })
  )

  it.effect("no tracked file carries attribution", () =>
    Effect.gen(function* () {
      const texts = yield* trackedText

      assert.deepStrictEqual(texts.flatMap(offendingLines), [])
    })
  )

  it.effect("no commit message in history carries attribution", () =>
    Effect.gen(function* () {
      const history = yield* git(["log", "--format=%B"]).pipe(Effect.orElseSucceed(() => ""))

      assert.deepStrictEqual(offendingLines(history), [])
    })
  )
})
