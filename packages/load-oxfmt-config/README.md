<p align="center">
  <img src="https://raw.githubusercontent.com/ntnyq/eslint-plugin-oxfmt/main/assets/logo.svg" alt="" width="112" />
</p>

<h1 align="center">load-oxfmt-config</h1>

<p align="center">
  Load and resolve oxfmt configuration files, including explicit JS/TS config paths, and merge supported <code>.editorconfig</code> settings for <a href="https://oxc.rs/docs/guide/usage/formatter.html">oxfmt</a>.
</p>

<p align="center">
  <a href="https://github.com/ntnyq/eslint-plugin-oxfmt">Repository</a>
  ·
  <a href="https://github.com/ntnyq/eslint-plugin-oxfmt/blob/main/packages/eslint-plugin-oxfmt/README.md">ESLint Plugin</a>
</p>

<p align="center">
  <a href="https://github.com/ntnyq/eslint-plugin-oxfmt/actions/workflows/ci.yml"><img src="https://github.com/ntnyq/eslint-plugin-oxfmt/actions/workflows/ci.yml/badge.svg" alt="CI" /></a>
  <a href="https://www.npmjs.com/package/load-oxfmt-config"><img src="https://img.shields.io/npm/v/load-oxfmt-config.svg" alt="NPM VERSION" /></a>
  <a href="https://www.npmjs.com/package/load-oxfmt-config"><img src="https://img.shields.io/npm/dy/load-oxfmt-config.svg" alt="NPM DOWNLOADS" /></a>
  <a href="https://github.com/ntnyq/eslint-plugin-oxfmt/blob/main/LICENSE"><img src="https://img.shields.io/github/license/ntnyq/eslint-plugin-oxfmt.svg" alt="LICENSE" /></a>
</p>

## Features

- 🔍 **Auto-discovery** - Automatically searches for config files in current and parent directories
- 📦 **Multiple formats** - Auto-discovers `.oxfmtrc.json`, `.oxfmtrc.jsonc`, `oxfmt.config.ts`, and `oxfmt.config.mts`, and also supports explicit `.json` / `.jsonc` / `.js` / `.mjs` / `.cjs` / `.ts` / `.mts` / `.cts` config paths
- 🧩 **EditorConfig fallback** - Merges supported `.editorconfig` fields into the returned oxfmt config result
- 🚫 **Ignore resolution** - Resolves ignore status with oxfmt CLI-like global + config-scoped semantics
- ⚡ **Built-in caching** - Caches both file resolution and parsed configs for optimal performance
- 🎯 **TypeScript support** - Fully typed with comprehensive type definitions
- 🛠️ **Flexible API** - Support explicit config paths or automatic discovery

## Install

```shell
npm install oxfmt load-oxfmt-config
```

```shell
yarn add oxfmt load-oxfmt-config
```

```shell
pnpm add oxfmt load-oxfmt-config
```

> `oxfmt >=0.85.0` is a peer dependency and is installed alongside this package.
> Node.js `^22.13.0 || >=24` is supported.

## Usage

### Basic Usage

Load config from current directory or parent directories:

```ts
import { loadOxfmtConfig } from 'load-oxfmt-config'

// Automatically searches for oxfmt config files and the nearest .editorconfig
const result = await loadOxfmtConfig()

console.log(result.config) // { printWidth: 80, ... }
```

### Merge With `.editorconfig`

```ts
import { loadOxfmtConfig } from 'load-oxfmt-config'

const result = await loadOxfmtConfig({ cwd: '/path/to/project' })

// Returns one merged static config object
console.log(result.config)
// {
//   tabWidth: 2,
//   printWidth: 100,
//   overrides: [
//     { files: ['src/**/*.ts'], options: { printWidth: 120 } }
//   ]
// }
```

### Specify Working Directory

```ts
import { loadOxfmtConfig } from 'load-oxfmt-config'

const result = await loadOxfmtConfig({
  cwd: '/path/to/project',
})
```

### Resolve EditorConfig for One File

