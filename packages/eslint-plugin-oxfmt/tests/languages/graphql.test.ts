import { oxfmt as rule } from '../../src/rules/oxfmt'
import { run } from '../rule-tester'

run({
  rule,
  invalid: [
    {
      code: '  # hello  ',
      filename: 'comments-only.graphql',
      output: '# hello\n',
      options: [
        {
          useConfig: false,
        },
      ],
    },
    {
      code: 'query Empty{ }',
      filename: 'empty-selection.graphql',
      output: 'query Empty {}',
      options: [
        {
          insertFinalNewline: false,
          useConfig: false,
        },
      ],
    },
    {
      code: String.raw`{ field(arg: "\u{1F600}") }`,
      filename: 'braced-unicode-escape.graphql',
      output: '{\n  field(arg: "\\u{1F600}")\n}',
      options: [
        {
          insertFinalNewline: false,
          useConfig: false,
        },
      ],
    },
  ],
})
