import { expect } from 'vitest'
import { oxfmt as rule } from '../../src/rules/oxfmt'
import { resolvePackagePath } from '../helpers/paths'
import { $, run } from '../rule-tester'

run({
  rule,
  invalid: [
    {
      description: `Should add semicolon at the end of statements when semi is true (default behavior)`,
      filename: 'test.js',
      name: 'add semicolon',
      code: $`
        console.log("hello world")
      `,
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
        expect(output).toMatchInlineSnapshot(`"console.log("hello world");"`)
      },
    },
    {
      description: `Should remove semicolon at the end of statements when semi is false`,
      filename: 'test.js',
      name: 'remove semicolon',
      code: $`
        const name = "foobar";
      `,
      options: [
        {
          insertFinalNewline: false,
          semi: false,
          useConfig: false,
        },
      ],
      errors(errors) {
        expect(errors).toMatchSnapshot()
      },
      output(output) {
        expect(output).toMatchInlineSnapshot(`"const name = \"foobar\""`)
      },
    },
    {
      description: `Should convert double quotes to single quotes when singleQuote is true`,
      filename: 'test.js',
      name: 'convert to single quotes',
      code: $`
        console.log("hello world");
      `,
      options: [
        {
          insertFinalNewline: false,
          singleQuote: true,
          useConfig: false,
        },
      ],
      errors(errors) {
        expect(errors).toMatchSnapshot()
      },
      output(output) {
        expect(output).toMatchInlineSnapshot(`"console.log('hello world');"`)
      },
    },
    {
      description: `Should wrap long lines based on printWidth setting (40 characters)`,
      filename: 'test.js',
      name: 'wrap long lines',
      code: $`
        foo(reallyLongArg(), omgSoManyParameters());
      `,
      options: [
        {
          insertFinalNewline: false,
          printWidth: 40,
          useConfig: false,
        },
      ],
      errors(errors) {
        expect(errors).toMatchSnapshot()
      },
      output(output) {
        expect(output).toMatchInlineSnapshot(`
          "foo(
            reallyLongArg(),
            omgSoManyParameters(),
          );"
        `)
      },
    },
    {
      description: `Should remove parentheses around single arrow function parameter when arrowParens is avoid`,
      filename: 'test.js',
      name: 'remove arrow parens',
      code: $`
        const isOdd = (n) => n % 2 === 1;
      `,
      options: [
        {
          arrowParens: 'avoid',
          insertFinalNewline: false,
          useConfig: false,
        },
      ],
      errors(errors) {
        expect(errors).toMatchSnapshot()
      },
      output(output) {
        expect(output).toMatchInlineSnapshot(
          `"const isOdd = n => n % 2 === 1;"`,
        )
      },
    },
    {
      description: `Should remove trailing commas from object literals when trailingComma is none`,
      filename: 'test.js',
      name: 'remove trailing comma',
      code: $`
        const arr = {
          name: "foobar",
          age: 123,
        };
      `,
      options: [
        {
          insertFinalNewline: false,
          trailingComma: 'none',
          useConfig: false,
        },
      ],
      errors(errors) {
        expect(errors).toMatchSnapshot()
      },
      output(output) {
        expect(output).toMatchInlineSnapshot(`
          "const arr = {
            name: \"foobar\",
            age: 123
          };"
        `)
      },
    },
    {
      description: `Should remove unnecessary quotes from object property names when quoteProps is as-needed`,
      filename: 'test.js',
      name: 'remove unnecessary quotes',
      code: $`
        const foobar = {
          "name": "foobar"
        };
      `,
      options: [
        {
          insertFinalNewline: false,
          quoteProps: 'as-needed',
          useConfig: false,
        },
      ],
      errors(errors) {
        expect(errors).toMatchSnapshot()
      },
      output(output) {
        expect(output).toMatchInlineSnapshot(`
          "const foobar = {
            name: \"foobar\",
          };"
        `)
      },
    },
    {
      description: `Should adjust indentation to 4 spaces per level when tabWidth is 4`,
      filename: 'test.js',
      name: 'adjust indentation',
      code: $`
        function test() {
          return true;
        }
      `,
      options: [
        {
          insertFinalNewline: false,
          tabWidth: 4,
          useConfig: false,
        },
      ],
      errors(errors) {
        expect(errors).toMatchSnapshot()
      },
      output(output) {
        expect(output).toMatchInlineSnapshot(`
          "function test() {
              return true;
          }"
        `)
      },
    },
    {
      description: `Should use tab characters for indentation instead of spaces when useTabs is true`,
      filename: 'test.js',
      name: 'use tabs',
      code: $`
        function test() {
          return true;
        }
      `,
      options: [
        {
          insertFinalNewline: false,
          useConfig: false,
          useTabs: true,
        },
      ],
      errors(errors) {
        expect(errors).toMatchSnapshot()
      },
      output(output) {
        expect(output).toMatchInlineSnapshot(`
          "function test() {
          	return true;
          }"
        `)
      },
    },
    {
      description: `Should remove spaces inside object literal braces when bracketSpacing is false`,
      filename: 'test.js',
      name: 'remove bracket spacing',
      code: $`
        const obj = { name: "foobar" };
      `,
      options: [
        {
          bracketSpacing: false,
          insertFinalNewline: false,
          useConfig: false,
        },
      ],
      errors(errors) {
        expect(errors).toMatchSnapshot()
      },
      output(output) {
        expect(output).toMatchInlineSnapshot(
          `"const obj = {name: \"foobar\"};"`,
        )
      },
    },
    {
      description: `Should use CRLF (\\r\\n) line endings instead of LF when endOfLine is crlf`,
      filename: 'test.js',
      name: 'use CRLF line endings',
      code: $`
        const a = 1;
        const b = 2;
      `,
      options: [
        {
          endOfLine: 'crlf',
          insertFinalNewline: false,
          useConfig: false,
        },
      ],
      errors(errors) {
        expect(errors).toMatchSnapshot()
      },
      output(output) {
        expect(output).toMatch(/const a = 1;\r\nconst b = 2;/)
      },
    },
    {
      description: `Should use single quotes in JSX attributes when jsxSingleQuote is true`,
      filename: 'test.jsx',
      name: 'JSX single quotes',
      code: $`
        const element = <div className="container">Hello</div>;
      `,
      options: [
        {
          insertFinalNewline: false,
          jsxSingleQuote: true,
          useConfig: false,
        },
      ],
      errors(errors) {
        expect(errors).toMatchSnapshot()
      },
      output(output) {
        expect(output).toMatchInlineSnapshot(
          `"const element = <div className='container'>Hello</div>;"`,
        )
      },
    },
    {
      description: `Should format JSX tags compactly on one line when possible with bracketSameLine enabled`,
      filename: 'test.jsx',
      name: 'JSX bracket same line',
      code: $`
        const element = <div
          className="container"
        >
          Hello
        </div>;
      `,
      options: [
        {
          bracketSameLine: true,
          insertFinalNewline: false,
          useConfig: false,
        },
      ],
      errors(errors) {
        expect(errors).toMatchSnapshot()
      },
      output(output) {
        expect(output).toMatchInlineSnapshot(
          `"const element = <div className=\"container\">Hello</div>;"`,
        )
      },
    },
    {
      description: `Should put each JSX attribute on a separate line when singleAttributePerLine is true`,
      filename: 'test.jsx',
      name: 'JSX single attribute per line',
      code: $`
        const element = <div className="container" id="main">Hello</div>;
      `,
      options: [
        {
          insertFinalNewline: false,
          printWidth: 40,
          singleAttributePerLine: true,
          useConfig: false,
        },
      ],
      errors(errors) {
        expect(errors).toMatchSnapshot()
      },
      output(output) {
        expect(output).toMatchInlineSnapshot(`
          "const element = (
            <div
              className="container"
              id="main"
            >
              Hello
            </div>
          );"
        `)
      },
    },
    {
      description: `Should sort Tailwind CSS classes when sortTailwindcss is enabled`,
      filename: 'test.jsx',
      name: 'Tailwind class sorting',
      code: $`
        const element = <div className="text-lg bg-red-500 flex px-2">Hello</div>;
      `,
      options: [
        {
          insertFinalNewline: false,
          sortTailwindcss: {},
          useConfig: false,
        },
      ],
      errors(errors) {
        expect(errors).toMatchSnapshot()
      },
      output(output) {
        expect(output).toMatchInlineSnapshot(
          `"const element = <div className="flex bg-red-500 px-2 text-lg">Hello</div>;"`,
        )
      },
    },
    {
      description: `Should sort Tailwind classes for custom attributes when attributes option is provided`,
      filename: 'test.jsx',
      name: 'Tailwind custom attribute option',
      code: $`
        const element = <div tw="text-lg bg-red-500 flex px-2">Hello</div>;
      `,
      options: [
        {
          insertFinalNewline: false,
          useConfig: false,
          sortTailwindcss: {
            attributes: ['tw'],
          },
        },
      ],
      errors(errors) {
        expect(errors).toMatchSnapshot()
      },
      output(output) {
        expect(output).toMatchInlineSnapshot(
          `"const element = <div tw="flex bg-red-500 px-2 text-lg">Hello</div>;"`,
        )
      },
    },
    {
      description: `Should sort Tailwind classes inside custom functions when functions option is provided`,
      filename: 'test.js',
      name: 'Tailwind custom function option',
      code: $`
        const cls = cn("text-lg bg-red-500 flex px-2")
      `,
      options: [
        {
          insertFinalNewline: false,
          semi: false,
          useConfig: false,
          sortTailwindcss: {
            functions: ['cn'],
          },
        },
      ],
      errors(errors) {
        expect(errors).toMatchSnapshot()
      },
      output(output) {
        expect(output).toMatchInlineSnapshot(
          `"const cls = cn("flex bg-red-500 px-2 text-lg")"`,
        )
      },
    },
    {
      description: `Should retain duplicate classes when preserveDuplicates is true`,
      filename: 'test.jsx',
      name: 'Tailwind preserve duplicates option',
      code: $`
        const element = <div className="text-lg px-2 px-2 bg-red-500 flex">Hello</div>;
      `,
      options: [
        {
          insertFinalNewline: false,
          useConfig: false,
          sortTailwindcss: {
            preserveDuplicates: true,
          },
        },
      ],
      errors(errors) {
        expect(errors).toMatchSnapshot()
      },
      output(output) {
        expect(output).toMatchInlineSnapshot(
          `"const element = <div className="flex bg-red-500 px-2 px-2 text-lg">Hello</div>;"`,
        )
      },
    },
    {
      description: `Should format while respecting whitespace when preserveWhitespace is true`,
      filename: 'test.jsx',
      name: 'Tailwind preserve whitespace option',
      code: $`
        const element = <div className="text-lg   bg-red-500  flex px-2">Hello</div>;
      `,
      options: [
        {
          insertFinalNewline: false,
          useConfig: false,
          sortTailwindcss: {
            preserveWhitespace: true,
          },
        },
      ],
      errors(errors) {
        expect(errors).toMatchSnapshot()
      },
      output(output) {
        expect(output).toMatchInlineSnapshot(
          `"const element = <div className="flex   bg-red-500  px-2 text-lg">Hello</div>;"`,
        )
      },
    },
    {
      description: `Should reorder imports alphabetically when sortImports is enabled`,
      filename: 'imports.js',
      name: 'sort imports when enabled',
      code: $`
        import z from "z";
        import a from "a";
      `,
      options: [
        {
          insertFinalNewline: false,
          useConfig: false,
          sortImports: {
            newlinesBetween: false,
            order: 'asc',
          },
        },
      ],
      errors(errors) {
        expect(errors).toMatchSnapshot()
      },
      output(output) {
        expect(output).toMatchInlineSnapshot(`
          "import a from \"a\";\nimport z from \"z\";"
        `)
      },
    },
    {
      description: `Should sort package.json scripts when sortPackageJson is enabled`,
      filename: 'package.json',
      name: 'sort package json scripts',
      code: $`
        {
          "scripts": {
            "build": "echo build",
            "lint": "echo lint",
            "dev": "echo dev"
          }
        }
      `,
      options: [
        {
          insertFinalNewline: false,
          useConfig: false,
          sortPackageJson: {
            sortScripts: true,
          },
        },
      ],
      errors(errors) {
        expect(errors).toMatchSnapshot()
      },
      output(output) {
        expect(output).toMatchInlineSnapshot(`
          "{\n  \"scripts\": {\n    \"build\": \"echo build\",\n    \"dev\": \"echo dev\",\n    \"lint\": \"echo lint\"\n  }\n}"
        `)
      },
    },
    {
      description: `Should remove trailing comma when override for **/*.test.js sets trailingComma to none`,
      filename: 'src/foo.test.js',
      name: 'overrides apply per glob',
      code: $`
        const obj = {
          foo: 1,
          bar: 2,
        };
      `,
      options: [
        {
          insertFinalNewline: false,
          trailingComma: 'all',
          useConfig: false,
          overrides: [
            {
              files: ['**/*.test.js'],
              options: {
                trailingComma: 'none',
              },
            },
          ],
        },
      ],
      errors(errors) {
        expect(errors).toMatchSnapshot()
      },
      output(output) {
        expect(output).toMatchInlineSnapshot(`
          "const obj = {
            foo: 1,
            bar: 2
          };"
        `)
      },
    },
    {
      description: `Should still format when file does not match ignorePatterns`,
      filename: 'src/not-ignored.js',
      name: 'ignorePatterns non-matching file',
      code: $`
        const value = "foo"
      `,
      options: [
        {
          ignorePatterns: ['**/ignored/**'],
          insertFinalNewline: false,
          useConfig: false,
        },
      ],
      errors(errors) {
        expect(errors).toMatchSnapshot()
      },
      output(output) {
        expect(output).toMatchInlineSnapshot(`"const value = \"foo\";"`)
      },
    },
    {
      description: `Should normalize and compact short JSDoc comments when jsdoc is enabled`,
      filename: 'test.js',
      name: 'jsdoc default option',
      code: $`
        /**
         * foo
         */
        const a=1
      `,
      options: [
        {
          insertFinalNewline: false,
          jsdoc: {},
          useConfig: false,
        },
      ],
      errors(errors) {
        expect(errors.length).toBeGreaterThan(0)
      },
      output(output) {
        expect(output).toMatchInlineSnapshot(`"/** Foo */\nconst a = 1;"`)
      },
    },
    {
      description: `Should keep JSDoc in multiline form when commentLineStrategy is multiline`,
      filename: 'test.js',
      name: 'jsdoc multiline comment line strategy',
      code: $`
        /** foo */
        const a=1
      `,
      options: [
        {
          insertFinalNewline: false,
          useConfig: false,
          jsdoc: {
            commentLineStrategy: 'multiline',
          },
        },
      ],
      errors(errors) {
        expect(errors.length).toBeGreaterThan(0)
      },
      output(output) {
        expect(output).toMatchInlineSnapshot(`
          "/**
           * Foo
           */
          const a = 1;"
        `)
      },
    },
    {
      description: `Should apply JSDoc spacing and blank-line options for tag blocks`,
      filename: 'test.js',
      name: 'jsdoc spacing and returns separation',
      code: $`
        /**
         * test
         * @param {number} a aa
         * @returns {number} bb
         */
        function f(a){return a}
      `,
      options: [
        {
          insertFinalNewline: false,
          useConfig: false,
          jsdoc: {
            bracketSpacing: true,
            separateReturnsFromParam: true,
          },
        },
      ],
      errors(errors) {
        expect(errors.length).toBeGreaterThan(0)
      },
      output(output) {
        expect(output).toMatchInlineSnapshot(`
          "/**
           * Test
           *
           * @param { number } a Aa
           *
           * @returns { number } Bb
           */
          function f(a) {
            return a;
          }"
        `)
      },
    },
    {
      description: `Should not append default value text when addDefaultToDescription is false`,
      filename: 'test.js',
      name: 'jsdoc addDefaultToDescription false',
      code: $`
        /**
         * test
         * @param {number} [a=1] desc
         */
        function f(a){return a}
      `,
      options: [
        {
          insertFinalNewline: false,
          useConfig: false,
          jsdoc: {
            addDefaultToDescription: false,
          },
        },
      ],
      errors(errors) {
        expect(errors.length).toBeGreaterThan(0)
      },
      output(output) {
        expect(output).toMatchInlineSnapshot(`
          "/**
           * Test
           *
           * @param {number} [a=1] Desc
           */
          function f(a) {
            return a;
          }"
        `)
      },
    },
    {
      description: `Should keep lowercase descriptions when capitalizeDescriptions is false`,
      filename: 'test.js',
      name: 'jsdoc capitalizeDescriptions false',
      code: $`
        /**
         * test
         * @param {number} a desc
         */
        function f(a){return a}
      `,
      options: [
        {
          insertFinalNewline: false,
          useConfig: false,
          jsdoc: {
            capitalizeDescriptions: false,
          },
        },
      ],
      errors(errors) {
        expect(errors.length).toBeGreaterThan(0)
      },
      output(output) {
        expect(output).toMatchInlineSnapshot(`
          "/**
           * test
           *
           * @param {number} a desc
           */
          function f(a) {
            return a;
          }"
        `)
      },
    },
    {
      description: `Should emit @description tag when descriptionTag is true`,
      filename: 'test.js',
      name: 'jsdoc descriptionTag true',
      code: $`
        /**
         * test
         */
        const a=1
      `,
      options: [
        {
          insertFinalNewline: false,
          useConfig: false,
          jsdoc: {
            descriptionTag: true,
          },
        },
      ],
      errors(errors) {
        expect(errors.length).toBeGreaterThan(0)
      },
      output(output) {
        expect(output).toMatchInlineSnapshot(
          `"/** @description Test */\nconst a = 1;"`,
        )
      },
    },
    {
      description: `Should append trailing dots when descriptionWithDot is true`,
      filename: 'test.js',
      name: 'jsdoc descriptionWithDot true',
      code: $`
        /**
         * test
         * @param {number} a desc
         */
        function f(a){return a}
      `,
      options: [
        {
          insertFinalNewline: false,
          useConfig: false,
          jsdoc: {
            descriptionWithDot: true,
          },
        },
      ],
      errors(errors) {
        expect(errors.length).toBeGreaterThan(0)
      },
      output(output) {
        expect(output).toMatchInlineSnapshot(`
          "/**
           * Test.
           *
           * @param {number} a Desc.
           */
          function f(a) {
            return a;
          }"
        `)
      },
    },
    {
      description: `Should preserve line breaks when lineWrappingStyle is balance`,
      filename: 'test.js',
      name: 'jsdoc lineWrappingStyle balance',
      code: $`
        /**
         * This is a long description that should wrap differently when formatting is applied.
         */
        const a=1
      `,
      options: [
        {
          insertFinalNewline: false,
          printWidth: 30,
          useConfig: false,
          jsdoc: {
            lineWrappingStyle: 'balance',
          },
        },
      ],
      errors(errors) {
        expect(errors.length).toBeGreaterThan(0)
      },
      output(output) {
        expect(output).toMatchInlineSnapshot(`
          "/**
           * This is a long description
           * that should wrap
           * differently when formatting
           * is applied.
           */
          const a = 1;"
        `)
      },
    },
    {
      description: `Should use fenced blocks in comments when preferCodeFences is true`,
      filename: 'test.js',
      name: 'jsdoc preferCodeFences true',
      code: $`
        /**
         * Example:
         *
         *     const x = 1
         */
        const a=1
      `,
      options: [
        {
          insertFinalNewline: false,
          useConfig: false,
          jsdoc: {
            preferCodeFences: true,
          },
        },
      ],
      errors(errors) {
        expect(errors.length).toBeGreaterThan(0)
      },
      output(output) {
        expect(output).toMatchInlineSnapshot(`
          "/**
           * Example:
           *
           * \`\`\`
           * const x = 1;
           * \`\`\`
           */
          const a = 1;"
        `)
      },
    },
    {
      description: `Should split different tags into separate groups when separateTagGroups is true`,
      filename: 'test.js',
      name: 'jsdoc separateTagGroups true',
      code: $`
        /**
         * test
         * @param {number} a desc
         * @returns {number} desc
         */
        function f(a){return a}
      `,
      options: [
        {
          insertFinalNewline: false,
          useConfig: false,
          jsdoc: {
            separateTagGroups: true,
          },
        },
      ],
      errors(errors) {
        expect(errors.length).toBeGreaterThan(0)
      },
      output(output) {
        expect(output).toMatchInlineSnapshot(`
          "/**
           * Test
           *
           * @param {number} a Desc
           *
           * @returns {number} Desc
           */
          function f(a) {
            return a;
          }"
        `)
      },
    },
    {
      description: `Should keep example indentation setting accepted for unparsable examples`,
      filename: 'test.js',
      name: 'jsdoc keepUnparsableExampleIndent true',
      code: $`
        /**
         * @example
         *     <T>broken
         */
        const a=1
      `,
      options: [
        {
          insertFinalNewline: false,
          useConfig: false,
          jsdoc: {
            keepUnparsableExampleIndent: true,
          },
        },
      ],
      errors(errors) {
        expect(errors.length).toBeGreaterThan(0)
      },
      output(output) {
        expect(output).toMatchInlineSnapshot(`
          "/**
           * @example
           *   <T>broken
           */
          const a = 1;"
        `)
      },
    },
    {
      description: `Should sort Tailwind CSS classes when sortTailwindcss is true`,
      filename: 'test.jsx',
      name: 'Tailwind class sorting boolean true',
      code: $`
        const element = <div className="text-lg bg-red-500 flex px-2">Hello</div>;
      `,
      options: [
        {
          insertFinalNewline: false,
          sortTailwindcss: true,
          useConfig: false,
        },
      ],
      errors(errors) {
        expect(errors.length).toBeGreaterThan(0)
      },
      output(output) {
        expect(output).toMatchInlineSnapshot(
          `"const element = <div className="flex bg-red-500 px-2 text-lg">Hello</div>;"`,
        )
      },
    },
    {
      description: `Should reorder imports alphabetically when sortImports is true`,
      filename: 'imports.js',
      name: 'sort imports boolean true',
      code: $`
        import z from "z";
        import a from "a";
      `,
      options: [
        {
          insertFinalNewline: false,
          sortImports: true,
          useConfig: false,
        },
      ],
      errors(errors) {
        expect(errors.length).toBeGreaterThan(0)
      },
      output(output) {
        expect(output).toMatchInlineSnapshot(`
          "import a from \"a\";\nimport z from \"z\";"
        `)
      },
    },
    {
      description: `Should normalize and compact short JSDoc comments when jsdoc is true`,
      filename: 'test.js',
      name: 'jsdoc boolean true',
      code: $`
        /**
         * foo
         */
        const a=1
      `,
      options: [
        {
          insertFinalNewline: false,
          jsdoc: true,
          useConfig: false,
        },
      ],
      errors(errors) {
        expect(errors.length).toBeGreaterThan(0)
      },
      output(output) {
        expect(output).toMatchInlineSnapshot(`"/** Foo */\nconst a = 1;"`)
      },
    },
    {
      description: `Should keep Tailwind classes glued to template expressions when preserveWhitespace is true`,
      filename: 'test.tsx',
      name: 'Tailwind preserve whitespace template expression',
      code: $`
        const A = <div className={\`text-white flex bg-\${color}\`}>Hello</div>;
      `,
      options: [
        {
          insertFinalNewline: false,
          useConfig: false,
          sortTailwindcss: {
            preserveWhitespace: true,
          },
        },
      ],
      errors(errors) {
        expect(errors).toMatchSnapshot()
      },
      output(output) {
        expect(output).toBe($`
          const A = <div className={\`flex text-white bg-\${color}\`}>Hello</div>;
        `)
      },
    },
    {
      description: `Should format JSX in Vue script blocks declared as TSX`,
      filename: 'component.vue',
      name: 'tsx in vue script block',
      code: $`
        <script lang="tsx">
        export default {
          render( h ): VNode {return <div>{ this.foo   }</div>    },
        }
        </script>
      `,
      options: [
        {
          insertFinalNewline: false,
          useConfig: false,
        },
      ],
      errors(errors) {
        expect(errors.length).toBeGreaterThan(0)
      },
      output(output) {
        expect(output).toMatchInlineSnapshot(`
          "<script lang=\"tsx\">
          export default {
            render(h): VNode {
              return <div>{this.foo}</div>;
            },
          };
          </script>"
        `)
      },
    },
    {
      description: `Should print wrapped operators at the start of lines when experimentalOperatorPosition is start`,
      filename: 'test.js',
      name: 'move wrapped operators to line starts',
      code: $`
        const value = firstCondition && secondCondition && thirdCondition;
      `,
      options: [
        {
          experimentalOperatorPosition: 'start',
          insertFinalNewline: false,
          printWidth: 30,
          useConfig: false,
        },
      ],
      errors(errors) {
        expect(errors).toMatchSnapshot()
      },
      output(output) {
        expect(output).toMatchInlineSnapshot(`
          "const value =
            firstCondition
            && secondCondition
            && thirdCondition;"
        `)
      },
    },
    {
      errors: 1,
      filename: 'query.graphql',
      name: 'move GraphQL opening brace comment to its own line',
      code: $`
        query { # keep
          user {
            id
          }
        }
      `,
      options: [
        {
          insertFinalNewline: false,
          useConfig: false,
        },
      ],
      output: $`
        query {
          # keep
          user {
            id
          }
        }
      `,
    },
    {
      filename: 'imports.ts',
      name: 'break same-source import ties by subgroup in descending source order',
      code: $`
        import { value } from "lib";
        import type { Type } from "lib";
        import { other } from "z";
      `,
      options: [
        {
          insertFinalNewline: false,
          useConfig: false,
          sortImports: {
            groups: [['type-external', 'value-external']],
            order: 'desc',
          },
        },
      ],
      output: $`
        import { other } from "z";
        import type { Type } from "lib";
        import { value } from "lib";
      `,
    },
  ],
  valid: [
    {
      filename: 'cast.js',
      name: 'preserve JSDoc cast parentheses containing a trailing comment',
      code: $`
        const declared = /** @type {string} */ (
          value // trailing
        );
      `,
      options: [
        {
          insertFinalNewline: false,
          useConfig: false,
        },
      ],
    },
    {
      code: '$items: (red,);',
      filename: 'list.scss',
      name: 'preserve single-item SCSS list comma with trailingComma none',
      options: [
        {
          insertFinalNewline: false,
          trailingComma: 'none',
          useConfig: false,
        },
      ],
    },
    {
      description: `Code with semicolons should be accepted when semi is true (default)`,
      filename: 'test.js',
      name: 'with semicolons',
      code: $`
        console.log("hello world");
      `,
      options: [
        {
          insertFinalNewline: false,
          useConfig: false,
        },
      ],
    },
    {
      description: `Code without semicolons should be accepted when semi is false`,
      filename: 'test.js',
      name: 'without semicolons',
      code: $`
        const name = "foobar"
      `,
      options: [
        {
          insertFinalNewline: false,
          semi: false,
          useConfig: false,
        },
      ],
    },
    {
      description: `Code with single quotes should be accepted when singleQuote is true`,
      filename: 'test.js',
      name: 'with single quotes',
      code: $`
        console.log('hello world');
      `,
      options: [
        {
          insertFinalNewline: false,
          singleQuote: true,
          useConfig: false,
        },
      ],
    },
    {
      description: `Code with double quotes should be accepted when singleQuote is false (default)`,
      filename: 'test.js',
      name: 'with double quotes',
      code: $`
        console.log("hello world");
      `,
      options: [
        {
          insertFinalNewline: false,
          singleQuote: false,
          useConfig: false,
        },
      ],
    },
    {
      description: `Code with properly wrapped lines should be accepted based on printWidth setting`,
      filename: 'test.js',
      name: 'properly wrapped lines',
      code: $`
        foo(
          reallyLongArg(),
          omgSoManyParameters(),
        );
      `,
      options: [
        {
          insertFinalNewline: false,
          printWidth: 40,
          useConfig: false,
        },
      ],
    },
    {
      description: `Arrow functions with parentheses should be accepted when arrowParens is always (default)`,
      filename: 'test.js',
      name: 'with arrow parens',
      code: $`
        const isOdd = (n) => n % 2 === 1;
      `,
      options: [
        {
          arrowParens: 'always',
          insertFinalNewline: false,
          useConfig: false,
        },
      ],
    },
    {
      description: `Arrow functions without parentheses should be accepted when arrowParens is avoid`,
      filename: 'test.js',
      name: 'without arrow parens',
      code: $`
        const isOdd = n => n % 2 === 1;
      `,
      options: [
        {
          arrowParens: 'avoid',
          insertFinalNewline: false,
          useConfig: false,
        },
      ],
    },
    {
      description: `Code with trailing commas should be accepted when trailingComma is all (default)`,
      filename: 'test.js',
      name: 'with trailing commas',
      code: $`
        const arr = {
          name: "foobar",
          age: 123,
        };
      `,
      options: [
        {
          insertFinalNewline: false,
          trailingComma: 'all',
          useConfig: false,
        },
      ],
    },
    {
      description: `Code without trailing commas should be accepted when trailingComma is none`,
      filename: 'test.js',
      name: 'without trailing commas',
      code: $`
        const arr = {
          name: "foobar",
          age: 123
        };
      `,
      options: [
        {
          insertFinalNewline: false,
          trailingComma: 'none',
          useConfig: false,
        },
      ],
    },
    {
      description: `Object properties without quotes should be accepted when quoteProps is as-needed (default)`,
      filename: 'test.js',
      name: 'unquoted props',
      code: $`
        const foobar = {
          name: "foobar",
        };
      `,
      options: [
        {
          insertFinalNewline: false,
          quoteProps: 'as-needed',
          useConfig: false,
        },
      ],
    },
    {
      description: `Code with 2-space indentation should be accepted when tabWidth is 2 (default)`,
      filename: 'test.js',
      name: '2-space indentation',
      code: $`
        function test() {
          return true;
        }
      `,
      options: [
        {
          insertFinalNewline: false,
          tabWidth: 2,
          useConfig: false,
        },
      ],
    },
    {
      description: `Code with 4-space indentation should be accepted when tabWidth is 4`,
      filename: 'test.js',
      name: '4-space indentation',
      code: $`
        function test() {
            return true;
        }
      `,
      options: [
        {
          insertFinalNewline: false,
          tabWidth: 4,
          useConfig: false,
        },
      ],
    },
    {
      description: `Code with tab characters for indentation should be accepted when useTabs is true`,
      filename: 'test.js',
      name: 'with tabs',
      code: `function test() {
	return true;
}`,
      options: [
        {
          insertFinalNewline: false,
          useConfig: false,
          useTabs: true,
        },
      ],
    },
    {
      description: `Objects with spaces inside braces should be accepted when bracketSpacing is true (default)`,
      filename: 'test.js',
      name: 'with bracket spacing',
      code: $`
        const obj = { name: "foobar" };
      `,
      options: [
        {
          bracketSpacing: true,
          insertFinalNewline: false,
          useConfig: false,
        },
      ],
    },
    {
      description: `Objects without spaces inside braces should be accepted when bracketSpacing is false`,
      filename: 'test.js',
      name: 'without bracket spacing',
      code: $`
        const obj = {name: "foobar"};
      `,
      options: [
        {
          bracketSpacing: false,
          insertFinalNewline: false,
          useConfig: false,
        },
      ],
    },
    {
      description: `Code with LF line endings should be accepted when endOfLine is lf (default)`,
      filename: 'test.js',
      name: 'with LF endings',
      code: $`
        const a = 1;
        const b = 2;
      `,
      options: [
        {
          endOfLine: 'lf',
          insertFinalNewline: false,
          useConfig: false,
        },
      ],
    },
    {
      description: `JSX attributes with double quotes should be accepted when jsxSingleQuote is false (default)`,
      filename: 'test.jsx',
      name: 'JSX with double quotes',
      code: $`
        const element = <div className="container">Hello</div>;
      `,
      options: [
        {
          insertFinalNewline: false,
          jsxSingleQuote: false,
          useConfig: false,
        },
      ],
    },
    {
      description: `JSX attributes with single quotes should be accepted when jsxSingleQuote is true`,
      filename: 'test.jsx',
      name: 'JSX with single quotes',
      code: $`
        const element = <div className='container'>Hello</div>;
      `,
      options: [
        {
          insertFinalNewline: false,
          jsxSingleQuote: true,
          useConfig: false,
        },
      ],
    },
    {
      description: `Compact JSX elements should be accepted when bracketSameLine is true`,
      filename: 'test.jsx',
      name: 'JSX compact format',
      code: $`
        const element = <div className="container">Hello</div>;
      `,
      options: [
        {
          bracketSameLine: true,
          insertFinalNewline: false,
          useConfig: false,
        },
      ],
    },
    {
      description: `JSX with each attribute on separate lines should be accepted when singleAttributePerLine is true`,
      filename: 'test.jsx',
      name: 'JSX multi-line attributes',
      code: $`
        const element = (
          <div
            className="container"
            id="main"
          >
            Hello
          </div>
        );
      `,
      options: [
        {
          insertFinalNewline: false,
          printWidth: 40,
          singleAttributePerLine: true,
          useConfig: false,
        },
      ],
    },
    {
      description: `Should remain valid when sortTailwindcss uses a custom config path`,
      filename: 'test.jsx',
      name: 'Tailwind config option (valid)',
      code: $`
        const element = <div className="flex bg-red-500 px-2 text-lg">Hello</div>;
      `,
      options: [
        {
          insertFinalNewline: false,
          useConfig: false,
          sortTailwindcss: {
            config: resolvePackagePath('tests/fixtures/tailwind.config.js'),
          },
        },
      ],
    },
    {
      description: `Should remain valid when sortTailwindcss uses a custom stylesheet path`,
      filename: 'test.jsx',
      name: 'Tailwind stylesheet option (valid)',
      code: $`
        const element = <div className="flex bg-red-500 px-2 text-lg">Hello</div>;
      `,
      options: [
        {
          insertFinalNewline: false,
          useConfig: false,
          sortTailwindcss: {
            stylesheet: resolvePackagePath('tests/fixtures/tailwind.css'),
          },
        },
      ],
    },
    {
      description: `Should accept markdown when prose/html formatting controls are provided`,
      filename: 'notes.md',
      name: 'prose and embedded formatting options',
      // eslint-disable-next-line antfu/indent-unindent
      code: $`
        # Title

        Short paragraph that fits.
      `,
      options: [
        {
          embeddedLanguageFormatting: 'off',
          htmlWhitespaceSensitivity: 'ignore',
          insertFinalNewline: false,
          proseWrap: 'preserve',
          useConfig: false,
        },
      ],
    },
    {
      description: `Should accept Vue files when vueIndentScriptAndStyle is true`,
      filename: 'component.vue',
      name: 'vue indent script and style',
      code: $`
        <template>
          <div>
            <span>Hello</span>
          </div>
        </template>
        <script>
          export default {
            name: "App",
          };
        </script>
        <style>
          .root {
            color: red;
          }
        </style>
      `,
      options: [
        {
          insertFinalNewline: false,
          useConfig: false,
          vueIndentScriptAndStyle: true,
        },
      ],
    },
    {
      description: `Should accept multi-line object when objectWrap is set to preserve`,
      filename: 'object.js',
      name: 'object wrap preserve',
      code: $`
        const obj = {
          foo: 1,
          bar: 2,
        };
      `,
      options: [
        {
          insertFinalNewline: false,
          objectWrap: 'preserve',
          useConfig: false,
        },
      ],
    },
    {
      description: `Should accept when file matches ignorePatterns and code is already formatted`,
      filename: 'ignored/file.js',
      name: 'ignored file pattern configured',
      code: $`
        export const value = 1;
      `,
      options: [
        {
          ignorePatterns: ['**/ignored/**'],
          insertFinalNewline: false,
          useConfig: false,
        },
      ],
    },
    {
      description: `Should skip formatting when file matches ignorePatterns and code is not formatted`,
      filename: 'ignored/unformatted.js',
      name: 'ignored file keeps original text',
      code: $`
        const value = "foo"
      `,
      options: [
        {
          ignorePatterns: ['**/ignored/**'],
          insertFinalNewline: false,
          useConfig: false,
        },
      ],
    },
    {
      description: `Should skip formatting when any ignorePatterns entry matches`,
      filename: 'fixtures/vendor/a.js',
      name: 'ignored by one of multiple patterns',
      code: $`
        const value = "foo"
      `,
      options: [
        {
          ignorePatterns: ['**/generated/**', '**/vendor/**'],
          insertFinalNewline: false,
          useConfig: false,
        },
      ],
    },
    {
      description: `Should skip formatting in dot directories when rule-level ignorePatterns match`,
      filename: 'docs/.vitepress/theme/app.js',
      name: 'ignored dot directory file keeps original text',
      code: $`
        const value = "foo"
      `,
      options: [
        {
          ignorePatterns: ['**/*.js'],
          insertFinalNewline: false,
          useConfig: false,
        },
      ],
    },
    {
      description: `Should apply base options when a dot directory file matches override excludeFiles`,
      filename: 'docs/.vitepress/theme/app.css',
      name: 'overrides exclude dot directory files',
      code: $`
        .app {
          content: 'docs';
        }
      `,
      options: [
        {
          insertFinalNewline: false,
          singleQuote: true,
          useConfig: false,
          overrides: [
            {
              excludeFiles: ['**/*.css'],
              files: ['**/.vitepress/**'],
              options: {
                singleQuote: false,
              },
            },
          ],
        },
      ],
    },
    {
      description: `Should treat extglob override patterns like oxfmt`,
      filename: 'docs/vitepress/theme/app.css',
      name: 'overrides do not enable extglob syntax',
      code: $`
        .app {
          content: 'docs';
        }
      `,
      options: [
        {
          insertFinalNewline: false,
          singleQuote: true,
          useConfig: false,
          overrides: [
            {
              files: ['**/*.@(css|scss)'],
              options: {
                singleQuote: false,
              },
            },
          ],
        },
      ],
    },
    {
      description: `Should fall back to base options when file is excluded from override`,
      filename: 'tests/skip.ts',
      name: 'overrides exclude files',
      code: $`
        const obj = {
          foo: 1,
          bar: 2
        };
      `,
      options: [
        {
          insertFinalNewline: false,
          trailingComma: 'none',
          useConfig: false,
          overrides: [
            {
              excludeFiles: ['**/skip.ts'],
              files: ['**/*.ts'],
              options: {
                trailingComma: 'all',
              },
            },
          ],
        },
      ],
    },
  ],
})
