// @ts-check

import { matcher as createMatcher } from 'esmatch/matcher'

/**
 * Maximum number of compiled matchers retained in the worker cache.
 * @type {number}
 */
const MAX_CACHE_SIZE = 200

/**
 * Compiled oxfmt globs keyed by their ordered pattern list.
 * @type {Map<string, import('esmatch/matcher').Matcher>}
 */
const globMatcherCache = new Map()

/**
 * Get or create a cached matcher for oxfmt overrides and associations.
 * @param {string[]} patterns - Glob patterns.
 * @returns {import('esmatch/matcher').Matcher} Compiled matcher.
 * @throws {Error} If a pattern contains invalid glob syntax.
 */
export function getCachedOxfmtGlobMatcher(patterns) {
  const key = patterns.join('\0')
  const cached = globMatcherCache.get(key)

  if (cached) {
    return cached
  }

  /**
   * Apply negation to each normalized glob before combining matches.
   * @type {import('esmatch/matcher').MatchOptions}
   */
  const matcherOptions = {
    dot: true,
    literalBrackets: false,
    noext: true,
    posix: true,
    preserveMultipleSlashes: true,
    strictBrackets: true,
  }

  const matchers = patterns.map(pattern => {
    try {
      return createMatcher(normalizeOxfmtGlob(pattern), matcherOptions)
    } catch (error) {
      const details = error instanceof Error ? `: ${error.message}` : ''

      throw new Error(`Invalid glob pattern \`${pattern}\`${details}`, {
        cause: error,
      })
    }
  })

  /** @type {import('esmatch/matcher').Matcher} */
  const matcher = path => matchers.some(matches => matches(path))

  setCacheEntry(globMatcherCache, key, matcher)

  return matcher
}

/**
 * Normalize oxc_config's recursive basename globs and fast_glob brace syntax.
 * Braces enumerate alternatives, including a single literal `1..3` alternative;
 * parentheses and quotes have no special meaning in upstream globs.
 * @param {string} pattern - User-written glob.
 * @returns {string} Pattern using equivalent esmatch syntax.
 */
function normalizeOxfmtGlob(pattern) {
  const relativePattern = pattern.startsWith('./')
    ? pattern.slice(2)
    : pattern.includes('/')
      ? pattern
      : `**/${pattern}`
  /**
   * Save the prefix of each open group until a comma identifies alternatives.
   * @type {{prefix: string, hasComma: boolean}[]}
   */
  const braces = []
  let normalized = ''
  let inClass = false

  for (let index = 0; index < relativePattern.length; index++) {
    const character = relativePattern[index]

    if (character === '\\') {
      normalized += character + (relativePattern[++index] ?? '')
    } else if (character === '[' && !inClass) {
      inClass = true
      normalized += character
    } else if (character === ']' && inClass) {
      inClass = false
      normalized += character
    } else if (inClass) {
      normalized += character
    } else if (character === '{') {
      braces.push({ hasComma: false, prefix: normalized })
      normalized = ''
    } else if (character === '}') {
      const brace = braces.pop()

      if (!brace) {
        throw new SyntaxError('Missing opening: "{"')
      }

      normalized =
        brace.prefix + (brace.hasComma ? `{${normalized}}` : normalized)
    } else if (character === ',' && braces.length > 0) {
      braces[braces.length - 1].hasComma = true
      normalized += character
    } else if (
      character === '*' &&
      braces.length > 0 &&
      relativePattern[index + 1] === '*' &&
      [',', '{', '/'].includes(relativePattern[index - 1]) &&
      [',', '}'].includes(relativePattern[index + 2])
    ) {
      // A standalone ** ending a brace branch matches one segment in oxfmt.
      // Collapse it before expansion can turn it into a recursive globstar.
      normalized += '*'
      index++
    } else if (character === '.' && braces.length > 0) {
      // Keep dots literal when esmatch expands brace alternatives.
      normalized += '[.]'
    } else if ('()|"'.includes(character)) {
      normalized += `\\${character}`
    } else {
      normalized += character
    }
  }

  if (braces.length > 0) {
    throw new SyntaxError('Missing closing: "}"')
  }

  // oxfmt requires a descendant after /**. esmatch allows ** to match zero
  // segments, so require a final filename while preserving recursive matching.
  return normalized.endsWith('/**') ? `${normalized}/*` : normalized
}

/**
 * Store a value in a FIFO cache map with a bounded size.
 * @template T Cache value type.
 * @param {Map<string, T>} cache - Cache map.
 * @param {string} key - Cache key.
 * @param {T} value - Value to store.
 */
function setCacheEntry(cache, key, value) {
  cache.set(key, value)

  if (cache.size > MAX_CACHE_SIZE) {
    const oldestKey = cache.keys().next().value

    if (oldestKey != null) {
      cache.delete(oldestKey)
    }
  }
}
