import { readFile } from 'node:fs/promises'
import ignore from 'ignore'
import { cachePromise, getCacheValue, setCacheValue } from './cache'
import { isPathOutsideBase, toRelativePosixPath } from './path'
import type { Ignore } from 'ignore'

/**
 * Cache compiled groups of ignore files that share a matching base.
 */
const ignoreMatcherCache = new Map<string, Promise<Ignore | undefined>>()

/**
 * Cache compiled config patterns independently of ignore file discovery.
 */
const configIgnoreMatcherCache = new Map<string, Ignore>()

/**
 * Ignore files whose patterns share a single matching directory.
 */
interface IgnoreFileEntry {
  /**
   * Directory from which the target path is made relative.
   */
  baseDir: string
  /**
   * Absolute ignore file paths in increasing order of precedence.
   */
  paths: string[]
}

/**
 * Loaded ignore matcher with its path matching base.
 */
interface LoadedIgnoreMatcher {
  /**
   * Directory used to compute relative paths before matching.
   */
  baseDir: string
  /**
   * Compiled ignore matcher.
   */
  matcher: Ignore
}

/**
 * Match `ignorePatterns` from config with support for negated patterns.
 *
 * @param filepath - Absolute file path.
 * @param configDir - Resolved config directory.
 * @param patterns - Config ignore patterns.
 * @param useCache - Whether to reuse compiled pattern matchers.
 * @returns True when patterns mark the file as ignored.
 */
export function matchConfigIgnorePatterns(
  filepath: string,
  configDir: string,
  patterns: string[],
  useCache: boolean,
) {
  if (patterns.length === 0) {
    return false
  }

  const relativeFile = toRelativePosixPath(configDir, filepath)

  if (isPathOutsideBase(relativeFile)) {
    return false
  }

  if (!useCache) {
    return ignore({ ignorecase: false })
      .add(patterns.flatMap(expandIgnorePattern))
      .ignores(relativeFile)
  }

  const cacheKey = `${configDir}::${JSON.stringify(patterns)}`
  const cachedMatcher = getCacheValue(configIgnoreMatcherCache, cacheKey)

  if (cachedMatcher) {
    return cachedMatcher.ignores(relativeFile)
  }

  const matcher = ignore({ ignorecase: false }).add(
    patterns.flatMap(expandIgnorePattern),
  )

  setCacheValue(configIgnoreMatcherCache, cacheKey, matcher)

  return matcher.ignores(relativeFile)
}

/**
 * Evaluate ignore files in order, allowing later rules to undo earlier matches.
 *
 * @param filepath - Absolute target path.
 * @param ignoreFileEntries - Groups of rules in increasing precedence order.
 * @param useCache - Whether to reuse compiled matchers.
 * @param options - Controls for explicit ignore files and Git traversal.
 * @param options.required - Fail on missing files. Defaults to false.
 * @param options.stopAtIgnoredDirectory - Skip rules inside an excluded directory.
 * Defaults to false.
 * @returns Path of the winning ignore file, or undefined when the target is included.
 */
export async function matchIgnoreFileChain(
  filepath: string,
  ignoreFileEntries: IgnoreFileEntry[],
  useCache: boolean,
  { required = false, stopAtIgnoredDirectory = false } = {},
): Promise<string | undefined> {
  const matcherEntries: LoadedIgnoreMatcher[] = []

  for (const { baseDir, paths } of ignoreFileEntries) {
    if (
      stopAtIgnoredDirectory &&
      matchLoadedIgnoreMatchers(baseDir, matcherEntries, true)
    ) {
      break
    }

    const matcher = await loadIgnoreMatcher(paths, useCache, required)

    if (matcher) {
      matcherEntries.push({ baseDir, matcher })
    }
  }

  return matchLoadedIgnoreMatchers(filepath, matcherEntries)
}

/**
 * Validate config ignore patterns using oxfmt's path and glob constraints.
 *
 * @param patterns - Config ignore patterns.
 * @throws When patterns are malformed or contain a parent-directory path segment.
 */
