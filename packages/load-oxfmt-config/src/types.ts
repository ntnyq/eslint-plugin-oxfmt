import type { FormatConfig, OxfmtAssociationConfig } from 'oxfmt'

/**
 * Controls where EditorConfig is discovered and loaded.
 */
export type EditorconfigLoadOptions = EditorconfigOption

/**
 * Object-form `.editorconfig` option for fine-grained lookup control.
 *
 * @deprecated Use EditorconfigLoadOptions.
 */
export interface EditorconfigOption {
  /**
   * Override the directory from which `.editorconfig` resolution starts.
   *
   * Relative paths resolve from `process.cwd()`. This takes precedence over
   * the starting directory selected by `useCliConfig`.
   */
  cwd?: string
  /**
   * When `true`, only look for `.editorconfig` in the `cwd` directory itself
   * (no upward traversal).
   *
   * @default false
   */
  onlyCwd?: boolean
}

/**
 * Options for resolving whether a single file should be ignored.
 */
export interface IsOxfmtIgnoredOptions {
  /**
   * File path to test, absolute or relative to `cwd`.
   */
  filepath: string
  /**
   * Explicit oxfmt config path, absolute or relative to `cwd`.
   *
   * When provided, nested config lookup is disabled (same as oxfmt CLI -c).
   */
  configPath?: string
  /**
   * Base directory for relative paths and the default `.prettierignore` lookup.
   *
   * @default process.cwd()
   */
  cwd?: string
  /**
   * Disable nested config lookup.
   *
   * @default false
   */
  disableNestedConfig?: boolean
  /**
   * Ignore files to use instead of the default cwd `.prettierignore`.
   *
   * Explicit ignore files must exist. They can be passed multiple times
   * and are used alongside `.gitignore` and `.git/info/exclude`.
   */
  ignorePath?: string | string[]
  /**
   * Validate and match the resolved config's ignore patterns. Setting this
   * to false still loads the config unless `loadConfigForIgnorePatterns` is false.
   *
   * @default true
   */
  includeConfigIgnorePatterns?: boolean
  /**
   * Apply default directories, lockfiles, and ignore files independently of config patterns.
   *
   * @default true
   */
  includeDefaultIgnores?: boolean
  /**
   * Whether to load resolved oxfmt config when evaluating config ignore patterns.
   *
   * When false, only global ignore is applied and config loading is skipped.
   *
   * @default true
   */
  loadConfigForIgnorePatterns?: boolean
  /**
   * Reuse an already loaded configuration when checking config ignore patterns.
   * Global ignores still run first. Ignored when loadConfigForIgnorePatterns is false.
   */
  loadedConfig?: LoadOxfmtConfigResult
  /**
   * Disable selected CLI ignore sources. true disables all three sources.
   * Built-in directory and lockfile exclusions still apply.
   *
   * @default false
   */
  noIgnore?: boolean | IgnoreKind | IgnoreKind[]
  /**
   * Whether to use in-memory cache.
   *
   * @default true
   */
  useCache?: boolean
  /**
   * Whether node_modules should be included.
   *
   * @default false
   */
  withNodeModules?: boolean
}

/**
 * Ignore resolution result.
 */
export interface IsOxfmtIgnoredResult {
  /**
   * Whether the file should be ignored.
   */
  ignored: boolean
  /**
   * Matched ignore source when `ignored` is true.
   */
  reason?:
    | 'config-ignore-patterns'
    | 'default-dir'
    | 'git-info-exclude'
    | 'gitignore'
    | 'ignore-path'
    | 'lockfile'
    | 'prettierignore'
}

/**
 * Options for loading and merging oxfmt configuration.
 */
export interface LoadOxfmtConfigOptions {
  /**
   * Explicit config path, absolute or relative to `cwd`. Bypasses discovery.
   */
  configPath?: string
  /**
   * Base for relative file and config paths and the starting directory
   * for discovery when no target file is specified.
   *
   * @default process.cwd()
   */
  cwd?: string
  /**
   * Disable nested config lookup.
   * When true, config discovery is anchored to `cwd` (or explicit `configPath`).
   *
   * @default false
   */
  disableNestedConfig?: boolean
  /**
   * Control `.editorconfig` reading.
   * - `true` (default): merge the nearest file found by walking up from the
   *   config lookup directory or the directory of an explicit `configPath`.
   *   With `useCliConfig`, start at `cwd`.
   * - `false`: disable `.editorconfig` reading entirely.
   * - `EditorconfigLoadOptions`: customize the starting directory or limit traversal.
   *
   * @default true
   */
  editorconfig?: boolean | EditorconfigLoadOptions
  /**
   * File being formatted, absolute or relative to `cwd`. Discovery starts in
   * its directory unless `configPath` or `disableNestedConfig` overrides it.
   */
  filepath?: string
  /**
   * Reuse config contents and metadata previously loaded with editorconfig: false.
   * EditorConfig is still resolved for this request. Supplied config contents are
   * not stored in the merged-config cache.
   */
  loadedConfig?: LoadOxfmtConfigResult
  /**
   * Whether to use in-memory caches for path resolution and parsed config contents.
   *
   * @default true
   */
  useCache?: boolean
  /**
   * Allow comments and trailing commas in JSON, reject conflicting configs
   * during discovery, and search for EditorConfig from cwd.
   * An explicit editorconfig.cwd still takes precedence.
   *
   * @default false
   */
  useCliConfig?: boolean
}

/**
 * Result object with metadata about resolved oxfmt config.
 */
export interface LoadOxfmtConfigResult {
  /**
   * Final merged config from oxfmt and optional `.editorconfig` mapping.
   */
  config: OxfmtOptions
  /**
   * Directory of resolved config file.
   */
  dirname?: string
  /**
   * Absolute path of resolved config file.
   */
  filepath?: string
}

/**
 * Format option override for a single matching rule.
 */
export interface OxfmtConfigOverride {
  /**
   * Glob patterns to match files.
   */
  files: string[]
  /**
   * Glob patterns to exclude files.
   */
  excludeFiles?: string[]
  /**
   * Format options to apply.
   */
  options?: FormatConfig
}

/**
 * Final oxfmt options, including config associations, ignore patterns, and overrides.
 */
export interface OxfmtOptions extends FormatConfig {
  /**
   * File language associations, relative to the config directory.
   * Later matching entries take precedence. The loader preserves these for consumers.
   */
  associations?: OxfmtAssociationConfig[]
  /**
   * Ignore files matching these glob patterns.
   *
   * Patterns use gitignore-style matching rooted at the oxfmt configuration
   * directory. Parent-directory (`..`) path segments are rejected.
   */
  ignorePatterns?: string[]
  /**
   * Ordered overrides for consumers to apply. Later matches take precedence.
   */
  overrides?: OxfmtConfigOverride[]
}

/**
 * Selects which CLI ignore files, config patterns, or Git exclusions to skip.
 * The `all` value disables all three sources.
 */
type IgnoreKind = 'all' | 'cli' | 'config' | 'vcs'
