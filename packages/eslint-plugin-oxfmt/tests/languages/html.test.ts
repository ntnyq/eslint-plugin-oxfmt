import { expect } from 'vitest'
import { oxfmt as rule } from '../../src/rules/oxfmt'
import { run } from '../rule-tester'

run({
  rule,
  invalid: [
    {
      code: '<div>\n<p>Hi</p>\n</div>',
      filename: 'example.html',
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
        expect(output).toMatchInlineSnapshot(`
          "<div>
            <p>Hi</p>
          </div>"
        `)
      },
    },
    {
      code: '<p>中文</p>\r\n<script>',
      filename: 'invalid.html',
      options: [{ useConfig: false }],
      output: null,
      errors(errors) {
        expect(errors).toMatchObject([
          {
            column: 1,
            endColumn: 9,
            endLine: 2,
            line: 2,
            message: expect.stringContaining('missing end tag'),
          },
        ])
      },
    },
    {
      code: '<template><button @click="a=!a;"></button></template>',
      filename: 'event-handler-semicolon.vue',
      output: '<template><button @click="a = !a;"></button></template>',
      options: [
        {
          insertFinalNewline: false,
          semi: false,
          useConfig: false,
        },
      ],
    },
    {
      code: `<template><p utility="p-4 flex" :utility="'p-4 flex'"></p></template>`,
      filename: 'tailwind-bound-attribute.vue',
      output: `<template><p utility="flex p-4" :utility="'flex p-4'"></p></template>`,
      options: [
        {
          insertFinalNewline: false,
          sortTailwindcss: { attributes: [':utility'] },
          useConfig: false,
        },
      ],
    },
    {
      code: '<p>{{(value|first)|second}}</p>',
      filename: 'nested-pipes.component.html',
      output: '<p>{{ value | first | second }}</p>',
      options: [
        {
          insertFinalNewline: false,
          useConfig: false,
        },
      ],
    },
  ],
  valid: [
    {
      code: `<template><div v-for="{ a = 'k'in obj } in items"></div></template>`,
      filename: 'for-alias-in-operator.vue',
      options: [
        {
          insertFinalNewline: false,
          useConfig: false,
        },
      ],
    },
  ],
})
