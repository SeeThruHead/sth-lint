import type { Rule } from "./kit/Rule.ts"
import { configDecodedOnce } from "./rules/config-decoded-once.ts"
import { deterministic } from "./rules/deterministic.ts"
import { noAccumulatorSpread } from "./rules/no-accumulator-spread.ts"
import { noCachedFailure } from "./rules/no-cached-failure.ts"
import { noCasts } from "./rules/no-casts.ts"
import { noComments } from "./rules/no-comments.ts"
import { noFailNew } from "./rules/no-fail-new.ts"
import { noGenWrapper } from "./rules/no-gen-wrapper.ts"
import { noGetOrThrow } from "./rules/no-get-or-throw.ts"
import { noInGuard } from "./rules/no-in-guard.ts"
import { noNonNullAssertion } from "./rules/no-non-null-assertion.ts"
import { noElseAfterReturn } from "./rules/no-else-after-return.ts"
import { noElseIfChain } from "./rules/no-else-if-chain.ts"
import { noMixedLogicalTernary } from "./rules/no-mixed-logical-ternary.ts"
import { maxPositionalParams } from "./rules/max-positional-params.ts"
import { noVagueNames } from "./rules/no-vague-names.ts"
import { noArrayFilterMap } from "./rules/no-array-filter-map.ts"
import { noReflect } from "./rules/no-reflect.ts"
import { noRuntimeTypeof } from "./rules/no-runtime-typeof.ts"
import { noObjectType } from "./rules/no-object-type.ts"
import { noModuleMocking } from "./rules/no-module-mocking.ts"
import { noNestedPipe } from "./rules/no-nested-pipe.ts"
import { noWrapperLambda } from "./rules/no-wrapper-lambda.ts"
import { noLooseHelpers } from "./rules/no-loose-helpers.ts"
import { requireReadableSpacing } from "./rules/require-readable-spacing.ts"
import { noLet } from "./rules/no-let.ts"
import { noLoops } from "./rules/no-loops.ts"
import { noMultilineLogical } from "./rules/no-multiline-logical.ts"
import { noMutation } from "./rules/no-mutation.ts"
import { noNestedIf } from "./rules/no-nested-if.ts"
import { noTagCompare } from "./rules/no-tag-compare.ts"
import { noTagLiteral } from "./rules/no-tag-literal.ts"
import { noUnstableImport } from "./rules/no-unstable-import.ts"
import { runAtEntryOnly } from "./rules/run-at-entry-only.ts"
import { transportsFromContract } from "./rules/transports-from-contract.ts"
import { tryPromise } from "./rules/try-promise.ts"
import { unknownAtEdge } from "./rules/unknown-at-edge.ts"

export const general: ReadonlyArray<Rule> = [
  noLoops,
  noLet,
  noMutation,
  noComments,
  noNestedIf,
  noMultilineLogical,
  noCasts,
  noAccumulatorSpread,
  noInGuard,
  noWrapperLambda,
  noLooseHelpers,
  requireReadableSpacing,
  noNonNullAssertion,
  noElseAfterReturn,
  noElseIfChain,
  noMixedLogicalTernary,
  maxPositionalParams,
  noVagueNames,
  noArrayFilterMap,
  noReflect,
  noRuntimeTypeof,
  noObjectType,
  noModuleMocking
]

export const effect: ReadonlyArray<Rule> = [
  deterministic,
  runAtEntryOnly,
  noGenWrapper,
  noTagCompare,
  noTagLiteral,
  unknownAtEdge,
  tryPromise,
  configDecodedOnce,
  noFailNew,
  noGetOrThrow,
  noNestedPipe,
  noCachedFailure,
  noUnstableImport,
  transportsFromContract
]

export const all: ReadonlyArray<Rule> = [...general, ...effect]