Use `loadOxfmtConfigForFile()` when formatting a specific file, especially when
its oxfmt config and `.editorconfig` live in different directories:

```ts
import { loadOxfmtConfigForFile } from 'load-oxfmt-config'

const result = await loadOxfmtConfigForFile({
  cwd: '/path/to/project',
  filepath: 'packages/app/src/index.ts',
})
```

This accepts the same options as `loadOxfmtConfig()`, with `filepath` required.
EditorConfig sections are matched relative to their own directory and applied
in source order, including later `[*]` sections. The resulting EditorConfig
defaults are merged below explicit oxfmt root options. Explicit oxfmt `overrides`
remain in the returned config and must still be applied by the caller, relative
to `result.dirname`. Config metadata retains the same meaning as in the static API.

### Get Config Metadata

```ts
import { loadOxfmtConfig } from 'load-oxfmt-config'

const result = await loadOxfmtConfig({ cwd: '/path/to/project' })

console.log(result.config) // merged oxfmt options
console.log(result.filepath) // /path/to/project/.oxfmtrc.json (or undefined)
console.log(result.dirname) // /path/to/project (or undefined)
```

### Resolve Ignore Status

```ts
import { isOxfmtIgnored } from 'load-oxfmt-config'

const result = await isOxfmtIgnored({
  cwd: '/path/to/project',
  filepath: '/path/to/project/src/generated/foo.ts',
})

console.log(result)
// { ignored: true, reason: 'config-ignore-patterns' }
```

### Explicit Config Path

```ts
import { loadOxfmtConfig } from 'load-oxfmt-config'

// Relative path (resolved relative to cwd)
const result = await loadOxfmtConfig({
  configPath: 'configs/.oxfmtrc.json',
  cwd: '/path/to/project',
})

// Absolute path
const absoluteResult = await loadOxfmtConfig({
  configPath: '/absolute/path/to/.oxfmtrc.json',
})
```

### Disable `.editorconfig`

```ts
import { loadOxfmtConfig } from 'load-oxfmt-config'

// Skip .editorconfig reading entirely
const result = await loadOxfmtConfig({
  editorconfig: false,
})
```

### Limit `.editorconfig` to `cwd`

```ts
import { loadOxfmtConfig } from 'load-oxfmt-config'

// Only look in the cwd directory itself, no upward traversal
const result = await loadOxfmtConfig({
  editorconfig: { onlyCwd: true },
})
```

### Override `.editorconfig` Search Directory

```ts
import { loadOxfmtConfig } from 'load-oxfmt-config'

// Search .editorconfig from a custom directory instead of the config file's directory
const result = await loadOxfmtConfig({
  editorconfig: {
    cwd: '/path/to/editorconfig-dir',
  },
})
```

### Disable Caching

```ts
import { loadOxfmtConfig } from 'load-oxfmt-config'

// Force reload from disk, bypassing cache
const result = await loadOxfmtConfig({
  useCache: false,
})
```

### Path Resolution Only

```ts
import { resolveOxfmtrcPath } from 'load-oxfmt-config'

// Only resolve the config file path without loading it
const configPath = await resolveOxfmtrcPath(process.cwd())

console.log(configPath) // '/path/to/.oxfmtrc.json' or undefined
```

## API

### `loadOxfmtConfig(options?)`

Load and parse oxfmt configuration files, merge supported `.editorconfig` fields, and return metadata for the resolved config file.

**Parameters:**

- `options` - Optional configuration object (`LoadOxfmtConfigOptions`)

Option fields:

#### `cwd`

- **Type:** `string`
- **Default:** `process.cwd()`

Current working directory for config resolution.
By default config discovery starts here, unless `filepath` is provided.

#### `filepath`

- **Type:** `string`
- **Default:** `undefined`

Target file path for nested config resolution.
When provided (and `configPath` is not set), config discovery starts from `dirname(filepath)` and walks upward to match oxfmt per-file semantics.

#### `configPath`

- **Type:** `string`
- **Default:** `undefined`

Explicit path to the config file:

