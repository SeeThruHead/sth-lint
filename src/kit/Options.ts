import { Effect, Schema } from "effect"

export const Globs = (defaults: ReadonlyArray<string>) =>
  Schema.Array(Schema.String).pipe(Schema.withDecodingDefaultKey(Effect.succeed(defaults)))
