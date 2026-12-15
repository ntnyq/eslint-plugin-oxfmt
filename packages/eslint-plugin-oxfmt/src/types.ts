import type { Linter, Rule } from 'eslint'
import type {
  IsOxfmtIgnoredOptions,
  IsOxfmtIgnoredResult,
  LoadOxfmtConfigOptions,
  OxfmtOptions,
} from 'load-oxfmt-config'
import type { format } from 'oxfmt'
import type { OxfmtRuleOptionsTuple } from '../dts/rule-options'

/**
 * Plugin controls accepted by the rule schema.
 */
export type OxfmtPluginOptions = Pick<
  IsOxfmtIgnoredOptions,
  'ignorePath' | 'noIgnore' | 'withNodeModules'
> &
  Pick<
    LoadOxfmtConfigOptions,
    | 'configPath'
    | 'disableNestedConfig'
    | 'editorconfig'
    | 'useCache'
    | 'useCliConfig'
  > & {
    /**
     * Apply built-in directory and lockfile exclusions and read ignore files.
     * Inline and config `ignorePatterns` are evaluated separately.
     *
     * @default true
     */
    respectOxfmtDefaultIgnores?: boolean
    /**
     * Load oxfmt settings and EditorConfig defaults before applying inline options.
     * Disabling config loading leaves inline options and global ignores active.
     *
     * @default true
     */
    useConfig?: boolean
  }

/**
 * User-facing options accepted by the oxfmt rule.
 */
export type OxfmtRuleOptions = NonNullable<OxfmtRuleOptionsTuple[0]>

/**
 * Rule options plus the working directory supplied by ESLint.
 */
export type OxfmtWorkerOptions = OxfmtRuleOptions &
  Pick<LoadOxfmtConfigOptions, 'cwd'>

/**
 * Public ESLint plugin shared by all bundled presets.
 */
export interface PluginOxfmt {
  /**
   * Flat configs that register the plugin under the `oxfmt` namespace.
   */
  configs: {
    /**
     * Use CLI-style config and ignore handling with the configured parser.
     */
    cliParity: Linter.Config<Linter.RulesRecord>
    /**
     * Run formatting checks with the plain parser.
     */
    recommended: Linter.Config<Linter.RulesRecord>
    /**
     * Enable formatting checks while preserving the configured parser.
     */
    recommendedWithoutParser: Linter.Config<Linter.RulesRecord>
  }
  /**
   * Plugin identity from the published package manifest.
   */
  meta: {
    /**
     * npm package name, independent of the ESLint namespace.
     */
    name: string
    /**
     * Installed plugin version.
     */
    version: string
  }
  /**
   * Rules keyed by their names within the plugin namespace.
   */
  rules: {
    /**
     * Format the entire file and report edits as ESLint fixes.
     */
    oxfmt: Rule.RuleModule
  }
}

/**
 * Legacy option type retained for source compatibility.
 *
 * @deprecated Use OxfmtRuleOptions for rule configuration or OxfmtWorkerOptions for worker calls.
 */
export type RuleOxfmtOptions = LoadOxfmtConfigOptions &
  OxfmtOptions &
  OxfmtPluginOptions

/**
 * The worker returns the formatter result or the original source for skipped files.
 */
export type WorkerFormatResult =
  | (FormatResult & { ignored?: false })
  | {
      /**
       * Original source text, unchanged by the worker.
       */
      code: string
      /**
       * Signals that ESLint should skip diagnostics and fixes for this file.
       */
      ignored: true
      /**
       * Skipped files have no formatter diagnostics.
       */
      errors?: never
      /**
       * Ignore source when the config loader made the decision.
       */
      reason?: OxfmtIgnoreReason
    }

/**
 * Resolved output of the installed oxfmt version's `format` API.
 */
type FormatResult = Awaited<ReturnType<typeof format>>

/**
 * Ignore sources reported by the config loader.
 */
type OxfmtIgnoreReason = IsOxfmtIgnoredResult['reason']