- **Relative path:** Resolved relative to `cwd`
- **Absolute path:** Used as-is
- **When provided:** Skips auto-discovery and uses this path directly

#### `disableNestedConfig`

- **Type:** `boolean`
- **Default:** `false`

Disable nested config lookup.
When `true`, config discovery is anchored to `cwd` (or explicit `configPath`) instead of `filepath`.

#### `useCache`

- **Type:** `boolean`
- **Default:** `true`

Enable in-memory caching for both path resolution and parsed config contents. When enabled:

- Config file paths are cached to avoid repeated filesystem lookups
- Parsed config objects are cached to avoid re-parsing
- Subsequent calls with the same parameters return cached results instantly

Set to `false` to force reload from disk on every call.

#### `useCliConfig`

- **Type:** `boolean`
- **Default:** `false`

Reject multiple supported configs in the same directory during automatic
discovery, accept comments and trailing commas in both `.json` and `.jsonc`
configs, and start EditorConfig lookup at `cwd`. An explicit `configPath`
still selects a single config directly. An explicit `editorconfig.cwd` still
sets the starting directory for EditorConfig.

#### `loadedConfig`

- **Type:** `LoadOxfmtConfigResult`
- **Default:** `undefined`

Reuse config contents and metadata from a previous call made with
`editorconfig: false`. This skips config discovery and reading while still
resolving EditorConfig for the new request. Supplied config contents are not
stored in the merged-config cache. This allows tools to check config ignores
before loading per-file EditorConfig defaults without evaluating JS/TS configs
twice.

#### `editorconfig`

- **Type:** `boolean | EditorconfigLoadOptions`
- **Default:** `true`

Control how `.editorconfig` files are read and merged:

- **`true`** — Read and merge the nearest `.editorconfig`, walking up from the config-discovery start directory:
  - `dirname(filepath)` when nested lookup is enabled and `filepath` is provided
  - otherwise `cwd`
- **`false`** — Disable `.editorconfig` reading entirely.
- **`EditorconfigLoadOptions`** — Enable with additional settings:

| Property  | Type      | Default     | Description                                                                                                   |
| --------- | --------- | ----------- | ------------------------------------------------------------------------------------------------------------- |
| `onlyCwd` | `boolean` | `false`     | When `true`, only look for `.editorconfig` in `cwd` itself — no upward traversal.                             |
| `cwd`     | `string`  | `undefined` | Override the directory from which `.editorconfig` resolution starts, instead of the default lookup directory. |

The historical `EditorconfigOption` type remains available as a compatibility
name for `EditorconfigLoadOptions`.

**Returns:** `Promise<LoadOxfmtConfigResult>`

- `config` - Parsed and merged oxfmt configuration object
- `filepath` - Resolved config absolute path (undefined when not found)
- `dirname` - Config directory (undefined when not found)

**Throws:** Error if config file exists but cannot be parsed.

### `resolveOxfmtrcPath(cwd, configPath?)`

Resolve the absolute path to oxfmt config file.

**Parameters:**

- `cwd` - Starting directory for resolution
- `configPath` - Optional explicit path (absolute or relative to cwd)

**Returns:** `Promise<string | undefined>` - Absolute path to config file, or `undefined` if not found.

### `isOxfmtIgnored(options)`

Resolve whether a file should be ignored with oxfmt CLI-like semantics.

**Parameters:**

- `options` - Required configuration object (`IsOxfmtIgnoredOptions`)

Option fields:

#### `cwd`

- **Type:** `string`
- **Default:** `process.cwd()`

Current working directory.
Also the base directory for default `.prettierignore` lookup.

#### `filepath`

- **Type:** `string`
- **Default:** required

File path to test.

#### `configPath`

- **Type:** `string`
- **Default:** `undefined`

Explicit oxfmt config path.
When provided, nested config lookup is disabled (same as oxfmt CLI `-c`).

#### `ignorePath`

- **Type:** `string | string[]`
- **Default:** `undefined`

