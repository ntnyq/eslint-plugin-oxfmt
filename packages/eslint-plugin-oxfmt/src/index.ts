import { configs } from './configs'
import { meta } from './meta'
import { rules } from './rules'
import type { PluginOxfmt } from './types'

/**
 * ESLint plugin shared by the default export and the bundled flat configs.
 */
export const plugin: PluginOxfmt = {
  configs,
  meta,
  rules,
}

export * from './meta'
export * from './rules'
export * from './parser'
export * from './configs'

export default plugin

export type {
  OxfmtPluginOptions,
  OxfmtRuleOptions,
  OxfmtWorkerOptions,
  RuleOxfmtOptions,
  WorkerFormatResult,
} from './types'