export function validateConfigIgnorePatterns(
  patterns: unknown,
): asserts patterns is string[] {
  const typeError = 'Invalid ignorePatterns: expected an array of strings.'

  if (!Array.isArray(patterns)) {
    throw new TypeError(typeError)
  }

  for (const pattern of patterns) {
    if (typeof pattern !== 'string') {
      throw new TypeError(typeError)
    }

    const pathPart = pattern.startsWith('!') ? pattern.slice(1) : pattern
    const normalizedPathPart = pathPart.endsWith(String.raw`\ `)
      ? pathPart
      : pathPart.trimEnd()

    if (/(?:^|\/)\.\.(?:\/|$)/u.test(normalizedPathPart)) {
      throw new Error(
        `Invalid pattern \`${pattern}\` in \`ignorePatterns\`: \`..\` is not supported, patterns are resolved within the config file's directory`,
      )
    }

    if (!pattern.startsWith('#') && !isValidIgnoreGlob(normalizedPathPart)) {
      throw new Error(
        `Failed to add ignore pattern \`${pattern}\` from \`ignorePatterns\``,
      )
    }
  }
}

/**
 * Expand globset alternatives in place so ignore retains rule precedence.
 * A slash anywhere in the original glob anchors every branch to the base.
 */
function expandIgnorePattern(pattern: string): string[] {
  if (!pattern.includes('{') || pattern.startsWith('#')) {
    return [pattern]
  }

  const negate = pattern.startsWith('!') ? '!' : ''
  const body = pattern.slice(negate.length)
  const chars = [...body]
  const stack: { alternatives: string[]; prefixes: string[] }[] = []
  let current = ['']
  let start = 0

  const valid = isValidIgnoreGlob(body, (char, index) => {
    const literal = chars.slice(start, index).join('')

    start = index + 1
    current = current.map(value => value + literal)

    if (char === '{') {
      stack.push({ alternatives: [], prefixes: current })
      current = ['']

      return
    }

    const group = stack.at(-1)!

    for (const value of current) {
      if (value) {
        group.alternatives.push(value)
      }
    }

    if (char === ',') {
      current = ['']

      return
    }

    stack.pop()
    const { alternatives, prefixes } = group

    // Bound the Cartesian product of adjacent groups before allocating it.
    if (prefixes.length * alternatives.length > 10_000) {
      throw new RangeError('Too many alternatives in ignore pattern')
    }

    current = alternatives.length
      ? prefixes.flatMap(prefix => alternatives.map(value => prefix + value))
      : prefixes
  })

  if (!valid || !start) {
    return [pattern]
  }

  const suffix = chars.slice(start).join('')
  const anchored = body.replace(/\/$/u, '').includes('/')

  return current.map(prefix => {
    const value = prefix + suffix
    // Only the original leading ! or # has special meaning.
    const anchor =
      anchored && !value.replace(/\/$/u, '').includes('/') ? '/' : ''
    const escape = !anchor && /^[!#]/u.test(value) ? '\\' : ''

    return negate + anchor + escape + value
  })
}

/**
 * Check character ranges while looking for the end of a glob character class.
 *
 * @param chars - Pattern split into Unicode code points.
 * @param cursor - Index immediately after the opening bracket.
 * @returns Closing bracket index, an index at or beyond the end for a literal
 * opening bracket, or -1 for a descending range.
 */
function findIgnoreClassEnd(chars: string[], cursor: number) {
  if (chars[cursor] === '!' || chars[cursor] === '^') {
    cursor++
  }

  // A leading ] is literal. Ranges are ordered by Unicode code point.
  let start = chars[cursor++]

  while (cursor < chars.length && chars[cursor] !== ']') {
    const next = chars[cursor++]

    if (next === '-' && cursor < chars.length && chars[cursor] !== ']') {
      const end = chars[cursor++]

      if (start.codePointAt(0)! > end.codePointAt(0)!) {
        return -1
      }
    } else {
      start = next
    }
  }

  return cursor
}

/**
 * The ignore package treats malformed globs as literals. Check the syntax
 * rejected by oxfmt's globset parser before deciding whether to match.
 *
 * @param pattern - Ignore pattern with any leading negation marker removed.
 * @param onBrace - Visit unescaped delimiters outside character classes.
 * @returns False for unmatched braces, descending ranges, or a dangling escape.
 */
function isValidIgnoreGlob(
  pattern: string,
  onBrace?: (char: string, index: number) => void,
) {
  if (!/[\\{}[]/u.test(pattern)) {
    return true
  }

  // A trailing escaped slash is a directory marker in gitignore syntax.
  const chars = [...(pattern.endsWith('\\/') ? pattern.slice(0, -2) : pattern)]
  let braceDepth = 0
  let allowClasses = true

  for (let index = 0; index < chars.length; index++) {
    const char = chars[index]

    if (char === '\\') {
      index++

      if (index === chars.length) {
        return false
      }
    } else if (char === '{') {
      onBrace?.(char, index)
      braceDepth++
    } else if (char === ',' && braceDepth > 0) {
      onBrace?.(char, index)
    } else if (char === '}') {
      braceDepth--

      if (braceDepth < 0) {
        return false
      }

      onBrace?.(char, index)
    } else if (char === '[' && allowClasses) {
      const end = findIgnoreClassEnd(chars, index + 1)

      if (end === -1) {
        return false
      }

      if (end < chars.length) {
        index = end
      } else {
        // Unclosed [ is literal. Avoid rescanning the suffix for each [.
        allowClasses = false
      }
    }
  }

  return braceDepth === 0
}

/**
 * Mark each rule with its source path so a combined matcher can identify the
 * file responsible for an exclusion.
 *
 * @param paths - Ignore files to read in increasing precedence order.
 * @param useCache - Whether to reuse a matcher for this list and missing-file policy.
 * @param required - Whether missing files should cause the read to fail.
 * @returns Combined matcher, or undefined if all optional files are missing.
 */
function loadIgnoreMatcher(
  paths: string[],
  useCache: boolean,
  required: boolean,
): Promise<Ignore | undefined> {
  const loadTask = async () => {
    let matcher: Ignore | undefined

    for (const path of paths) {
      try {
        const content = await readFile(path, 'utf8')

        matcher ??= ignore({ ignorecase: false })
        // The matcher strips one trailing CR from each marked pattern.
        matcher.add(
          content.split('\n').flatMap(line =>
            expandIgnorePattern(line).map(pattern => ({
              mark: path,
              pattern,
            })),
          ),
        )
      } catch (error) {
        const code = (error as NodeJS.ErrnoException).code

        if (required || (code !== 'ENOENT' && code !== 'ENOTDIR')) {
          throw error
        }
      }
    }

    return matcher
  }

  if (!useCache) {
    return loadTask()
  }

  // Absolute paths cannot collide with JSON arrays for groups or required files.
  const key =
    paths.length === 1 && !required
      ? paths[0]
      : JSON.stringify([paths, required])

  return cachePromise(ignoreMatcherCache, key, loadTask)
}

/**
 * Match a path against loaded ignore matchers in precedence order.
 *
 * @param filepath - Absolute file or directory path to test.
 * @param matcherEntries - Loaded matchers in increasing precedence order.
 * @param isDirectory - Whether the target path is a directory.
 * @returns Source of the winning exclusion.
 */
function matchLoadedIgnoreMatchers(
  filepath: string,
  matcherEntries: LoadedIgnoreMatcher[],
  isDirectory = false,
): string | undefined {
  let ignoredBy: string | undefined

  for (const entry of matcherEntries) {
    let relativeToIgnore = toRelativePosixPath(entry.baseDir, filepath)

    if (!relativeToIgnore || isPathOutsideBase(relativeToIgnore)) {
      continue
    }

    if (isDirectory) {
      relativeToIgnore += '/'
    }

    const result = entry.matcher.test(relativeToIgnore)

    if (result.ignored) {
      ignoredBy = result.rule?.mark
    } else if (result.unignored) {
      ignoredBy = undefined
    }
  }

  return ignoredBy
}
