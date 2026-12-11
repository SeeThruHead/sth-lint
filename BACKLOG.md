# Rule backlog

Every rule sth-lint has or plans, where it comes from, and where it stands. Statuses: `shipped (version)`, `next` (in the batch being built), `planned`, `rejected` (with the reason).

Sources: `CLAUDE.md` is Shane's global agent policy, `effect.md` his Effect rules, `house:<repo>` a repo's own lint plugin, `anti-slop` dmmulroy/anti-slop (MIT), `Shane` a request relayed through chief-of-staff.

## General

| Rule                                      | Source                      | Status                                                          |
| ----------------------------------------- | --------------------------- | --------------------------------------------------------------- |
| no-loops                                  | CLAUDE.md, house (29 repos) | shipped 0.1.0                                                   |
| no-let                                    | CLAUDE.md, house (30 repos) | shipped 0.1.0                                                   |
| no-mutation                               | CLAUDE.md, house (30 repos) | shipped 0.1.0                                                   |
| no-comments                               | CLAUDE.md, house (30 repos) | shipped 0.1.0                                                   |
| no-nested-if                              | CLAUDE.md, house (30 repos) | shipped 0.1.0                                                   |
| no-multiline-logical                      | CLAUDE.md, house (30 repos) | shipped 0.1.0                                                   |
| no-casts                                  | house (30 repos)            | shipped 0.1.0                                                   |
| no-accumulator-spread                     | house:sth-retro, anti-slop  | shipped 0.1.0                                                   |
| no-in-guard                               | Shane (forkyard Waker bug)  | shipped 0.3.0                                                   |
| require-readable-spacing (autofix)        | Shane, effect.md, anti-slop | shipped 0.4.0                                                   |
| no-wrapper-lambda                         | Shane                       | shipped 0.6.0                                                   |
| no-loose-helpers                          | Shane, CLAUDE.md            | shipped 0.6.0                                                   |
| no-non-null-assertion                     | CLAUDE.md                   | shipped 0.7.0                                                   |
| max-positional-params                     | CLAUDE.md                   | shipped 0.7.0                                                   |
| no-mixed-logical-ternary                  | CLAUDE.md                   | shipped 0.7.0                                                   |
| no-vague-names                            | CLAUDE.md                   | shipped 0.7.0                                                   |
| no-else-after-return                      | Shane (guard clauses)       | shipped 0.7.0                                                   |
| no-else-if-chain                          | Shane (guard clauses)       | shipped 0.7.0                                                   |
| slap (warning first)                      | CLAUDE.md                   | next                                                            |
| no-array-filter-map                       | anti-slop, house:forkyard   | next                                                            |
| no-reduce-accumulator-copy                | anti-slop                   | next                                                            |
| no-chained-type-assertions                | anti-slop, house:forkyard   | next                                                            |
| no-known-value-widening                   | anti-slop                   | next                                                            |
| no-module-mocking                         | anti-slop                   | next                                                            |
| no-object-parameters                      | anti-slop                   | next                                                            |
| no-reflect-apply                          | anti-slop                   | next                                                            |
| no-reflect-get                            | anti-slop                   | next                                                            |
| no-runtime-typeof                         | anti-slop                   | next                                                            |
| no-unknown-parameters                     | anti-slop                   | next                                                            |
| no-unknown-returns                        | anti-slop                   | next                                                            |
| no-unknown-type-aliases                   | anti-slop                   | next                                                            |
| no-unsafe-dictionary-type                 | anti-slop                   | next                                                            |
| no-widen-then-assert                      | anti-slop                   | next                                                            |
| no-shape-in-symbol-names                  | anti-slop                   | rejected: Shane allows "shape" in names                         |
| no-conditional-empty-object-spread        | anti-slop                   | rejected: one-line conditional spreads are allowed by CLAUDE.md |
| require-safety-comment-for-type-assertion | anti-slop                   | rejected: no comments; sth/no-casts bans the cast instead       |
| file-size, model-size                     | house:sth-retro             | planned                                                         |
| no-test-code-in-production                | house (2 repos)             | planned                                                         |

## Effect

| Rule                                                                               | Source                              | Status        |
| ---------------------------------------------------------------------------------- | ----------------------------------- | ------------- |
| deterministic                                                                      | effect.md, house (27 repos)         | shipped 0.1.0 |
| run-at-entry-only                                                                  | effect.md, house (30 repos)         | shipped 0.1.0 |
| no-gen-wrapper                                                                     | effect.md, house (29 repos)         | shipped 0.1.0 |
| no-tag-compare                                                                     | effect.md, house:sth-mcp, anti-slop | shipped 0.1.0 |
| no-tag-literal                                                                     | effect.md, house:sth-mcp, anti-slop | shipped 0.1.0 |
| unknown-at-edge                                                                    | effect.md, house:sth-mcp            | shipped 0.1.0 |
| try-promise                                                                        | effect.md                           | shipped 0.1.0 |
| config-decoded-once                                                                | effect.md                           | shipped 0.1.0 |
| no-fail-new                                                                        | house:sth-retro                     | shipped 0.1.0 |
| no-get-or-throw                                                                    | house:sth-retro                     | shipped 0.1.0 |
| no-cached-failure                                                                  | house:sth-retro, effect.md          | shipped 0.1.0 |
| no-unstable-import                                                                 | effect.md                           | shipped 0.1.0 |
| transports-from-contract                                                           | house (5 repos)                     | shipped 0.1.0 |
| no-nested-pipe                                                                     | Shane                               | shipped 0.5.0 |
| no-manual-effect-error-tag                                                         | anti-slop                           | next          |
| no-service-constructor-imports                                                     | anti-slop                           | next          |
| prefer-effect-match                                                                | anti-slop                           | next          |
| use-effect-helper (Predicate, Option, Array, Record, HttpMethod, NetAddress table) | Shane                               | next          |
| no-effect-promise                                                                  | house:sth-retro                     | planned       |
| no-satisfies                                                                       | house:sth-retro                     | planned       |
| no-silent-fallback                                                                 | house:sth-retro                     | planned       |
| wide-events-only, no-request-log                                                   | house (3 repos)                     | planned       |
| one-outbox                                                                         | house:macro                         | planned       |
| gen-should-be-pipe                                                                 | house:sth-hangar                    | planned       |

## Still to mine

- every line of CLAUDE.md and `~/.agents/rules/*.md`, effect.md's "Lessons from reviews" first
- the single-repo house rules above, folded into one rule each
- corrections in past sessions (`aihist`, `sth-mcp chat-history` for "don't", "never", "stop doing", "I hate")
- every Effect helper with a hand-rolled equivalent: Struct, Duration, DateTime, Schema
