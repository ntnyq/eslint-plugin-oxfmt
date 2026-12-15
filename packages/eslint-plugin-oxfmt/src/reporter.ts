/**
 * @copyright {@link https://github.com/antfu/eslint-formatting-reporter}
 */

import { DIFFERENCE, generateDifferences } from 'generate-differences'
import { showInvisibles } from 'show-invisibles'
import type { Rule } from 'eslint'
import type { Difference } from 'generate-differences'

/**
 * ESLint message templates keyed by the edit operations from `generateDifferences`.
 */
export const messages = {
  [DIFFERENCE.DELETE]: 'Delete `{{ deleteText }}`',
  [DIFFERENCE.INSERT]: 'Insert `{{ insertText }}`',
  [DIFFERENCE.REPLACE]: 'Replace `{{ deleteText }}` with `{{ insertText }}`',
}

/**
 * Report each formatting edit as a separate fixable ESLint diagnostic.
 *
 * @param context - Rule context for the complete file.
 * @param source - Original text of the file or fragment.
 * @param formatted - Formatter output for the same text.
 * @param offset - Start of the fragment in UTF-16 code units, or zero for a full file.
 */
export function reportDifferences(
  context: Rule.RuleContext,
  source: string,
  formatted: string,
  offset = 0,
) {
  if (source === formatted) {
    return
  }

  const differences = generateDifferences(source, formatted)

  for (const difference of differences) {
    reportDifference(context, difference, offset)
  }
}

/**
 * Display invisible characters in the diagnostic and preserve the raw text in the fix.
 *
 * @param context - Rule context used to map source indices to locations.
 * @param difference - Edit relative to the start of the compared text.
 * @param rangeOffset - UTF-16 offset of that text within the file.
 */
function reportDifference(
  context: Rule.RuleContext,
  difference: Difference,
  rangeOffset = 0,
) {
  const { offset, operation } = difference
  let deleteText = ''
  let insertText = ''

  if ('deleteText' in difference && difference.deleteText) {
    deleteText = difference.deleteText
  }

  if ('insertText' in difference && difference.insertText) {
    insertText = difference.insertText
  }

  const range = [
    offset + rangeOffset,
    offset + rangeOffset + deleteText.length,
  ] as [number, number]
  const [start, end] = range.map(index =>
    context.sourceCode.getLocFromIndex(index),
  )

  context.report({
    loc: { end, start },
    messageId: operation,
    data: {
      deleteText: showInvisibles(deleteText),
      insertText: showInvisibles(insertText),
    },
    fix: fixer => fixer.replaceTextRange(range, insertText),
  })
}