Ignore files to use instead of the default cwd `.prettierignore`.
Can be passed multiple times in CLI style.
Each explicit path must exist when CLI ignores are enabled. Git ignore rules apply independently.

#### `noIgnore`

- **Type:** `boolean | IgnoreKind | IgnoreKind[]`
- **Default:** `false`

Disable ignore sources as with the oxfmt CLI flag `--no-ignore`.
For example, `noIgnore: ['vcs', 'config']` disables Git and config patterns
while keeping `.prettierignore` or the specified `ignorePath` files active.

| IgnoreKind | Sources disabled                                  |
| ---------- | ------------------------------------------------- |
| `'vcs'`    | `.gitignore` and `.git/info/exclude`              |
| `'cli'`    | `.prettierignore` and explicit `ignorePath` files |
| `'config'` | `ignorePatterns` from the resolved config         |
| `'all'`    | All three groups, equivalent to `true`            |

Built-in directory and lockfile exclusions still apply. When `noIgnore`
disables config pattern matching, the loader still reads the config and
validates `ignorePatterns`.

#### `withNodeModules`

- **Type:** `boolean`
- **Default:** `false`

Whether `node_modules` should be included.

#### `disableNestedConfig`

- **Type:** `boolean`
- **Default:** `false`

Disable nested config lookup.

#### `useCache`

- **Type:** `boolean`
- **Default:** `true`

Whether to use in-memory cache.

#### `includeConfigIgnorePatterns`

- **Type:** `boolean`
- **Default:** `true`

Whether to include ignore patterns defined in the resolved config file.

#### `includeDefaultIgnores`

- **Type:** `boolean`
- **Default:** `true`

Whether to apply default directories, lockfiles, and ignore files (`.gitignore`,
Git info exclude, `.prettierignore`, and explicit `ignorePath` files).
Set to `false` to evaluate only config `ignorePatterns`. This does not disable
config loading or matching; use the separate config options for that.

#### `loadConfigForIgnorePatterns`

- **Type:** `boolean`
- **Default:** `true`

Whether to load the resolved config file during ignore checks.
When `false`, `isOxfmtIgnored()` only applies global ignore and skips config loading.

#### `loadedConfig`

- **Type:** `LoadOxfmtConfigResult`
- **Default:** `undefined`

Reuse the result of `loadOxfmtConfig()` or `loadOxfmtConfigForFile()` when
checking config ignore patterns, avoiding a second config read. The supplied
`dirname` is the matching base. Global ignores still run first; this value is
unused when `loadConfigForIgnorePatterns` is `false`.

**Returns:** `Promise<IsOxfmtIgnoredResult>`

- `ignored` - Whether the file is ignored
- `reason` - One of:
  - `default-dir`
  - `lockfile`
  - `gitignore`
  - `git-info-exclude`
  - `prettierignore`
  - `ignore-path`
  - `config-ignore-patterns`

## Config File Discovery

When `configPath` is not provided, the loader automatically searches for config files:

1. **Search order:** Starts from `dirname(filepath)` when `filepath` is provided **and nested lookup is enabled**; otherwise starts from `cwd`, then walks up to parent directories
2. **Supported filenames:**
   - `.oxfmtrc.json`
   - `.oxfmtrc.jsonc`
   - `oxfmt.config.ts`
   - `oxfmt.config.mts`
3. **Stops when:**
   - A valid config file is found
   - Reaches the filesystem root
4. **EditorConfig:** The nearest `.editorconfig` is resolved from the same start directory and merged into the returned result
5. **Returns:** Empty object `{}` if no config file is found

## Supported Config Formats

### JSON (`.oxfmtrc.json`)

```json
{
  "printWidth": 100,
  "tabWidth": 2,
  "useTabs": false,
  "semi": true,
  "singleQuote": true
}
```

### JSONC (`.oxfmtrc.jsonc`)

JSON with comments support:

```jsonc
{
  // Formatting options
  "printWidth": 100,
  "tabWidth": 2,

  /* Code style preferences */
  "useTabs": false,
  "semi": true,
  "singleQuote": true,
}
```

