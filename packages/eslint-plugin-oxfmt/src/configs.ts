import { parserPlain } from './parser'
import plugin from '.'
import type { Linter } from 'eslint'
import type { PluginOxfmt } from './types'

/**
 * Enable `oxfmt/oxfmt` as an error and keep the parser selected by ESLint.
 */
export const recommendedWithoutParser: Linter.Config<Linter.RulesRecord> = {
  name: 'oxfmt/recommended-without-parser',
  plugins: {
    // Defer access until the plugin entry point has initialized its presets.
    /* v8 ignore start */
    get oxfmt() {
      return plugin
    },
    /* v8 ignore stop */
  },
  rules: {
    'oxfmt/oxfmt': 'error',
  },
}

/**
 * Use the plain parser for files that only need formatting checks.
 */
export const recommended: Linter.Config<Linter.RulesRecord> = {
  ...recommendedWithoutParser,
  name: 'oxfmt/recommended',
  languageOptions: {
    parser: parserPlain,
  },
}

/**
 * Use CLI-style config discovery and default ignores with ESLint's chosen parser.
 */
export const cliParity: Linter.Config<Linter.RulesRecord> = {
  ...recommendedWithoutParser,
  name: 'oxfmt/cli-parity',
  rules: {
    'oxfmt/oxfmt': [
      'error',
      {
        disableNestedConfig: false,
        respectOxfmtDefaultIgnores: true,
        useCliConfig: true,
        useConfig: true,
        withNodeModules: false,
      },
    ],
  },
}

/**
 * Flat config presets available through `plugin.configs`.
 */
export const configs: PluginOxfmt['configs'] = {
  cliParity,
  recommended,
  recommendedWithoutParser,
}
