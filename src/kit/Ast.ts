import { Predicate } from "effect"

export type Position = { readonly line: number; readonly column: number }

export type Loc = { readonly start: Position; readonly end: Position }

export type Node = {
  readonly type: string
  readonly range: [number, number]
  readonly loc: Loc
  readonly parent?: Node | null
}

export type MemberParts = { readonly object: string; readonly property: string }

export const isNode = (value: unknown): value is Node =>
  Predicate.hasProperty(value, "type") && Predicate.isString(value.type)

export const field = (node: unknown, key: string): unknown => (Predicate.hasProperty(node, key) ? node[key] : undefined)

export const nodeAt = (node: unknown, key: string): Node | undefined => {
  const value = field(node, key)

  return isNode(value) ? value : undefined
}

export const nodesAt = (node: unknown, key: string): ReadonlyArray<Node> => {
  const value = field(node, key)

  return Array.isArray(value) ? value.filter(isNode) : []
}

export const stringAt = (node: unknown, key: string): string | undefined => {
  const value = field(node, key)

  return Predicate.isString(value) ? value : undefined
}

export const textAt = (node: unknown, key: string): string => stringAt(node, key) ?? ""

export const typeOf = (node: unknown): string => textAt(node, "type")

export const nameOf = (node: unknown): string | undefined => stringAt(node, "name")

export const keyName = (node: unknown): string | undefined => nameOf(node) ?? stringAt(node, "value")

const propertyName = (member: unknown): string => {
  const property = field(member, "property")

  if (field(member, "computed") === true) return textAt(property, "value")

  return textAt(property, "name")
}

export const memberParts = (node: unknown): MemberParts => ({
  object: textAt(field(node, "object"), "name"),
  property: propertyName(node)
})

export type Members = { readonly object: string; readonly properties: ReadonlyArray<string> }

export const isMember = (node: unknown, members: Members): boolean => {
  if (typeOf(node) !== "MemberExpression") return false
  const parts = memberParts(node)

  return parts.object === members.object && members.properties.includes(parts.property)
}

export const isCallOf = (node: unknown, members: Members): boolean =>
  typeOf(node) === "CallExpression" && isMember(field(node, "callee"), members)

export const functionTypes: ReadonlyArray<string> = [
  "FunctionDeclaration",
  "FunctionExpression",
  "ArrowFunctionExpression"
]

export const isFunction = (node: unknown): boolean => functionTypes.includes(typeOf(node))

export const isTypeGuard = (node: unknown): boolean =>
  isFunction(node) && typeOf(field(field(node, "returnType"), "typeAnnotation")) === "TSTypePredicate"

export const ancestors = (node: Node): ReadonlyArray<Node> => {
  const parent = node.parent

  if (!isNode(parent)) return []

  return [parent, ...ancestors(parent)]
}

const definitionModules: ReadonlyArray<string> = ["Schema", "Predicate"]

const isDefinitionCall = (node: Node): boolean =>
  node.type === "CallExpression" && definitionModules.includes(memberParts(field(node, "callee")).object)

export const insideDefinition = (node: Node): boolean =>
  ancestors(node).some((outer) => isTypeGuard(outer) || isDefinitionCall(outer))

export const firstArgument = (node: unknown): Node | undefined => nodesAt(node, "arguments")[0]

export const isSingleLine = (node: Node): boolean => node.loc.start.line === node.loc.end.line

export const isModuleName = (name: string): boolean => /^[A-Z]/.test(name)

export const isArgument = (node: Node): boolean => nodesAt(node.parent, "arguments").includes(node)

export const returnedExpression = (fn: unknown): Node | undefined => {
  const body = nodeAt(fn, "body")

  if (typeOf(body) !== "BlockStatement") return body
  const statements = nodesAt(body, "body")

  if (statements.length !== 1) return undefined

  return typeOf(statements[0]) === "ReturnStatement" ? nodeAt(statements[0], "argument") : undefined
}

const identifierName = (node: Node): string => (typeOf(node) === "Identifier" ? textAt(node, "name") : "")

export const identifierNames = (nodes: ReadonlyArray<Node>): ReadonlyArray<string> => nodes.map(identifierName)

export const forwardsParams = (params: ReadonlyArray<Node>, call: unknown): boolean => {
  const forwarded = identifierNames(nodesAt(call, "arguments"))

  return forwarded.length === params.length && identifierNames(params).every((name, index) => name === forwarded[index])
}
