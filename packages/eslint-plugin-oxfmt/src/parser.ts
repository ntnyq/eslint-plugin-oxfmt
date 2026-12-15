import * as eslintParserPlain from 'eslint-parser-plain'
import type { Linter } from 'eslint'

/**
 * Re-export `eslint-parser-plain` as an ESLint parser that wraps the entire
 * file in an empty Program node for formatting.
 */
const parserPlain: Linter.Parser = eslintParserPlain

export { parserPlain }
