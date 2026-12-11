const globToken = /\*\*\/|\*\*|\*|\?|[.+^${}()|[\]\\]/g

const tokenPattern = (token: string): string => {
  if (token === "**/") return "(?:.*/)?"

  if (token === "**") return ".*"

  if (token === "*") return "[^/]*"

  if (token === "?") return "[^/]"

  return `\\${token}`
}

const isAnchored = (glob: string): boolean => glob.startsWith("/") || glob.startsWith("**/")

const anchored = (glob: string): string => (isAnchored(glob) ? glob : `**/${glob}`)

export const globPattern = (glob: string): RegExp => new RegExp(`^${anchored(glob).replace(globToken, tokenPattern)}$`)

export const posix = (file: string): string => file.replaceAll("\\", "/")

export const matchesAny = (file: string, globs: ReadonlyArray<string>): boolean =>
  globs.some((glob) => globPattern(glob).test(posix(file)))
