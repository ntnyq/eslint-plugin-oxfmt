import { expect } from 'vitest'
import { oxfmt as rule } from '../../src/rules/oxfmt'
import { run } from '../rule-tester'

run({
  rule,
  invalid: [
    {
      code: '{"name":"foo","list":[1,2,3]}',
      filename: 'example.json',
      options: [
        {
          insertFinalNewline: false,
          useConfig: false,
        },
      ],
      errors(errors) {
        expect(errors).toMatchSnapshot()
      },
      output(output) {
        expect(output).toMatchInlineSnapshot(
          `"{ "name": "foo", "list": [1, 2, 3] }"`,
        )
      },
    },
    {
      code: '{"@type":"Person"}',
      filename: 'person.jsonld',
      output: '{ "@type": "Person" }\n',
      options: [
        {
          useConfig: false,
        },
      ],
    },
    {
      code: '{value}',
      filename: 'shorthand.json',
      output: null,
      errors: [
        {
          message: 'Failed to format code: This syntax is not allowed in JSON',
        },
      ],
      options: [
        {
          useConfig: false,
        },
      ],
    },
    {
      code: '{"value": true + false}',
      filename: 'invalid.json',
      output: null,
      errors: [
        {
          message: 'Failed to format code: This syntax is not allowed in JSON',
        },
      ],
      options: [
        {
          useConfig: false,
        },
      ],
    },
    {
      code: '{"value": !1}',
      filename: 'invalid.json',
      output: null,
      errors: [
        {
          message: 'Failed to format code: This syntax is not allowed in JSON',
        },
      ],
      options: [
        {
          useConfig: false,
        },
      ],
    },
  ],
})
