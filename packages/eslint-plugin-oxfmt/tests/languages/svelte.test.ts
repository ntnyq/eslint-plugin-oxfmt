import { expect } from 'vitest'
import { oxfmt as rule } from '../../src/rules/oxfmt'
import { run } from '../rule-tester'

run({
  rule,
  invalid: [
    {
      code: `<script lang="ts">const name = "foo"</script>\n<h1 class="title">{name}</h1>`,
      filename: 'example.svelte',
      options: [
        {
          insertFinalNewline: false,
          semi: false,
          singleQuote: true,
          useConfig: false,
        },
      ],
      errors(errors) {
        expect(errors).toMatchSnapshot()
      },
      output(output) {
        expect(output).toMatchInlineSnapshot(`
          "<script lang="ts">
            const name = 'foo'
          </script>

          <h1 class="title">{name}</h1>"
        `)
      },
    },
    {
      code: '<script>let a=1</script>\n{#if a>0}<div>{a+1}</div>{/if}\n<style>p{color:red}</style>',
      filename: 'embedded.svelte',
      options: [{ embeddedLanguageFormatting: 'off', useConfig: false }],
      output:
        '<script>let a=1</script>\n\n{#if a > 0}<div>{a + 1}</div>{/if}\n\n<style>p{color:red}</style>\n',
    },
    {
      code: '```svelte\n<div   id="app">{a+1}</div>\n```',
      filename: 'enabled.mdx',
      options: [{ svelte: true, useConfig: false }],
      output: '```svelte\n<div id="app">{a + 1}</div>\n```\n',
    },
  ],
  valid: [
    {
      code: '```svelte\n<div   id="app">{a+1}</div>\n```\n',
      filename: 'default.mdx',
      options: [{ useConfig: false }],
    },
  ],
})
