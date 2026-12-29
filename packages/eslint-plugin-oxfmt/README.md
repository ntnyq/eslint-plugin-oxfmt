# eslint-plugin-oxfmt

[![CI](https://github.com/ntnyq/eslint-plugin-oxfmt/workflows/CI/badge.svg)](https://github.com/ntnyq/eslint-plugin-oxfmt/actions)
[![NPM VERSION](https://img.shields.io/npm/v/eslint-plugin-oxfmt.svg)](https://www.npmjs.com/package/eslint-plugin-oxfmt)
[![NPM DOWNLOADS](https://img.shields.io/npm/dy/eslint-plugin-oxfmt.svg)](https://www.npmjs.com/package/eslint-plugin-oxfmt)
[![LICENSE](https://img.shields.io/github/license/ntnyq/eslint-plugin-oxfmt.svg)](https://github.com/ntnyq/eslint-plugin-oxfmt/blob/main/LICENSE)

> An ESLint plugin for formatting code with [oxfmt](https://github.com/oxc-project/oxc) - A blazing fast formatter powered by Rust.

Maintained in the [eslint-plugin-oxfmt monorepo](https://github.com/ntnyq/eslint-plugin-oxfmt). See the root README for development and release instructions.

## Features

- ⚡️ **Blazing Fast** - Powered by [oxfmt](https://github.com/oxc-project/oxc), written in Rust
- 🔧 **Auto-fix** - Automatically format code on save or via ESLint's fix command
- 🎯 **ESLint Integration** - Seamlessly integrates with ESLint v9+ flat config
- 📦 **Zero Config** - Works out of the box with sensible defaults
- 🧩 **Config File Discovery** - Auto-discovers `.oxfmtrc.json`, `.oxfmtrc.jsonc`, and `oxfmt.config.{ts,mts}`
- 📝 **EditorConfig Integration** - Respects a subset of `.editorconfig` options via [oxfmt's strategy](https://oxc.rs/docs/guide/usage/formatter/config#editorconfig)
- 🎨 **Highly Configurable** - Supports all oxfmt formatting options
- 🌐 **Multi-language Support** - JavaScript, TypeScript, JSX, TSX and [more](https://oxc.rs/docs/guide/usage/formatter.html#supported-languages)

## Requirements

- **ESLint**: `^9.5.0 || ^10.0.0` (Only supports ESLint flat config)
- **Node.js**: `^22.13.0 || >=24`
- **oxfmt**: `>= 0.85.0`

The monorepo migration aligns the Node.js requirement with `load-oxfmt-config`; Node.js 20 is no longer supported.

## Installation

```shell
npm install -D oxfmt eslint-plugin-oxfmt
```

```shell
yarn add -D oxfmt eslint-plugin-oxfmt
```

```shell
pnpm add -D oxfmt eslint-plugin-oxfmt
```

## Usage

### Quick Start

Add the plugin to your ESLint flat config file:

```js
// eslint.config.mjs
import pluginOxfmt from 'eslint-plugin-oxfmt'

export default [
  {
    ...pluginOxfmt.configs.recommended,
    files: ['**/*.{js,ts,mjs,cjs,jsx,tsx}'],
  },
]
```

`recommended` includes `eslint-parser-plain` as `languageOptions.parser` for convenience.

If you need parser-agnostic composition (for example to keep `jsonc-eslint-parser` from another config), use the dedicated preset:

```js
// eslint.config.mjs
import pluginOxfmt from 'eslint-plugin-oxfmt'

export default [
  {
    ...pluginOxfmt.configs.recommendedWithoutParser,
    files: ['**/*.{js,ts,mjs,cjs,jsx,tsx,json,jsonc}'],
  },
]
```

For CLI-like ignore/config behavior, use `cliParity`:

```js
// eslint.config.mjs
import pluginOxfmt from 'eslint-plugin-oxfmt'

export default [
  {
    ...pluginOxfmt.configs.cliParity,
    files: ['**/*.{js,ts,mjs,cjs,jsx,tsx,svelte,json,jsonc,yaml,yml}'],
  },
]
```

`cliParity` is parser-agnostic. For non-JS extensions (for example `svelte`, `json`, `yaml`), also configure a suitable `languageOptions.parser` (such as `eslint-parser-plain`) in that config block.

### Custom Configuration

You can customize the formatting options by configuring the rule:

```js
// eslint.config.mjs
import pluginOxfmt from 'eslint-plugin-oxfmt'

export default [
  {
    ...pluginOxfmt.configs.recommended,
    files: ['**/*.{js,ts,mjs,cjs,jsx,tsx}'],
    rules: {
      'oxfmt/oxfmt': [
        'error',
        {
          arrowParens: 'avoid',
          bracketSameLine: false,
          bracketSpacing: true,
          configPath: 'configs/.oxfmtrc.json',
          embeddedLanguageFormatting: 'auto',
          endOfLine: 'lf',
          experimentalOperatorPosition: 'end',
          htmlWhitespaceSensitivity: 'css',
          ignorePatterns: ['**/dist/**', '**/.next/**'],
          insertFinalNewline: true,
          jsxSingleQuote: false,
          objectWrap: 'preserve',
          printWidth: 100,
          proseWrap: 'preserve',
          quoteProps: 'as-needed',
          semi: false,
          singleAttributePerLine: false,
          singleQuote: true,
          sortPackageJson: { sortScripts: true },
          tabWidth: 2,
          trailingComma: 'all',
          useConfig: false,
          useTabs: false,
          vueIndentScriptAndStyle: false,
          jsdoc: {
            commentLineStrategy: 'singleLine',
            lineWrappingStyle: 'greedy',
            separateTagGroups: false,
          },
          sortImports: {
            newlinesBetween: true,
            order: 'asc',
          },
          sortTailwindcss: {
            attributes: ['class', 'className', ':class'],
            functions: ['clsx', 'cn'],
            preserveDuplicates: false,
            preserveWhitespace: false,
          },
        },
      ],
    },
  },
]
```

## Configuration Options

All options are optional and default to sensible values.

### Plugin Options

| Option                       | Type                                             | Default | Description                                                                                                                                                                                                  |
| ---------------------------- | ------------------------------------------------ | ------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| `useCache`                   | `boolean`                                        | `true`  | Reuse loaded configuration and ignore caches. Set to `false` to reload them for each formatting request.                                                                                                     |
| `useCliConfig`               | `boolean`                                        | `false` | Reject conflicting configs during discovery and start EditorConfig lookup at ESLint `cwd`. Enabled by `cliParity`.                                                                                           |
| `useConfig`                  | `boolean`                                        | `true`  | Load `.oxfmtrc.json`, `.oxfmtrc.jsonc`, or `oxfmt.config.{ts,mts,cts,js,mjs,cjs}` via `load-oxfmt-config`. Set to `false` to rely only on inline options.                                                    |
| `configPath`                 | `string`                                         | —       | Custom path to an oxfmt config file. Relative paths resolve from ESLint `cwd`; absolute paths are used as-is. Explicit `configPath` accepts `.json`, `.jsonc`, `.ts`, `.mts`, `.cts`, `.js`, `.mjs`, `.cjs`. |
| `editorconfig`               | `boolean \| { onlyCwd?: boolean; cwd?: string }` | `true`  | Control `.editorconfig` loading. Use `false` to disable, or object form for advanced resolution strategy.                                                                                                    |
| `ignorePath`                 | `string \| string[]`                             | —       | Ignore file path(s) for CLI-style ignore resolution (same role as CLI `--ignore-path`).                                                                                                                      |
| `noIgnore`                   | `boolean \| IgnoreKind \| IgnoreKind[]`          | `false` | Disable selected ignore sources, matching the CLI `--no-ignore` flag.                                                                                                                                        |
| `withNodeModules`            | `boolean`                                        | `false` | Include files under `node_modules` during ignore checks.                                                                                                                                                     |
| `disableNestedConfig`        | `boolean`                                        | `false` | Disable nested config discovery and resolve config from `cwd` / `configPath` only.                                                                                                                           |
| `respectOxfmtDefaultIgnores` | `boolean`                                        | `true`  | Respect oxfmt default ignores (`.gitignore`, `.prettierignore`, default ignored directories, default ignored lockfiles).                                                                                     |

> Note: `cwd` is taken from ESLint automatically; you usually do not need to set it manually.
> `.editorconfig` merge behavior follows oxfmt's documented strategy: https://oxc.rs/docs/guide/usage/formatter/config#editorconfig

### Ignore sources

Set the rule option `noIgnore` to one of the following values or an array of
them. For example, `noIgnore: ['vcs', 'config']` corresponds to
`--no-ignore=vcs,config` and keeps ignore files from the `cli` group active.

| IgnoreKind | Sources disabled                                  |
| ---------- | ------------------------------------------------- |
| `'vcs'`    | `.gitignore` and `.git/info/exclude`              |
| `'cli'`    | `.prettierignore` and explicit `ignorePath` files |
| `'config'` | Rule and config `ignorePatterns`                  |
| `'all'`    | All three groups, equivalent to `true`            |

Built-in directory and lockfile exclusions still apply. Use `withNodeModules: true`
to include dependencies. With `useConfig` enabled, the plugin still loads
formatting options and overrides. It validates config `ignorePatterns` even
when `noIgnore` disables matching.

### Config Discovery & Precedence

`OxfmtRuleOptions` is exported for typed rule configuration. `cwd` comes from
ESLint and the target filename comes from the linted file; neither is a rule
option. `OxfmtWorkerOptions` adds the internal working-directory context.
The historical `RuleOxfmtOptions` type remains available for compatibility.
The existing `./rule-options` exports also preserve string-based custom group
inputs; the new root `OxfmtRuleOptions` type follows the rule schema strictly.

Configuration caches persist for the worker's lifetime. Set `useCache: false`
when configuration or ignore files may change during a long-running process.
Native ESM helper imports still follow Node.js module caching, as described in
the [loader documentation](../load-oxfmt-config/README.md#caching-behavior).

When `useConfig` is `true`, the plugin loads config using
`loadOxfmtConfigForFile()` from `load-oxfmt-config`. EditorConfig sections are
matched relative to their own directory, including when the oxfmt config is in
a nested package. Matching sections apply in source order, and basename patterns
such as `[*.js]` also match files in descendant directories.

- Config discovery order (from the formatted file's directory, walking upward): `.oxfmtrc.json` → `.oxfmtrc.jsonc` → `oxfmt.config.ts` → `oxfmt.config.mts`
- Only the nearest `.editorconfig` from the lookup directory is loaded. Its root and section values provide fallbacks for fields unset by the oxfmt config.
- By default, EditorConfig lookup starts at the config lookup directory. With `useCliConfig: true`, it starts at ESLint `cwd`, automatic discovery rejects multiple configs in the same directory, and both `.json` and `.jsonc` configs accept comments and trailing commas.
- Set `editorconfig: false` to disable `.editorconfig` merging
- Set `editorconfig: { onlyCwd: true }` to read only the lookup directory's `.editorconfig`
- Set `editorconfig: { cwd: '/path/to/base' }` to customize editorconfig resolution base directory
- `configPath` overrides discovery and directly targets the specified config file
- `configPath` supports explicit file paths with extensions: `.json`, `.jsonc`, `.ts`, `.mts`, `.cts`, `.js`, `.mjs`, `.cjs`
- ESLint rule options generally take highest priority because inline rule options are merged after loaded config.
- Rule-level `ignorePatterns` are resolved relative to ESLint `cwd`; config-level `ignorePatterns` are resolved relative to the resolved config file directory and reject parent-directory (`..`) path segments.
- Providing rule-level `ignorePatterns` replaces config-level patterns, including `[]` to clear them. Default ignores still apply independently.
- `respectOxfmtDefaultIgnores: false` disables default directories, lockfiles, and ignore files, while retaining config-level `ignorePatterns` when `useConfig` is enabled.
- When `useConfig` is `true`, config `overrides` are applied first and rule-level `overrides` are appended after them (later entries win on conflicts).
- Invalid `files` or `excludeFiles` override glob patterns are reported as formatting errors.
- When `useConfig` is `false`, config discovery and config `ignorePatterns` are skipped, while global ignores still apply when `respectOxfmtDefaultIgnores` is enabled.

For detailed behavior, see:

- [Oxfmt configuration](https://oxc.rs/docs/guide/usage/formatter/config)
- [Oxfmt `.editorconfig` strategy](https://oxc.rs/docs/guide/usage/formatter/config#editorconfig)

### Basic Options

| Option           | Type       | Default | Description                                                                                                                                                                                  |
| ---------------- | ---------- | ------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `semi`           | `boolean`  | `true`  | Add semicolons at the end of statements                                                                                                                                                      |
| `singleQuote`    | `boolean`  | `false` | Use single quotes instead of double quotes                                                                                                                                                   |
| `tabWidth`       | `number`   | `2`     | Number of spaces per indentation level                                                                                                                                                       |
| `useTabs`        | `boolean`  | `false` | Use tabs for indentation                                                                                                                                                                     |
| `printWidth`     | `number`   | `100`   | Maximum line length for wrapping                                                                                                                                                             |
| `ignorePatterns` | `string[]` | `[]`    | Glob patterns to skip formatting. Rule option patterns are resolved from ESLint cwd; config file patterns are resolved from the config file directory and cannot contain `..` path segments. |

### Trailing Commas

| Option          | Type                       | Default | Description                  |
| --------------- | -------------------------- | ------- | ---------------------------- |
| `trailingComma` | `'all' \| 'es5' \| 'none'` | `'all'` | Where to add trailing commas |

### Arrow Functions

| Option        | Type                  | Default    | Description                                              |
| ------------- | --------------------- | ---------- | -------------------------------------------------------- |
| `arrowParens` | `'always' \| 'avoid'` | `'always'` | Include parentheses around sole arrow function parameter |

### JSX Options

| Option                   | Type      | Default | Description                            |
| ------------------------ | --------- | ------- | -------------------------------------- |
| `jsxSingleQuote`         | `boolean` | `false` | Use single quotes in JSX attributes    |
| `bracketSameLine`        | `boolean` | `false` | Put `>` on the same line in JSX        |
| `singleAttributePerLine` | `boolean` | `false` | Force single attribute per line in JSX |

### Vue SFC Options

| Option                    | Type      | Default | Description                                      |
| ------------------------- | --------- | ------- | ------------------------------------------------ |
| `vueIndentScriptAndStyle` | `boolean` | `false` | Indent code inside `<script>` / `<style>` in Vue |

### Object Formatting

| Option           | Type                                        | Default       | Description                                      |
| ---------------- | ------------------------------------------- | ------------- | ------------------------------------------------ |
| `bracketSpacing` | `boolean`                                   | `true`        | Print spaces between brackets in object literals |
| `quoteProps`     | `'as-needed' \| 'consistent' \| 'preserve'` | `'as-needed'` | When to quote object property names              |
| `objectWrap`     | `'preserve' \| 'collapse'`                  | `'preserve'`  | How to wrap object literals                      |

### Line Endings

| Option               | Type                     | Default | Description                          |
| -------------------- | ------------------------ | ------- | ------------------------------------ |
| `endOfLine`          | `'lf' \| 'crlf' \| 'cr'` | `'lf'`  | Line ending character(s)             |
| `insertFinalNewline` | `boolean`                | `true`  | Insert a newline at the end of files |

### Prose / HTML

| Option                       | Type                                | Default      | Description                                              |
| ---------------------------- | ----------------------------------- | ------------ | -------------------------------------------------------- |
| `embeddedLanguageFormatting` | `'auto' \| 'off'`                   | `'auto'`     | Format embedded code blocks (e.g., JS-in-Vue, CSS-in-JS) |
| `htmlWhitespaceSensitivity`  | `'css' \| 'ignore' \| 'strict'`     | `'css'`      | Global whitespace sensitivity for HTML-like languages    |
| `proseWrap`                  | `'always' \| 'never' \| 'preserve'` | `'preserve'` | Control prose wrapping in Markdown/MDX                   |

### JSDoc Options

Use `jsdoc` to enable and configure JSDoc comment formatting. Pass `true` to enable defaults, or pass an object for custom behavior (for example `jsdoc: {}`).

| Option                              | Type                                    | Default        | Description                                            |
| ----------------------------------- | --------------------------------------- | -------------- | ------------------------------------------------------ |
| `jsdoc.commentLineStrategy`         | `'singleLine' \| 'multiline' \| 'keep'` | `'singleLine'` | Comment block style policy                             |
| `jsdoc.lineWrappingStyle`           | `'greedy' \| 'balance'`                 | `'greedy'`     | Wrapping strategy for long descriptions                |
| `jsdoc.addDefaultToDescription`     | `boolean`                               | `true`         | Append default values to `@param` descriptions         |
| `jsdoc.bracketSpacing`              | `boolean`                               | `false`        | Add spaces inside JSDoc type braces                    |
| `jsdoc.capitalizeDescriptions`      | `boolean`                               | `true`         | Capitalize the first letter of tag descriptions        |
| `jsdoc.descriptionTag`              | `boolean`                               | `false`        | Emit `@description` tag instead of inline description  |
| `jsdoc.descriptionWithDot`          | `boolean`                               | `false`        | Add a trailing dot to the end of descriptions          |
| `jsdoc.keepUnparsableExampleIndent` | `boolean`                               | `false`        | Preserve indentation in unparsable `@example` code     |
| `jsdoc.preferCodeFences`            | `boolean`                               | `false`        | Prefer fenced code blocks over 4-space indentation     |
| `jsdoc.separateReturnsFromParam`    | `boolean`                               | `false`        | Add a blank line between final `@param` and `@returns` |
| `jsdoc.separateTagGroups`           | `boolean`                               | `false`        | Add blank lines between different tag groups           |

Tip: `jsdoc: true` is equivalent to enabling JSDoc with default settings.

### Advanced Options

| Option            | Type                | Default  | Description                                                                  |
| ----------------- | ------------------- | -------- | ---------------------------------------------------------------------------- |
| `sortImports`     | `boolean \| object` | disabled | Experimental import sorting configuration                                    |
| `sortPackageJson` | `boolean \| object` | `true`   | Experimental package.json sorting (object form: `{ sortScripts?: boolean }`) |
| `sortTailwindcss` | `boolean \| object` | disabled | Experimental Tailwind CSS class sorting (enable with `{}` for defaults)      |
| `astro`           | `boolean \| object` | native   | Configure `.astro` files and opt into Astro code blocks in MDX               |
| `svelte`          | `boolean \| object` | native   | Configure `.svelte` files and opt into Svelte code blocks in MDX             |

#### Import sorting (`sortImports`)

Use `sortImports: true` to enable import sorting with defaults, or pass an object to customize behavior.

Available keys:

- `customGroups`: Ordered custom group definitions `{ elementNamePattern?: string[]; groupName?: string; modifiers?: string[]; selector?: string }[]`
- `groups`: Ordered group list. Nested arrays sort together, using their listed order to break ties between imports from the same source. Use `{ newlinesBetween: boolean }` to control blank lines at a group boundary.
- `ignoreCase`: Ignore case when sorting (default `true`)
- `internalPattern`: Glob patterns for internal imports
- `newlinesBetween`: Insert blank lines between groups (default `true`)
- `order`: Sort import sources in `'asc'` or `'desc'` order (default `'asc'`). Both directions preserve group order and the tie-break order.
- `partitionByComment`: Split groups by comments (default `false`)
- `partitionByNewline`: Split groups by blank lines (default `false`)
- `sortSideEffects`: Sort side-effect imports (default `false`)

#### package.json sorting (`sortPackageJson`)

- Boolean to toggle (default `true`).
- Object form: `{ sortScripts?: boolean }` (default `false`).

#### Tailwind CSS class sorting

Enable experimental Tailwind CSS class sorting powered by `prettier-plugin-tailwindcss` (set `sortTailwindcss: true` for defaults, or pass an object for custom options):

```js
// eslint.config.mjs
import pluginOxfmt from 'eslint-plugin-oxfmt'

export default [
  {
    ...pluginOxfmt.configs.recommended,
    files: ['**/*.{js,ts,jsx,tsx}'],
    rules: {
      'oxfmt/oxfmt': [
        'error',
        {
          sortTailwindcss: {},
        },
      ],
    },
  },
]
```

You can pass the Tailwind plugin options to control which attributes/functions are sorted or keep duplicates:

```json
{
  "sortTailwindcss": {
    "attributes": ["class", "className", ":class"],
    "config": "./tailwind.config.js",
    "functions": ["clsx", "cn"],
    "preserveDuplicates": false,
    "preserveWhitespace": false,
    "stylesheet": "./src/app.css"
  }
}
```

Paths in `sortTailwindcss.config` and `sortTailwindcss.stylesheet` are resolved relative to the oxfmt config file when set in that file or its overrides. Paths set in ESLint rule options or rule-level overrides are resolved relative to ESLint `cwd`. Absolute paths are used directly.

## Language associations

Use `associations` in your oxfmt config or inline rule options to format files
as a language regardless of their extension:

```js
// eslint.config.mjs
import pluginOxfmt from 'eslint-plugin-oxfmt'

export default [
  {
    ...pluginOxfmt.configs.recommended,
    files: ['**/*.{html,wxml,conf}'],
    rules: {
      'oxfmt/oxfmt': [
        'error',
        {
          associations: [
            {
              excludeFiles: ['index.html'],
              files: ['**/*.html'],
              language: 'angular-html',
            },
            {
              files: ['**/*.wxml'],
              language: 'html',
            },
            {
              files: ['**/*.conf'],
              language: 'json',
            },
          ],
        },
      ],
    },
  },
]
```

Each entry requires `files: string[]` and `language`; `excludeFiles: string[]`
is optional. Later matching entries win. Languages are `javascript`, `jsx`,
`typescript`, `tsx`, `json`, `jsonc`, `json5`, `css`, `scss`, `less`, `graphql`,
`yaml`, `markdown`, `toml`, `html`, `angular-html`, `vue`, `svelte`, `astro`,
`handlebars`, and `mdx`.

Config associations match paths relative to the resolved config directory.
For files outside that directory, their absolute paths are matched.
Inline associations match relative to ESLint `cwd` and replace config
associations entirely; `associations: []` clears them. `useConfig: false` keeps
inline associations active. Ignores, EditorConfig, and overrides use the original
file path. Upstream's excluded lockfiles remain excluded. Associations do not
change ESLint file discovery or enable optional formatters automatically.

### Svelte options

Oxfmt formats `.svelte` files natively, even with `svelte: false`. To skip these
files, use `ignorePatterns: ['**/*.svelte']`. Setting `svelte: true` resets
inherited Svelte options to their defaults.

With `embeddedLanguageFormatting: 'off'`, Oxfmt preserves the contents of
`<script>` and `<style>` but still formats template expressions and block
headers such as `{#if count > 0}`.

To format Svelte code blocks in MDX, install the optional peer `svelte` (`^5.0.0`)
and set `svelte: true` or pass an options object. These blocks are disabled by
default and can be disabled in an override with `svelte: false`.

| Option                        | Type      | Default                           | Description                                                                                                   |
| ----------------------------- | --------- | --------------------------------- | ------------------------------------------------------------------------------------------------------------- |
| `svelte.allowShorthand`       | `boolean` | `true`                            | Allow shorthand when the attribute and expression names match                                                 |
| `svelte.indentScriptAndStyle` | `boolean` | `true`                            | Indent code inside script and style tags                                                                      |
| `svelte.sortOrder`            | `string`  | `'options-scripts-markup-styles'` | Join all four section names with hyphens in the desired order, or use `'none'` to preserve the original order |

### Astro options

Oxfmt formats `.astro` files natively with no extra dependencies, even with
`astro: false`. To skip these files, use `ignorePatterns: ['**/*.astro']`.
Setting `astro: true` resets inherited Astro options to their defaults.

Astro code blocks in MDX are disabled by default. To format them, install the
optional peer `@astrojs/compiler-rs` (`^0.5.0 || ^0.6.0`) and set `astro: true`
or pass an Astro options object. Set `astro: false` to disable them in an override.

| Option                  | Type                        | Default | Description                                                                                              |
| ----------------------- | --------------------------- | ------- | -------------------------------------------------------------------------------------------------------- |
| `astro.allowShorthand`  | `boolean`                   | unset   | Normalize matching identifier attributes to shorthand or explicit form; unset preserves the written form |
| `astro.compressHTML`    | `'jsx' \| 'html' \| 'none'` | `'jsx'` | Match Astro compiler whitespace collapsing                                                               |
| `astro.skipFrontmatter` | `boolean`                   | `false` | Preserve frontmatter without formatting                                                                  |

With `astro.compressHTML: 'jsx'`, template attributes follow `jsxSingleQuote`.
The `'html'` and `'none'` modes use HTML layout. All three modes honor
`htmlWhitespaceSensitivity`. In `'jsx'` mode, `'ignore'` can remove visible
spaces around inline elements, turning `a <i>x</i> b` into `a<i>x</i>b`.

With `embeddedLanguageFormatting: 'off'`, Oxfmt preserves `<script>` and `<style>`
bodies and still formats frontmatter and `{}` expressions. Set
`astro.skipFrontmatter: true` to preserve frontmatter.

## File-specific overrides

Use `overrides` to apply different oxfmt options per file glob (later entries win on conflicts):

Patterns without `/`, such as `*.ts`, also match files in subdirectories.
Use `./*.ts` to match only the base directory.

Overrides and associations interpret leading `!` after path normalization.
For example, `!keep.js` becomes `**/!keep.js` and matches files named `!keep.js`
at any depth. `./!keep.js` matches every file except `keep.js`
in the base directory. Each leading `!` reverses the match, so `!!src/**`
behaves like `src/**`.

Each pattern in `files` is evaluated independently. A file matches if any
pattern matches. Use `excludeFiles` to exclude files from that selection.

A trailing `/**` requires a descendant. For example, `**/*.js/**` matches
`dir.js/lib/a.js` but skips `src/a.js`.

Matching overrides merge nested option objects. Arrays and boolean values
replace inherited values. Malformed external override
structures are reported with the configuration file path.

Embedded code uses the options of the containing file. For example, a `*.css`
override does not apply to a `<style>` block in a Vue file.

Config-file overrides match paths relative to the config directory. For files
outside the directory of an explicit `configPath`, override globs match the
absolute file path, as in the oxfmt CLI.

```js
// eslint.config.mjs
import pluginOxfmt from 'eslint-plugin-oxfmt'

export default [
  {
    ...pluginOxfmt.configs.recommended,
    files: ['**/*.{js,ts,jsx,tsx}'],
    rules: {
      'oxfmt/oxfmt': [
        'error',
        {
          overrides: [
            {
              excludeFiles: ['**/fixtures/**'],
              files: ['**/*.test.ts'],
              options: {
                semi: false,
                trailingComma: 'none',
              },
            },
            {
              files: ['packages/**/src/**/*.{ts,tsx}'],
              options: {
                printWidth: 90,
                sortImports: {
                  newlinesBetween: true,
                },
              },
            },
          ],
        },
      ],
    },
  },
]
```

## Rules

### `oxfmt/oxfmt`

This plugin provides a single rule that formats your code using oxfmt.

- Recommended: `error`
- Fixable: Yes (automatically applies formatting)
- Type: Layout

## CLI parity mode

`oxfmt/cli-parity` tries to match `oxfmt` CLI behavior for files processed by ESLint.

It respects:

- `.oxfmtrc.json`
- `.oxfmtrc.jsonc`
- `oxfmt.config.{ts,mts,cts,js,mjs,cjs}`
- `.editorconfig`
- `ignorePatterns`
- `.gitignore`
- parent `.gitignore`
- `.git/info/exclude`
- `.prettierignore`
- default ignored directories
- default ignored lockfiles

Note: ESLint still controls file discovery. Files excluded by ESLint will never reach this rule.

### Limitations

#### Override and association globs

- The plugin matches `?` and character classes by Unicode code point. The
  oxfmt CLI matches individual UTF-8 bytes. For example, `中.js` matches
  `?.js` and `[一-龥].js` in the plugin and `???.js` in the CLI. Use literal
  names or `*` when filenames may contain non-ASCII characters.
- Brace expansion can join two stars into a recursive `**` in the plugin.
  For example, `src/{*,lib}*/a.js` also matches `src/a.js` in the plugin.
  Write `src/*/a.js` to require exactly one directory in both tools.
- Removing empty or single-alternative braces can expose a leading `!`.
  The plugin treats `{!src}/**` and `{}!src/**`
  as `!src/**`, so both patterns also match `test/a.js`. The oxfmt CLI treats
  the `!` in these patterns literally. To match files under `!src` consistently,
  escape the exclamation mark with `\\!src/**` in a JSON or JavaScript string.
- The plugin uses esmatch's Unicode-aware POSIX classes.
  `a[[:digit:]].js` matches both `a1.js` and `a１.js` (fullwidth digit).
  The oxfmt CLI treats `[:digit:]` as ordinary bracket syntax. Unknown class
  names such as `[[:unknown:]]` can cause a plugin error. Use ranges such as
  `[0-9]` for consistent matching.
- The plugin rejects unmatched closing brackets or braces and reversed
  ranges such as `[z-a]` that the CLI accepts. The CLI rejects a trailing
  unpaired backslash that the plugin accepts. Escape literal delimiters
  and write ranges in ascending order.

#### Configuration loading and validation

- The plugin validates formatter option values in external overrides when an
  override applies to a linted file. The oxfmt CLI can report invalid values in
  overrides whose globs match none of the target files.
- Cached ESM or TypeScript config exports can survive a validation error. See
  [module caching limitations](../load-oxfmt-config/README.md#limitations).

## Integration

### Parser Compatibility

- `recommended`: forces `eslint-parser-plain` for matched files
- `recommendedWithoutParser`: parser-agnostic (safe to compose with language-specific parsers)
- `cliParity`: parser-agnostic preset tuned for CLI-like config/ignore behavior

When composing shareable configs, prefer `recommendedWithoutParser` if parser ownership belongs to another preset.

### Format on Save in VS Code

Add this to your `.vscode/settings.json`:

```json
{
  "editor.codeActionsOnSave": {
    "source.fixAll.eslint": "explicit"
  },
  "eslint.validate": [
    "javascript",
    "javascriptreact",
    "typescript",
    "typescriptreact"
  ]
}
```

## Supported languages

- Check [Oxfmt - Supported languages](https://oxc.rs/docs/guide/usage/formatter.html#supported-languages)

## Why oxfmt?

[oxfmt](https://github.com/oxc-project/oxc) is a modern, blazing-fast formatter written in Rust as part of the [Oxc project](https://oxc-project.github.io/). It aims to be a drop-in replacement for Prettier with significantly better performance.

### Benefits

- **Performance**: 50-100x faster than Prettier
- **Compatibility**: Designed to be Prettier-compatible
- **Modern**: Built with modern JavaScript/TypeScript in mind
- **Maintained**: Part of the actively developed Oxc project

## Related Projects

- [oxc](https://github.com/oxc-project/oxc) - The Oxidation Compiler
- [oxlint](https://github.com/oxc-project/oxc) - A fast linter
- [ESLint](https://eslint.org/) - Pluggable JavaScript linter

## License

[MIT](https://github.com/ntnyq/eslint-plugin-oxfmt/blob/main/LICENSE) License © 2025-PRESENT [ntnyq](https://github.com/ntnyq)
