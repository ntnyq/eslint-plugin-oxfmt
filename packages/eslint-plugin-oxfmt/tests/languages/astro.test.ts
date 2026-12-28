import { oxfmt as rule } from '../../src/rules/oxfmt'
import { run } from '../rule-tester'

run({
  rule,
  invalid: [
    {
      code: '<p>a <i>x</i> b</p>',
      filename: 'whitespace.astro',
      output: '<p>\n  a<i>x</i>b\n</p>\n',
      options: [
        {
          astro: { compressHTML: 'jsx' },
          htmlWhitespaceSensitivity: 'ignore',
          useConfig: false,
        },
      ],
    },
    {
      code: '---\nconst value={a:1}\n---\n<div   id="app">{value.a}</div>',
      filename: 'example.astro',
      options: [
        {
          useConfig: false,
        },
      ],
      output:
        '---\nconst value = { a: 1 };\n---\n\n<div id="app">{value.a}</div>\n',
    },
    {
      code: '---\nconst value={a:1}\n---\n<div   id="app">{value.a}</div>',
      filename: 'skip-frontmatter.astro',
      output: '---\nconst value={a:1}\n---\n\n<div id="app">{value.a}</div>\n',
      options: [
        {
          useConfig: false,
          astro: {
            skipFrontmatter: true,
          },
        },
      ],
    },
    {
      code: '---\nconst value={a:1}\n---\n<div   id="app">{value.a+1}</div>\n<script>let a=1</script>\n<style>p{color:red}</style>',
      filename: 'embedded.astro',
      options: [
        {
          astro: false,
          embeddedLanguageFormatting: 'off',
          jsxSingleQuote: true,
          useConfig: false,
        },
      ],
      output:
        "---\nconst value = { a: 1 };\n---\n\n<div id='app'>{value.a + 1}</div>\n<script>let a=1</script>\n<style>p{color:red}</style>\n",
    },
    {
      code: '<div  title="t">{value+1}</div>',
      filename: 'html.astro',
      output: '<div title="t">{value + 1}</div>\n',
      options: [
        {
          jsxSingleQuote: true,
          useConfig: false,
          astro: {
            compressHTML: 'html',
          },
        },
      ],
    },
    {
      code: '```astro\n<div   id="app">{a+1}</div>\n```',
      filename: 'enabled.mdx',
      output: '```astro\n<div id="app">{a + 1}</div>\n```\n',
      options: [
        {
          astro: true,
          useConfig: false,
        },
      ],
    },
  ],
  valid: [
    {
      code: '```astro\n<div   id="app">{a+1}</div>\n```\n',
      filename: 'disabled.mdx',
      options: [
        {
          astro: false,
          useConfig: false,
        },
      ],
    },
  ],
})
