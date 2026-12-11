import { Effect, Schema } from "effect"

export const Strings = (defaults: ReadonlyArray<string>) =>
  Schema.Array(Schema.String).pipe(Schema.withDecodingDefaultKey(Effect.succeed(defaults)))

export const Globs = Strings

export const Count = (fallback: number) => Schema.Number.pipe(Schema.withDecodingDefaultKey(Effect.succeed(fallback)))
