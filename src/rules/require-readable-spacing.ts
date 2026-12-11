import type { ESTree, SourceCode } from "@oxlint/plugins"
import { adoptRule } from "../kit/Rule.ts"
import createPaddingLineRule from "../vendor/eslint-stylistic/padding-line-between-statements.ts"
import type {
  NodeTestObject,
  PolicyStatementOption
} from "../vendor/eslint-stylistic/padding-line-between-statements.ts"

const isSinglelineBinding = (node: ESTree.Node): boolean => {
  const declaration = node.type === "ExportNamedDeclaration" ? node.declaration : node

  return declaration?.type === "VariableDeclaration" && node.loc.start.line === node.loc.end.line
}

const hasLeadingComment = (node: ESTree.Node, sourceCode: SourceCode): boolean => {
  const previousLine = sourceCode.getTokenBefore(node)?.loc.end.line

  return sourceCode.getCommentsBefore(node).some((comment) => comment.loc.start.line !== previousLine)
}

const singlelineBinding: NodeTestObject = { test: (node) => isSinglelineBinding(node) }

const undocumentedSinglelineBinding: NodeTestObject = {
  test: (node, sourceCode) => isSinglelineBinding(node) && !hasLeadingComment(node, sourceCode)
}

const multilineBindings: PolicyStatementOption = [
  "multiline-const",
  "multiline-let",
  "multiline-var",
  "multiline-using"
]

const declarations: PolicyStatementOption = ["function", "class", "interface", "type"]

const overloads = ':matches(TSDeclareFunction, ExportNamedDeclaration[declaration.type="TSDeclareFunction"])'

const overloadOrImplementation =
  ':matches(TSDeclareFunction, FunctionDeclaration, ExportNamedDeclaration[declaration.type="TSDeclareFunction"], ExportNamedDeclaration[declaration.type="FunctionDeclaration"])'

const padding = createPaddingLineRule(
  [
    { blankLine: "always", prev: "import", next: "*" },
    { blankLine: "always", prev: "*", next: { selector: "Program > :not(ImportDeclaration)" } },
    { blankLine: "always", prev: { selector: "Program > :not(ImportDeclaration)" }, next: "*" },
    { blankLine: "always", prev: "*", next: declarations },
    { blankLine: "always", prev: declarations, next: "*" },
    { blankLine: "always", prev: "*", next: multilineBindings },
    { blankLine: "always", prev: multilineBindings, next: "*" },
    { blankLine: "always", prev: "*", next: ["return", "if", "switch", "try", "for", "while", "do"] },
    { blankLine: "always", prev: "block-like", next: "*" },
    { blankLine: "any", prev: "import", next: "import" },
    { blankLine: "any", prev: "singleline-binding", next: "undocumented-singleline-binding" },
    { blankLine: "any", prev: { selector: overloads }, next: { selector: overloadOrImplementation } }
  ],
  {
    "singleline-binding": singlelineBinding,
    "undocumented-singleline-binding": undocumentedSinglelineBinding
  }
)

export const requireReadableSpacing = adoptRule({
  name: "require-readable-spacing",
  rule: padding,
  found: {
    expectedBlankLine: "Found a statement with no blank line before it.",
    unexpectedBlankLine: "Found a blank line where the statements belong together."
  },
  docs: {
    summary:
      "A blank line separates top-level declarations, multiline bindings, control flow, returns and the statement after a block; short single-line bindings, imports and overloads stay grouped.",
    why: "a wall of statements hides where one step ends and the next begins, so a reader has to parse every line to find the flow; blank lines in fixed places make the steps visible at a glance and leave no spacing for reviewers to argue over.",
    fix: "run `oxlint --fix`, which inserts the blank lines; e.g. a blank line before `return total` and after the `if` block above it.",
    origin:
      "Shane via effect.md (readable spacing is required); the rule is dmmulroy/anti-slop's require-readable-spacing (MIT) on the padding engine vendored from ESLint Stylistic (MIT)."
  }
})
