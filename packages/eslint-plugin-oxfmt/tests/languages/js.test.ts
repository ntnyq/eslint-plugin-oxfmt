import { expect } from 'vitest'
import { oxfmt as rule } from '../../src/rules/oxfmt'
import { run } from '../rule-tester'

run({
  rule,
  invalid: [
    {
      code: 'const name = "foo";',
      filename: 'example.js',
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
        expect(output).toMatchInlineSnapshot(`"const name = 'foo'"`)
      },
    },
    {
      code: '// prettier-ignore\nexport const value   =   1\nnext()',
      filename: 'suppressed-export.js',
      output: '// prettier-ignore\nexport const value   =   1;\nnext();',
      options: [
        {
          insertFinalNewline: false,
          useConfig: false,
        },
      ],
    },
    {
      code: 'call(   ) // prettier-ignore\n;[].sort()',
      filename: 'trailing-suppression.js',
      output: 'call(   ); // prettier-ignore\n[].sort();',
      options: [
        {
          insertFinalNewline: false,
          useConfig: false,
        },
      ],
    },
    {
      code: 'const value = /* first */ // second\n  call( a,b )',
      filename: 'after-operator-comments.js',
      output: 'const value = /* first */ // second\n  call(a, b);',
      options: [
        {
          insertFinalNewline: false,
          useConfig: false,
        },
      ],
    },
    {
      code: 'const value = /* multi\n * line */ source;',
      filename: 'assignment-block-comment.js',
      output: 'const value =\n  /* multi\n   * line */ source;',
      options: [
        {
          insertFinalNewline: false,
          useConfig: false,
        },
      ],
    },
    {
      code: 'const [api] = useState(() => /** @type {Api} */ ({ setBlocker(id) { record(id); }, }));',
      filename: 'typecast-arrow-body.js',
      options: [
        {
          insertFinalNewline: false,
          useConfig: false,
        },
      ],
      output: `const [api] = useState(
  () =>
    /** @type {Api} */ ({
      setBlocker(id) {
        record(id);
      },
    }),
);`,
    },
    {
      filename: 'test-call-comment-order.js',
      code: `test("x", () => {
  run();
}, // first
// second
60000);`,
      options: [
        {
          insertFinalNewline: false,
          useConfig: false,
        },
      ],
      output: `test(
  "x",
  () => {
    run();
  }, // first
  // second
  60000,
);`,
    },
    {
      code: 'const value /* before */\n= // after\n  1;',
      filename: 'before-operator-comment.js',
      output: 'const value /* before */ = // after\n  1;',
      options: [
        {
          insertFinalNewline: false,
          useConfig: false,
        },
      ],
    },
    {
      code: '/***\n * First line.  \n * Second line.\n */\nconst value = 1;',
      filename: 'jsdoc-hard-break.js',
      output: '/**\n * First line.\\\n * Second line.\n */\nconst value = 1;',
      options: [
        {
          insertFinalNewline: false,
          jsdoc: true,
          useConfig: false,
        },
      ],
    },
    {
      code: 'const { text, class: className, "data-id": id } = props;\nconst value = { "color": 1, ["meta.nonce"]: 2 };',
      filename: 'consistent-pattern-and-computed-keys.js',
      options: [
        {
          insertFinalNewline: false,
          quoteProps: 'consistent',
          useConfig: false,
        },
      ],
      output:
        'const { text, "class": className, "data-id": id } = props;\nconst value = { color: 1, ["meta.nonce"]: 2 };',
    },
    {
      code: '({ value:\n  // keep\n  target } = source);',
      filename: 'assignment-target-comment.js',
      output: '({\n  value:\n    // keep\n    target,\n} = source);',
      options: [
        {
          insertFinalNewline: false,
          useConfig: false,
        },
      ],
    },
    {
      code: 'run /* keep block */ (value);\nrun // keep line\n(value);',
      filename: 'callee-opener-comments.js',
      output: 'run /* keep block */(value);\nrun // keep line\n  (value);',
      options: [
        {
          insertFinalNewline: false,
          useConfig: false,
        },
      ],
    },
    {
      code: 'const style = css`font-family:Arial,-apple-system;`;',
      filename: 'embedded-css-signed-value.js',
      output: 'const style = css`\n  font-family: Arial, -apple-system;\n`;',
      options: [
        {
          insertFinalNewline: false,
          useConfig: false,
        },
      ],
    },
    {
      code: 'const value = {\n// first\n\n// second\n};',
      filename: 'dangling-comment-blank-line.js',
      output: 'const value = {\n  // first\n\n  // second\n};',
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
      code: 'const value = // keep\n  { key: 1 };',
      filename: 'object-after-operator-comment.js',
      options: [
        {
          insertFinalNewline: false,
          useConfig: false,
        },
      ],
    },
    {
      code: '/***\n * First line.  \n * Second line.\n */\nconst value = 1;',
      filename: 'jsdoc-preserved-hard-break.js',
      options: [
        {
          insertFinalNewline: false,
          useConfig: false,
        },
      ],
    },
    {
      code: 'const value = // prettier-ignore\n  call( a,b );',
      filename: 'after-operator-suppression.js',
      options: [
        {
          insertFinalNewline: false,
          useConfig: false,
        },
      ],
    },
    {
      filename: 'commented-parameter.js',
      code: `const getValue = (
  // Keep the parameter comment
  { value },
) => value;`,
      options: [
        {
          insertFinalNewline: false,
          useConfig: false,
        },
      ],
    },
    {
      code: 'call(   ) // prettier-ignore\n;[].sort()',
      filename: 'trailing-suppression-without-semi.js',
      options: [
        {
          insertFinalNewline: false,
          semi: false,
          useConfig: false,
        },
      ],
    },
    {
      code: 'const value = (a < b) > c;',
      filename: 'parenthesized-comparison.js',
      options: [
        {
          insertFinalNewline: false,
          useConfig: false,
        },
      ],
    },
  ],
})
