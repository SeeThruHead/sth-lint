const globToken = /\*\*\/|\*\*|\*|\?|[.+^${}()|[\]\\]/g

const tokenPattern = (token: string): string => {
  if (token === "**/") return "(?:.*/)?"

  if (token === "**") return ".*"

  if (token === "*") return "[^/]*"

  if (token === "?") return "[^/]"

  return `\\${token}`
}

const anchored = (glob: string): string => (glob.startsWith("/") || glob.startsWith("**/") ? glob : `**/${glob}`)

export const globPattern = (glob: string): RegExp => new RegExp(`^${anchored(glob).replace(globToken, tokenPattern)}$`)

export const posix = (file: string): string => file.replaceAll("\\", "/")

export const matchesAny = (file: string, globs: ReadonlyArray<string>): boolean =>
  globs.some((glob) => globPattern(glob).test(posix(file)))
