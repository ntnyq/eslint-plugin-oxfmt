import { Buffer } from 'node:buffer'
import { join } from 'node:path'
import { createSyncFn } from 'synckit'
import { messages, reportDifferences } from '../reporter'
import { oxfmtRuleSchema } from '../schema'
import { workersDir } from '../worker-path'
import type { Rule } from 'eslint'
import type { OxfmtWorkerOptions, WorkerFormatResult } from '../types'

/**
 * Synchronous worker bridge initialized on the first non-virtual file.
 */
let formatViaOxfmt: (
  filename: string,
  sourceText: string,
  options?: OxfmtWorkerOptions,
) => WorkerFormatResult

/**
 * Report oxfmt diagnostics and offer fixes for differences in formatted text.
 */
export const oxfmt: Rule.RuleModule = {
  meta: {
    defaultOptions: [],
    fixable: 'whitespace',
    messages,
    schema: [oxfmtRuleSchema],
    type: 'layout',
    docs: {
      description: 'Format code via oxfmt',
      recommended: true,
      url: 'https://github.com/ntnyq/eslint-plugin-oxfmt',
    },
  },
  /**
   * Register a single formatting pass on the parser's root node.
   *
   * @param context - ESLint context for the current file and rule options.
   * @returns A root listener, or no listeners for processor-extracted fragments.
   *
   * @example
   *
   * ```typescript
   * import { rules } from 'eslint-plugin-oxfmt'
   * import type { Rule } from 'eslint'
   *
   * // Delegate formatting to oxfmt except for generated TypeScript files.
   * const rule: Rule.RuleModule = {
   *   ...rules.oxfmt,
   *   create(context) {
   *     if (context.filename.endsWith('.generated.ts')) return {}
   *     return rules.oxfmt.create(context)
   *   },
   * }
   * ```
   */
  create(context) {
    // Skip processor-extracted virtual files.
    // When ESLint processors (e.g. angular-eslint's processInlineTemplates)
    // extract parts of a file, context.filename is a virtual path while
    // context.physicalFilename is the real on-disk path.
    // Since oxfmt already formats inline templates as part of the parent
    // file, formatting the extracted fragment separately would produce
    // conflicting results (ping-pong).
    const physicalFilename = context.physicalFilename ?? context.filename

    if (context.filename !== physicalFilename) {
      return {}
    }

    if (!formatViaOxfmt) {
      formatViaOxfmt = createSyncFn(join(workersDir, 'oxfmt.mjs'))
    }

    const sourceText = context.sourceCode.text

    return {
      [context.sourceCode.ast.type || 'Program']() {
        try {
          const formatResult = formatViaOxfmt(context.filename, sourceText, {
            ...context.options?.[0],
            cwd: context.cwd,
          })

          if (formatResult.ignored) {
            return
          }

          if (formatResult.errors?.length) {
            // Oxfmt labels use UTF-8 bytes; ESLint locations use UTF-16 indices.
            const sourceBytes = Buffer.from(sourceText)

            for (const error of formatResult.errors) {
              const label = error.labels?.[0]

              if (label) {
                const start = context.sourceCode.getLocFromIndex(
                  sourceBytes.toString('utf8', 0, label.start).length,
                )
                const end = context.sourceCode.getLocFromIndex(
                  sourceBytes.toString('utf8', 0, label.end).length,
                )

                context.report({
                  loc: { end, start },
                  message: `Failed to format code: ${error.message}`,
                })
              } else {
                context.report({
                  message: `Failed to format code: ${error.message}`,
                  loc: {
                    end: { column: 0, line: 1 },
                    start: { column: 0, line: 1 },
                  },
                })
              }
            }
          } else {
            reportDifferences(context, sourceText, formatResult.code)
          }
        } catch (error) {
          const details = error instanceof Error ? `: ${error.message}` : ''

          context.report({
            message: `Failed to format file: ${context.filename}${details}`,
            loc: {
              end: { column: 0, line: 1 },
              start: { column: 0, line: 1 },
            },
          })
        }
      },
    }
  },
}
