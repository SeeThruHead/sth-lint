export type RuleOptions = Readonly<Record<string, ReadonlyArray<string> | number>>

export type Case = {
  readonly code: string
  readonly filename?: string
  readonly options?: RuleOptions
  readonly example?: true
}

export type Invalid = Case & { readonly errors: number; readonly output?: string }

export type Cases = { readonly valid: ReadonlyArray<Case>; readonly invalid: ReadonlyArray<Invalid> }

export const cases: Readonly<Record<string, Cases>> = {
  "no-loops": {
    valid: [
      { code: "const prices = items.map((item) => item.price)", example: true },
      { code: "const saved = Effect.forEach(items, save)" }
    ],
    invalid: [
      {
        code: "const prices = []\nfor (const item of items) prices.push(item.price)",
        errors: 1,
        example: true
      },
      { code: "for (let i = 0; i < 3; i++) run(i)", errors: 1 },
      { code: "for (const key in record) use(key)", errors: 1 },
      { code: "while (ready()) step()", errors: 1 },
      { code: "do { step() } while (ready())", errors: 1 }
    ]
  },
  "no-let": {
    valid: [{ code: "const total = items.reduce((sum, item) => sum + item.price, 0)", example: true }],
    invalid: [
      { code: "let total = 0\nitems.forEach((item) => { total += item.price })", errors: 1, example: true },
      { code: "var count = 1", errors: 1 },
      { code: "let [first] = list", errors: 1 }
    ]
  },
  "no-mutation": {
    valid: [
      { code: "const next = [...items, item]\nconst sorted = items.toSorted(compare)", example: true },
      { code: "const merged = Object.assign({}, defaults, overrides)" },
      { code: "const set = HashSet.add(set0, 1)" },
      { code: "await page.getByRole('textbox').fill('hello')" },
      { code: "const negated = !ready" },
      { code: "const flipped = Chunk.reverse(chunk)" },
      { code: "total = 1" },
      { code: "const next = list.concat(item)" },
      { code: "const last = items[key]" }
    ],
    invalid: [
      { code: "items.push(item)\nitems.sort(compare)", errors: 2, example: true },
      { code: "const zeros = Array.from({ length: 3 }).fill(0)", errors: 1 },
      { code: "slots.fill(0)", errors: 1 },
      { code: "make().reverse()", errors: 1 },
      { code: "items['push'](item)", errors: 1 },
      { code: "user.name = 'Ada'", errors: 1 },
      { code: "count++", errors: 1 },
      { code: "delete record.key", errors: 1 },
      { code: "Object.assign(target, patch)", errors: 1 }
    ]
  },
  "no-comments": {
    valid: [
      { code: "const retryAfterRateLimit = 3", example: true },
      { code: "// oxlint-disable-next-line no-console\nconsole.log(1)" },
      { code: "// @ts-expect-error the test passes a wrong type on purpose\nf(1)" },
      { code: '/// <reference types="vite/client" />\nconst a = 1' },
      {
        code: "const bypassEffect345StreamBug = (text) => {\n  // https://github.com/Effect-TS/effect/issues/345\n  return text.pipe(Stream.splitLines)\n}",
        example: true
      },
      { code: "function bypassNode5Bug() {\n  // https://github.com/nodejs/node/issues/5\n  return 1\n}" },
      {
        code: "class Reader {\n  bypassBug() {\n    // https://gitlab.com/group/lib/-/issues/12\n    return 1\n  }\n}"
      },
      { code: "const bypassBun9Bug = () => {\n  // https://github.com/oven-sh/bun/pull/9\n  return 1\n}" },
      { code: "const fixes = { bypassBug() {\n  // https://bugzilla.mozilla.org/show_bug.cgi?id=77\n  return 1\n} }" }
    ],
    invalid: [
      { code: "// retry three times because the API rate-limits\nconst retries = 3", errors: 1, example: true },
      { code: "/** The user's id. */\nconst id = 1", errors: 1 },
      {
        code: "// https://github.com/Effect-TS/effect/issues/345\nconst lines = text.pipe(Stream.splitLines)",
        errors: 1
      },
      { code: "const f = () => {\n  // https://example.com/blog/why-we-did-this\n  return 1\n}", errors: 1 },
      {
        code: "const f = () => {\n  // https://github.com/Effect-TS/effect/issues/345 drops the last line\n  return 1\n}",
        errors: 1
      },
      { code: "const f = () => {\n  /* https://github.com/Effect-TS/effect/issues/345 */\n  return 1\n}", errors: 1 },
      {
        code: "const f = () => {\n  step()\n  // https://github.com/Effect-TS/effect/issues/345\n  return 1\n}",
        errors: 1
      },
      { code: "run(() => {\n  // https://github.com/Effect-TS/effect/issues/345\n  return 1\n})", errors: 1 },
      {
        code: "const f = () => {\n  // https://github.com/Effect-TS/effect/issues/345\n  // https://github.com/Effect-TS/effect/issues/346\n  return 1\n}",
        errors: 1
      },
      { code: "if (ready) {\n  // https://github.com/Effect-TS/effect/issues/345\n  go()\n}", errors: 1 },
      { code: "const fixes = {\n  // https://github.com/Effect-TS/effect/issues/345\n  lines: 1\n}", errors: 1 }
    ]
  },
  "no-nested-if": {
    valid: [
      { code: "function f(user) {\n  if (!user) return\n  if (!user.active) return\n  greet(user)\n}", example: true },
      { code: "if (a) one()\nelse if (b) two()\nelse three()" },
      { code: "if (a) { const g = () => { if (b) return 1; return 2 } }" }
    ],
    invalid: [{ code: "if (user) {\n  if (user.active) greet(user)\n}", errors: 1, example: true }]
  },
  "no-multiline-logical": {
    valid: [
      {
        code: "const canShip = (order) => {\n  if (!order.paid) return false\n  return order.items.length > 0\n}",
        example: true
      },
      { code: "const ok = a && b || c" },
      { code: "const name =\n  first ??\n  fallback" }
    ],
    invalid: [{ code: "if (\n  order.paid &&\n  order.items.length > 0\n) ship(order)", errors: 1, example: true }]
  },
  "no-casts": {
    valid: [
      { code: "const order = Schema.decodeUnknownEffect(Order)(body)", example: true },
      { code: "const modes = ['a', 'b'] as const" }
    ],
    invalid: [
      { code: "const order = body as Order", errors: 1, example: true },
      { code: "const order = <Order>body", filename: "file.ts", errors: 1 }
    ]
  },
  "no-accumulator-spread": {
    valid: [
      { code: "const byId = Object.fromEntries(items.map((item) => [item.id, item]))", example: true },
      { code: "const total = items.reduce((sum, item) => sum + item.price, 0)" },
      { code: "const parts = items.reduce((acc, item) => { return [...other, item] }, [])" },
      { code: "const last = items.reduce((acc, item) => { use(acc) }, 0)" },
      { code: "const merged = items.reduce(merge, {})" },
      { code: "const merged = items.reduce(({ a }, item) => ({ a, item }), {})" },
      { code: "const merged = items.reduce((acc, item) => other.concat(item), [])" },
      { code: "const merged = items.reduce((acc, item) => Object.assign({}, other, item), {})" },
      { code: "const merged = items.reduce((acc, item) => acc.at(0), [])" },
      { code: "const merged = items.reduce()" },
      { code: "const keys = items.map((acc) => ({ ...acc }))" }
    ],
    invalid: [
      {
        code: "const byId = items.reduce((acc, item) => ({ ...acc, [item.id]: item }), {})",
        errors: 1,
        example: true
      },
      { code: "const all = lists.reduce((acc, list) => { return [...acc, ...list] }, [])", errors: 1 },
      { code: "const all = items.reduce((acc, item) => acc.concat([item]), [])", errors: 1 },
      { code: "const byId = items.reduce((acc, item) => Object.assign({}, acc, { [item.id]: item }), {})", errors: 1 },
      { code: "const sorted = items.reduceRight((acc, item) => acc.toSorted(), [])", errors: 1 }
    ]
  },
  deterministic: {
    valid: [
      { code: "const stamp = Effect.map(DateTime.now, DateTime.formatIso)", example: true },
      { code: "const seen = new Map()" },
      { code: "const n = Math.max(a, b)" }
    ],
    invalid: [
      { code: "const now = new Date()", errors: 1, example: true },
      { code: "const started = Date.now()", errors: 1 },
      { code: "const roll = Math.random()", errors: 1 },
      { code: "const id = crypto.randomUUID()", errors: 1 }
    ]
  },
  "run-at-entry-only": {
    valid: [
      { code: "BunRuntime.runMain(main)", filename: "/repo/src/main.ts", example: true },
      { code: "Effect.runPromise(program)", filename: "/repo/tools/seed.ts" },
      { code: "Effect.runFork(program)", filename: "/repo/src/daemon.ts", options: { entries: ["src/daemon.ts"] } },
      { code: "const program = Effect.map(load, render)", filename: "/repo/src/feature.ts" },
      { code: "job.runNow()", filename: "/repo/src/feature.ts" },
      { code: "Effect[method](program)", filename: "/repo/src/feature.ts" }
    ],
    invalid: [
      {
        code: "const user = await Effect.runPromise(loadUser(id))",
        filename: "/repo/src/users/Users.ts",
        errors: 1,
        example: true
      },
      {
        code: "NodeRuntime.runMain(main)",
        filename: "/repo/src/main.ts",
        options: { entries: ["bin/*.ts"] },
        errors: 1
      }
    ]
  },
  "no-gen-wrapper": {
    valid: [
      { code: "const load = Effect.fn('Users.load')(function* (id) { return yield* find(id) })", example: true },
      { code: "const layer = Layer.effect(Users, Effect.gen(function* () { return {} }))" },
      { code: "it.effect('loads', () => Effect.gen(function* () { yield* load }))" },
      { code: "const load = (id) => { log(id); return Effect.gen(function* () { return id }) }" },
      { code: "export default () => Effect.gen(function* () { return 1 })" },
      { code: "const load = (id) => find(id).pipe(Effect.orDie)" },
      { code: "const load = (id) => find(id)" },
      { code: "const load = (id) => { Effect.gen(function* () { return id }) }" },
      { code: "const steps = { *run() { yield 1 } }" }
    ],
    invalid: [
      { code: "const load = (id) => Effect.gen(function* () { return yield* find(id) })", errors: 1, example: true },
      { code: "function load(id) { return Effect.gen(function* () { return id }) }", errors: 1 },
      { code: "const load = (id) => Effect.gen(function* () { return id }).pipe(Effect.orDie)", errors: 1 },
      { code: "const users = { load: (id) => Effect.gen(function* () { return id }) }", errors: 1 }
    ]
  },
  "no-tag-compare": {
    valid: [
      {
        code: "const label = Match.tagsExhaustive({ Running: () => 'on', Stopped: () => 'off' })(state)",
        example: true
      },
      { code: "expect(error._tag).toBe('NotFound')" },
      { code: "const running = Option.isSome(found)" },
      { code: "const same = a === b" },
      { code: "const before = a._tag < b" },
      { code: "switch (state.kind) { case 'on': break }" }
    ],
    invalid: [
      { code: "const label = state._tag === 'Running' ? 'on' : 'off'", errors: 1, example: true },
      { code: "if ('Stopped' !== state._tag) stop()", errors: 1 },
      { code: "switch (state._tag) { case 'Running': break }", errors: 1 },
      { code: "const running = state?._tag === 'Running'", errors: 1 },
      { code: "switch (state?._tag) { case 'Running': break }", errors: 1 }
    ]
  },
  "no-tag-literal": {
    valid: [
      { code: "const state = State.Running({ since })", example: true },
      { code: "const tag = state._tag" },
      { code: "const read = ({ _tag }) => _tag" },
      { code: "type Point = { readonly x: number }\nconst p = { x: 1 }" },
      { code: "const tagOf = <T extends { readonly _tag: string }>(value: T): T['_tag'] => value._tag" }
    ],
    invalid: [
      { code: "const state = { _tag: 'Running', since }", errors: 1, example: true },
      { code: "type State = { readonly _tag: 'Running' } | { readonly _tag: 'Stopped' }", errors: 2 },
      { code: "const state = { '_tag': 'Running' }", errors: 1 }
    ]
  },
  "unknown-at-edge": {
    valid: [
      { code: "const total = (order: Order): number => order.items.length", example: true },
      { code: "const isUser = (value: unknown): value is User => Predicate.hasProperty(value, 'id')" },
      { code: "try { run() } catch (error: unknown) { report(error) }" },
      { code: "const f = <A extends unknown>(a: A) => a" },
      { code: "Effect.tryPromise({ try: () => load(), catch: (cause: unknown) => new Failed({ cause }) })" },
      {
        code: "export const parse = (body: unknown) => decode(body)",
        filename: "/repo/src/http/Routes.ts",
        options: { edges: ["src/http/**"] }
      }
    ],
    invalid: [
      { code: "const total = (order: unknown): number => count(order)", errors: 1, example: true },
      { code: "type Event = { readonly payload: Record<string, unknown> }", errors: 1 },
      { code: "const load = (): unknown => read()", errors: 1 }
    ]
  },
  "try-promise": {
    valid: [
      {
        code: "const page = Effect.tryPromise({ try: () => fetch(url), catch: (cause) => new FetchFailed({ cause }) })",
        example: true
      }
    ],
    invalid: [{ code: "const page = Effect.promise(() => fetch(url))", errors: 1, example: true }]
  },
  "config-decoded-once": {
    valid: [
      { code: "const AppConfigLive = Layer.succeed(AppConfig, config)", example: true },
      { code: "const layer = Layer.sync(Clock, () => makeClock())" }
    ],
    invalid: [
      {
        code: "const AppConfigLive = Layer.sync(AppConfig, () => Schema.decodeUnknownSync(Env)(process.env))",
        errors: 1,
        example: true
      }
    ]
  },
  "no-fail-new": {
    valid: [
      {
        code: "const find = Effect.fn('Users.find')(function* (id) {\n  return yield* new NotFound({ id })\n})",
        example: true
      },
      { code: "const recover = Effect.catchTag('A', () => Effect.fail(new B()))" },
      { code: "const find = Effect.fn('Users.find')(function* (id) {\n  return yield* Effect.fail(reason)\n})" }
    ],
    invalid: [
      {
        code: "const find = Effect.fn('Users.find')(function* (id) {\n  return yield* Effect.fail(new NotFound({ id }))\n})",
        errors: 1,
        example: true
      }
    ]
  },
  "require-readable-spacing": {
    valid: [
      {
        code: "const total = (items: ReadonlyArray<number>) => {\n  const sum = items.reduce((a, b) => a + b, 0)\n  const count = items.length\n\n  return sum / count\n}",
        example: true
      },
      { code: "import { a } from 'a'\nimport { b } from 'b'\n\nexport const c = a + b" },
      { code: "const a = 1\nconst b = 2" },
      {
        code: "function f(a: string): string\nfunction f(a: number): number\nfunction f(a: string | number) { return a }"
      },
      {
        code: "const run = Effect.gen(function* () {\n  const a = yield* A\n  const b = yield* B\n\n  return a + b\n})"
      },
      { code: "const a = 1 // trailing\nconst b = 2" }
    ],
    invalid: [
      {
        code: "const total = (items: ReadonlyArray<number>) => {\n  const sum = items.reduce((a, b) => a + b, 0)\n  return sum / items.length\n}",
        output:
          "const total = (items: ReadonlyArray<number>) => {\n  const sum = items.reduce((a, b) => a + b, 0)\n\n  return sum / items.length\n}",
        errors: 1,
        example: true
      },
      {
        code: "import { a } from 'a'\nexport const b = a",
        output: "import { a } from 'a'\n\nexport const b = a",
        errors: 1
      },
      {
        code: "const step = () => {\n  if (done) {\n    stop()\n  }\n  go()\n}",
        output: "const step = () => {\n  if (done) {\n    stop()\n  }\n\n  go()\n}",
        errors: 1
      },
      {
        code: "type A = string\nconst a: A = 'x'",
        output: "type A = string\n\nconst a: A = 'x'",
        errors: 1
      },
      { code: "const a = 1\nexport { a }", output: "const a = 1\n\nexport { a }", errors: 1 },
      {
        code: "const a = 1\n// b\nconst b = 2",
        output: "const a = 1\n\n// b\nconst b = 2",
        errors: 1
      }
    ]
  },
  "no-nested-pipe": {
    valid: [
      {
        code: "const fetched = fetchUser(id).pipe(Effect.retry(policy), Effect.timeout('5 seconds'))",
        example: true
      },
      { code: "const names = users.pipe(Effect.map((user) => user.name))" },
      { code: "const loaded = load(id).pipe(Effect.flatMap(save))" },
      { code: "const chained = load(id).pipe(Effect.retry(policy)).pipe(Effect.orDie)" },
      { code: "const tapped = load(id).pipe(Effect.tap(() => Effect.log('loaded')))" },
      { code: "const each = Effect.forEach(items, (item) => {\n  return save(item)\n})" },
      { code: "const plain = load(id).pipe(Effect.catch(recover))" }
    ],
    invalid: [
      {
        code: "const plan = loadUser(id).pipe(\n  Effect.flatMap((user) => planFor(user).pipe(Effect.map(summarize)))\n)",
        errors: 2,
        example: true
      },
      { code: "const nested = pipe(a, (x) => x.pipe(f))", errors: 1 },
      {
        code: "const stepped = load(id).pipe(\n  Effect.andThen((row) => {\n    const value = decode(row)\n    return save(value)\n  })\n)",
        errors: 1
      },
      { code: "const flat = load(id).pipe(Effect.map((row) => Effect.flatMap(row, save)))", errors: 1 }
    ]
  },
  "no-loose-helpers": {
    valid: [
      {
        code: "export class Pins extends Context.Service<Pins, { readonly roots: () => Effect.Effect<Roots> }>()('Pins') {}\nexport const layer = Layer.succeed(Pins, { roots: () => Pinned.roots(pins) })",
        example: true
      },
      { code: "const a = () => 1\nconst b = () => 2\nfunction c() { return 3 }\nconst d = Effect.fn(function* () {})" },
      { code: "export const a = () => 1\nexport function b() { return 2 }\nconst limit = 3\nconst c = () => 4, d = 5" },
      {
        code: "const a = () => 1\nconst b = () => 2\nconst c = () => 3",
        options: { maxLoose: 3 }
      }
    ],
    invalid: [
      {
        code: "const rootsOf = (pins: Pins) => pins.filter(isRoot)\nexport class Supervisor extends Context.Service<Supervisor, Shape>()('Supervisor') {}",
        errors: 1,
        example: true
      },
      {
        code: "const a = () => 1\nconst b = () => 2\nfunction c() { return 3 }\nconst d = Effect.fnUntraced(function* () {})\nconst e = function () {}",
        errors: 5
      },
      { code: "const a = () => 1\nconst b = () => 2", options: { maxLoose: 1 }, errors: 2 }
    ]
  },
  "no-wrapper-lambda": {
    valid: [
      { code: "const views = Array.map(users, toView)", example: true },
      { code: "const views = users.map((user) => user.view)" },
      { code: "const named = users.map((user) => format(user, 'long'))" },
      { code: "const swapped = pairs.map((a, b) => pair(b, a))" },
      { code: "const own = users.map((user) => user.toView())" },
      { code: "const method = users.map((user) => this.render(user))" },
      { code: "const typed = users.map((user: User) => toView(user))" },
      { code: "const loaded = users.map(async (user) => load(user))" },
      { code: "const optional = users.map((user) => maybe?.(user))" },
      { code: "const self = fns.map((f) => f(f))" },
      { code: "const nothing = later(() => run())" },
      { code: "const shaped = users.map(({ id }) => load(id))" },
      { code: "const computed = users.map((user) => Views[kind](user))" },
      { code: "const lower = users.map((user) => views.render(user))" },
      { code: "const kept = (user) => toView(user)" },
      { code: "const curried = users.map((user) => make()(user))" }
    ],
    invalid: [
      { code: "const views = Array.map(users, (user) => toView(user))", errors: 1, example: true },
      { code: "const names = users.pipe(Effect.map((user) => Option.some(user)))", errors: 1 },
      { code: "const sums = pairs.map((a, b) => add(a, b))", errors: 1 }
    ]
  },
  "no-non-null-assertion": {
    valid: [
      { code: "const spec = Option.fromNullishOr(specs[name])", example: true },
      { code: "const ready = !loading" }
    ],
    invalid: [
      { code: "const spec = specs[name]!", errors: 1, example: true },
      { code: "const port = server.address()!.port", errors: 1 }
    ]
  },
  "no-else-after-return": {
    valid: [
      {
        code: "const greet = (user) => {\n  if (!user) return 'hello guest'\n\n  return `hello ${user.name}`\n}",
        example: true
      },
      { code: "if (ready) start()\nelse wait()" },
      { code: "if (ready) { log(); start() } else { wait() }" },
      { code: "if (ready) { log() }" }
    ],
    invalid: [
      {
        code: "const greet = (user) => {\n  if (!user) {\n    return 'hello guest'\n  } else {\n    return `hello ${user.name}`\n  }\n}",
        errors: 1,
        example: true
      },
      { code: "const check = (x) => { if (!x) throw new Error('missing'); else use(x) }", errors: 1 },
      {
        code: "const first = (xs) => { if (xs.length === 0) return undefined; else if (xs.length === 1) return xs[0] }",
        errors: 1
      }
    ]
  },
  "no-else-if-chain": {
    valid: [
      {
        code: "const label = (minutes) => {\n  if (minutes > 0) return 'late'\n\n  if (minutes < 0) return 'early'\n\n  return 'on time'\n}",
        example: true
      },
      { code: "if (ready) start()\nelse wait()" }
    ],
    invalid: [
      {
        code: "if (minutes > 0) {\n  show('late')\n} else if (minutes < 0) {\n  show('early')\n} else {\n  show('on time')\n}",
        errors: 1,
        example: true
      },
      { code: "if (a) one()\nelse if (b) two()\nelse if (c) three()", errors: 1 }
    ]
  },
  "no-mixed-logical-ternary": {
    valid: [
      { code: "const canEdit = isOwner && isActive\nconst mode = canEdit ? 'edit' : 'view'", example: true },
      { code: "const ok = a && b && c" },
      { code: "const name = user?.name ?? fallback" },
      { code: "const size = big ? 10 : 1" }
    ],
    invalid: [
      { code: "const mode = isOwner && isActive ? 'edit' : 'view'", errors: 1, example: true },
      { code: "const show = admin || owner && active", errors: 1 },
      { code: "const label = ready ? name || 'unnamed' : 'loading'", errors: 1 },
      { code: "const label = ready ? 'ready' : (name ?? 'unnamed')", errors: 1 },
      { code: "const show = (admin || owner) && active", errors: 1 }
    ]
  },
  "max-positional-params": {
    valid: [
      {
        code: "const transfer = ({ from, to, amount }: Transfer) => ledger.move({ from, to, amount })",
        example: true
      },
      { code: "const total = items.reduce((sum, item, index, all) => sum + item, 0)" },
      { code: "const label = (name: string, count: number) => `${name}: ${count}`" },
      { code: "const add = (a, b) => a + b" },
      { code: "const save = Effect.fn('save')(function* (user: User, at: Instant) { yield* store(user, at) })" },
      { code: "const pick = (a, b, c) => a", options: { max: 3 } },
      { code: "const now = () => clock.now()" },
      { code: "const later = run(0, (a, b, c) => a)" },
      { code: "type Callback = (a: string, b: string, c: string) => void" },
      { code: "const label = (name: string = 'x', count?: number) => name" }
    ],
    invalid: [
      {
        code: "const transfer = (payer: Account, payee: Account) => ledger.move(payer, payee)",
        errors: 1,
        example: true
      },
      { code: "function move(from, to, steps) { return [from, to, steps] }", errors: 1 },
      { code: "const save = Effect.fn('save')(function* (a: A, b: B, c: C) { yield* store(a, b, c) })", errors: 1 },
      { code: "const save = Effect.fnUntraced(function* (a: A, b: B, c: C) { yield* store(a, b, c) })", errors: 1 },
      { code: "type Ledger = { readonly move: (from: Id, to: Id) => Effect.Effect<void> }", errors: 1 },
      { code: "type Ledger = { move(from: Id, amount: Money, to: Id): void }", errors: 1 },
      { code: "const range = (start: number = 0, end: number = 10) => [start, end]", errors: 1 }
    ]
  },
  "no-vague-names": {
    valid: [
      { code: "const unpaidInvoices = invoices.filter(isUnpaid)", example: true },
      { code: "const { data } = response" },
      { code: "function load(invoiceId) { return invoiceId }" },
      { code: "const result = run()", options: { names: ["stuff"] } }
    ],
    invalid: [
      { code: "const result = invoices.filter(isUnpaid)", errors: 1, example: true },
      { code: "const save = (data) => store(data)", errors: 1 },
      { code: "function local(here = 1) { return here }", errors: 2 },
      { code: "const stuff = 1", options: { names: ["stuff"] }, errors: 1 }
    ]
  },
  "no-array-filter-map": {
    valid: [
      {
        code: "const names = Array.filterMap(users, (user) => (user.active ? Option.some(user.name) : Option.none()))",
        example: true
      },
      { code: "const names = users.flatMap((user) => (user.active ? [user.name] : []))" },
      { code: "const names = users.values().filter(isActive).map(toName).toArray()" },
      { code: "const names = Iterator.from(users).map(toName).filter(Boolean).toArray()" },
      { code: "const names = users.filter(isActive).filter(isAdult)" },
      { code: "const names = users.map(toName)" }
    ],
    invalid: [
      { code: "const names = users.filter((user) => user.active).map((user) => user.name)", errors: 1, example: true },
      { code: "const names = users.map(toName).filter(Boolean)", errors: 1 },
      { code: "const names = load().filter(isActive).map(toName)", errors: 1 }
    ]
  },
  "no-reflect": {
    valid: [
      { code: "const name = user.name\nconst saved = save(user)", example: true },
      { code: "const keys = Object.keys(user)" }
    ],
    invalid: [
      { code: "const name = Reflect.get(user, key)", errors: 1, example: true },
      { code: "const saved = Reflect.apply(save, undefined, [user])", errors: 1 },
      { code: "Reflect.set(user, 'name', 'Ada')", errors: 1 }
    ]
  },
  "no-runtime-typeof": {
    valid: [
      { code: "const id = Schema.decodeUnknownSync(UserId)(raw)", example: true },
      { code: "const isUser = (u: unknown): u is User => typeof u === 'object' && u !== null" },
      { code: "const Port = Schema.declare((u) => typeof u === 'number')" },
      { code: "const hasWindow = typeof window !== 'undefined'" },
      { code: "const missing = 'undefined' === typeof document" },
      { code: "type Config = typeof config" },
      { code: "const off = !ready" }
    ],
    invalid: [
      { code: "const label = typeof id === 'string' ? id : String(id)", errors: 1, example: true },
      { code: "const kind = typeof value", errors: 1 },
      { code: "const big = typeof n > 'm'", errors: 1 }
    ]
  },
  "no-object-type": {
    valid: [
      { code: "const User = Schema.Struct({ name: Schema.String })\ntype User = typeof User.Type", example: true },
      { code: "const keys = <T extends object>(value: T) => Object.keys(value)" },
      { code: "const pick = <T extends {}>(value: T) => value" },
      { code: "type Size = 'sm' | 'lg' | (string & {})" },
      { code: "type Point = { readonly x: number }" },
      { code: "type Outcome = Data.TaggedEnum<{ Pending: {}; Succeeded: { readonly value: number } }>" },
      { code: "type Props = Record<string, never>" },
      { code: "const keyOf = <T extends Record<string, object>>(value: T) => value" },
      {
        code: "const field = (node: object | undefined, key: string) => node",
        filename: "/repo/tooling/lint/kit/Ast.ts",
        options: { edges: ["tooling/lint/kit/**"] }
      }
    ],
    invalid: [
      { code: "const save = (user: object) => store(user)", errors: 1, example: true },
      { code: "type Settings = Record<string, {}>", errors: 1 },
      { code: "type Lookup = { [key: string]: object }", errors: 1 },
      { code: "const empty: {} = load()", errors: 1 },
      { code: "type Props = {}", errors: 1 },
      { code: "type Wrapper = { readonly inner: {} }", errors: 1 },
      { code: "interface Wrapper { readonly inner: {} }", errors: 1 },
      { code: "type Settings = Record<string, { readonly theme: {} }>", errors: 1 },
      {
        code: "const field = (node: object | undefined, key: string) => node",
        filename: "/repo/src/users.ts",
        options: { edges: ["tooling/lint/kit/**"] },
        errors: 1
      }
    ]
  },
  "no-module-mocking": {
    valid: [
      {
        code: "it.effect('saves', () => save(user).pipe(Effect.provide(Users.layerTest)))",
        filename: "/repo/src/users.test.ts",
        example: true
      },
      { code: "const fn = vi.fn()", filename: "/repo/src/users.test.ts" },
      { code: "const spy = mock(() => 1)", filename: "/repo/src/users.test.ts" }
    ],
    invalid: [
      { code: "vi.mock('./users')", filename: "/repo/src/users.test.ts", errors: 1, example: true },
      { code: "jest.mock('./users')", filename: "/repo/src/users.test.ts", errors: 1 },
      { code: "mock.module('./users', () => ({ load }))", filename: "/repo/src/users.test.ts", errors: 1 },
      { code: "vi.doMock('./users')", filename: "/repo/src/users.test.ts", errors: 1 }
    ]
  },
  "no-in-guard": {
    valid: [
      {
        code: "const port = Match.tagsExhaustive({ Tcp: (address) => address.port, Unix: () => Option.none() })(address)",
        example: true
      },
      { code: "const isServer = (u: unknown): u is Server => Predicate.isObject(u) && 'port' in u" },
      { code: "const Port = Schema.declare((u) => typeof u === 'object' && u !== null && 'port' in u)" },
      { code: "const has = Predicate.hasProperty(u, 'port')" },
      { code: "for (const key in record) use(key)" }
    ],
    invalid: [
      {
        code: "const port = 'port' in server.address ? server.address.port : 0",
        errors: 1,
        example: true
      },
      { code: "if ('error' in result) fail(result.error)", errors: 1 },
      { code: "const check = (u: unknown) => 'id' in u", errors: 1 }
    ]
  },
  "no-get-or-throw": {
    valid: [
      {
        code: "const name = Option.match(found, { onNone: () => 'guest', onSome: (user) => user.name })",
        example: true
      },
      { code: "const name = Option.getOrElse(found, () => 'guest')" }
    ],
    invalid: [
      { code: "const user = Option.getOrThrow(found)", errors: 1, example: true },
      { code: "const user = load().getOrThrow()", errors: 1 },
      { code: "const value = Result.getOrThrowWith(result, toError)", errors: 1 }
    ]
  },
  "no-cached-failure": {
    valid: [{ code: "const keys = Effect.cachedWithTTL(loadKeys, '10 minutes')", example: true }],
    invalid: [{ code: "const keys = Effect.cached(loadKeys)", errors: 1, example: true }]
  },
  "no-unstable-import": {
    valid: [{ code: "import { HttpRouter } from 'effect/http'", example: true }],
    invalid: [
      { code: "import { HttpRouter } from 'effect/unstable/http'", errors: 1, example: true },
      { code: "export * from '@effect/platform/unstable'", errors: 1 },
      { code: "const m = await import('effect/unstable/cli')", errors: 1 }
    ]
  },
  "transports-from-contract": {
    valid: [
      { code: "export const Rename = Action.command('Rename', { payload: RenameInput })", example: true },
      { code: "const group = RpcGroup.make(...procedures)", filename: "/repo/src/framework/Action.ts" },
      {
        code: "const api = HttpApi.make('api')",
        filename: "/repo/src/contract/Contract.ts",
        options: { owners: ["src/contract/Contract.ts"] }
      },
      { code: "const tool = factory().make('x')", filename: "/repo/src/features/tools.ts" },
      { code: "const handler = Rpc.handler", filename: "/repo/src/features/tools.ts" }
    ],
    invalid: [
      {
        code: "const Rename = Rpc.make('Rename', { payload: RenameInput })",
        filename: "/repo/src/features/rename.ts",
        errors: 1,
        example: true
      },
      { code: "const tool = Tool.make('rename')", filename: "/repo/src/features/tools.ts", errors: 1 },
      { code: "const api = HttpApiGroup.make('users')", filename: "/repo/src/users.ts", errors: 1 }
    ]
  }
}