### TypeScript (`oxfmt.config.ts` / `oxfmt.config.mts`)

```ts
export default {
  printWidth: 100,
  tabWidth: 2,
}
```

> JavaScript and TypeScript config files are executed while loading config. Only load them from repositories you trust.

JavaScript and TypeScript config files must provide a default export whose value is an object.
When `configPath` is passed explicitly, extensions `.json`, `.jsonc`, `.ts`, `.mts`, `.cts`, `.js`, `.mjs`, and `.cjs` are supported. Extensionless paths are also accepted and parsed as JSON.

## `.editorconfig` Support

The loader reads the nearest `.editorconfig` file and maps the subset of fields that oxfmt supports:

- `end_of_line` → `endOfLine`
- `indent_style` → `useTabs`
- `indent_size` → `tabWidth` when `indent_style = space`, or as a fallback when `tab_width` is absent
- `tab_width` → `tabWidth`
- `max_line_length` → `printWidth`
- `insert_final_newline` → `insertFinalNewline`
- `quote_type` → `singleQuote`

In the static API, `[*]` provides root defaults. A `[*]` section after scoped
sections also generates an override to preserve source order. Other sections
such as `[**]` and `[*.ts]` are converted into returned `overrides` entries;
basename patterns such as `*.ts` are normalized to `**/*.ts` to match descendants.
The per-file API evaluates matching sections directly, without rebasing them to
the oxfmt config directory. It combines their raw properties before selecting
`tabWidth`, so a scoped `indent_size` preserves an inherited `tab_width` unless
the effective `indent_style` is `space`. Static overrides inherit global
indentation properties when selecting their widths.

## Ignore Strategy

`isOxfmtIgnored()` applies two layers:

1. Global ignore
2. Ignore patterns from the resolved oxfmt config (`ignorePatterns`)

Set `includeConfigIgnorePatterns: false` to skip config `ignorePatterns` matching.
Set `loadConfigForIgnorePatterns: false` to skip config loading entirely and keep only global ignore behavior.

Global ignore includes:

- Default ignored directories: `.git`, `.jj`, `.sl`, `.svn`, `.hg`, `node_modules`
- Default lockfiles: `package-lock.json`, `pnpm-lock.yaml`, `yarn.lock`, `MODULE.bazel.lock`, `bun.lock`, `deno.lock`, `composer.lock`, `Package.resolved`, `Pipfile.lock`, `flake.lock`, `Cargo.lock`, `Gopkg.lock`, `pdm.lock`, `poetry.lock`, `uv.lock`, `npm-shrinkwrap.json`, `bun.lockb`
- Ignore files:
  - By default, read `.gitignore` from the file's directory upward until the git repo boundary
  - By default, read `<repo>/.git/info/exclude` when inside a git repo
  - If `ignorePath` is provided: read those files instead of `cwd/.prettierignore`
  - If `ignorePath` is not provided: read `.prettierignore` from `cwd`

Notes:

- `node_modules` can be included by passing `withNodeModules: true`.

- The default lockfile list mirrors oxfmt documentation intent (`package-lock.json`, `pnpm-lock.yaml`, etc.) and common ecosystem lockfiles. It is not guaranteed to be a complete internal oxfmt list.
- `ignorePatterns` use gitignore semantics and are interpreted relative to the resolved oxfmt config directory. Parent-directory (`..`) path segments are rejected because patterns cannot match files outside that directory.
- Config and ignore files support globset brace alternatives such as `**/*.{js,{ts,tsx}}` and `!{foo,bar}.js`. Escape literal braces as `\{foo,bar\}.js` (double the backslashes in JSON). Each pattern can expand to at most 10,000 alternatives.
- Within `ignorePatterns` or a single ignore file, `vendor/` followed by `!vendor/keep.js` still ignores the file because its parent directory is excluded. Use `vendor/*` followed by `!vendor/keep.js` to include that child. This matches oxfmt 0.72.0's corrected parent-directory handling.
- `includeConfigIgnorePatterns` defaults to `true` to preserve current behavior.
- `loadConfigForIgnorePatterns` defaults to `true` to preserve current behavior.
- Nested config behavior follows oxfmt semantics:
  - default: nearest config from target file directory upward
  - `disableNestedConfig: true`: resolve from `cwd` only
  - `configPath`: also disables nested lookup (same intent as CLI `-c`)
  - invalid nested config only fails files that resolve to that config (no project-wide pre-scan)
  - files matched by global ignores are skipped before loading nested configs, even when those configs are invalid

