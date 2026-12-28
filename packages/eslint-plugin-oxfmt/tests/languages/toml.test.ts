import { oxfmt as rule } from '../../src/rules/oxfmt'
import { run } from '../rule-tester'

run({
  rule,
  invalid: [
    {
      code: "name = 'foo'\n",
      filename: 'quotes.toml',
      output: 'name = "foo"\n',
      options: [
        {
          useConfig: false,
        },
      ],
    },
    {
      code: 'values = [\n  1 # a\n  , # b\n  2,\n]\n',
      filename: 'array-comments.toml',
      output: 'values = [\n  1, # a\n  # b\n  2,\n]\n',
      options: [
        {
          useConfig: false,
        },
      ],
    },
    {
      code: 'values = {\n one=1,\n two=2,\n}\n',
      filename: 'toml-1.1.toml',
      output: 'values = { one = 1, two = 2 }\n',
      options: [
        {
          useConfig: false,
        },
      ],
    },
    {
      code: '+++\ntitle="Home"\n+++\n\n```toml\na=1\n```\n',
      filename: 'embedded-toml.md',
      output: '+++\ntitle = "Home"\n+++\n\n```toml\na = 1\n```\n',
      options: [
        {
          useConfig: false,
        },
      ],
    },
  ],
  valid: [
    {
      code: '+++\ntitle="Home"\n+++\n\n```toml\na=1\n```\n',
      filename: 'embedded-toml-off.md',
      options: [
        {
          embeddedLanguageFormatting: 'off',
          useConfig: false,
        },
      ],
    },
  ],
})