## Precedence

The merged result follows oxfmt's fallback semantics:

1. Root and section-specific `.editorconfig` values provide defaults for unset fields
2. Root-level values from `.oxfmtrc.json`, `.oxfmtrc.jsonc`, `oxfmt.config.ts`, or `oxfmt.config.mts` take precedence over all `.editorconfig` values
3. Overrides declared directly in the oxfmt config file have the highest priority

Section-specific `.editorconfig` entries are represented as generated `overrides` in the static result. Fields already defined at the oxfmt config root are omitted from those generated overrides, and explicit oxfmt `overrides` are appended after them.

## Limitations

`loadOxfmtConfig()` returns a static merged `OxfmtOptions` shape. Its generated
EditorConfig globs cannot represent every relationship between config directories,
particularly an ancestor EditorConfig with a nested oxfmt config, or width
interactions between overlapping scoped sections. Use
`loadOxfmtConfigForFile()` to resolve EditorConfig against its original directory
for a specific target file. Both APIs retain the nearest-file discovery strategy;
they do not merge multiple EditorConfig files.

With caching enabled, an ESM or TypeScript config module can retain its
previous exports after a validation error. After fixing the entry file, use
`useCache: false` or restart the process. Changes to native ESM helper imports
may require a restart.

## Error Handling

```ts
import { loadOxfmtConfig } from 'load-oxfmt-config'

try {
  const result = await loadOxfmtConfig()

  console.log(result.config)
} catch (error) {
  // Thrown when a resolved config file cannot be parsed or loaded
  console.error('Failed to parse oxfmt config:', error.message)
}
```

## Caching Behavior

The caching system maintains bounded caches for:

1. **Path Resolution Caches:** Store oxfmt and EditorConfig paths separately, with up to 1,000 entries each
2. **Config Sources:** Shares parsed oxfmt files and EditorConfig sections between target files
3. **Config Results:** Stores merged static or per-file configuration objects
4. **EditorConfig Matchers:** Reuses compiled section patterns
5. **Git Discovery:** Shares repository boundaries, ignore file chains, and worktree info exclude paths between files

**Cache keys are based on:**

- `cwd` + `configPath` for path resolution
- or `dirname(filepath)` + `configPath` when `filepath` is provided and nested lookup is enabled
- Resolved oxfmt path and resolved `.editorconfig` path for config content
- The target file path for per-file results, isolated from static results

**Cache invalidation:**

- Failed operations clear loader cache entries. See [Limitations](#limitations) for module caching.
- Use `useCache: false` to bypass cache for specific calls, including Git discovery. Cached Git boundaries and worktree pointers remain stable until bypassed or evicted; bypassing does not replace previously cached entries.
- Each process-level cache holds up to 1,000 entries and evicts the least recently used entry first.
- The two path caches evict entries independently. If configuration files change during a long-running process, use `useCache: false` to discover the current paths and read fresh settings.
- For native ESM config files (`.mjs` or `.js` under `"type": "module"`), `useCache: false` cache-busts the entry config file. Imported ESM helper modules still follow Node.js module cache behavior for the current process.
- Cache entries persist until least-recently used eviction or process exit

## Related

- [oxfmt](https://oxc.rs/docs/guide/usage/formatter.html) - The Oxidation Compiler formatter
- [oxc](https://oxc.rs/) - The JavaScript Oxidation Compiler

## License

[MIT](https://github.com/ntnyq/eslint-plugin-oxfmt/blob/main/LICENSE) License © 2025-PRESENT [ntnyq](https://github.com/ntnyq)
