import { dirname, resolve } from 'node:path'
import process from 'node:process'
import { isObject } from '@ntnyq/utils'
import { cachePromise } from './cache'
import {
  getEditorconfigSearchDir,
  mergeOverrides,
  mergeRootOptions,
  readEditorconfigFromFile,
  resolveEditorconfigPath,
} from './editorconfig'
import { readConfigFromFile } from './read-config'
import { resolveOxfmtrcPath } from './resolve-config'
import type {
  LoadOxfmtConfigOptions,
  LoadOxfmtConfigResult,
  OxfmtOptions,
} from './types'

/**
 * Cache resolved config paths keyed by the effective lookup directory and optional config path.
 */
const oxfmtResolveCache = new Map<string, Promise<string | undefined>>()

/**
 * Keep EditorConfig lookups from evicting oxfmt paths for the same directories.
 */
const editorconfigResolveCache = new Map<string, Promise<string | undefined>>()

/**
 * Cache parsed and merged config objects keyed by resolved config and EditorConfig paths.
 */
const configCache = new Map<string, Promise<OxfmtOptions>>()

/**
 * Share raw config reads across files without caching file-specific fallbacks.
 */
const sourceCache = new Map<string, Promise<OxfmtOptions>>()

/**
 * Load a static configuration with EditorConfig defaults. Scoped sections
 * become overrides even when `filepath` is supplied for config discovery.
 *
 * @param options - Loader settings.
 * @returns Merged config and optional resolved config metadata.
 *
 * @example
 *
 * ```typescript
 * import { loadOxfmtConfig } from 'load-oxfmt-config'
 *
 * // With { "semi": false } in .oxfmtrc.json
 * const { config } = await loadOxfmtConfig()
 * console.log(config.semi) // => false
 * ```
 */
export async function loadOxfmtConfig(
  options: LoadOxfmtConfigOptions = {},
): Promise<LoadOxfmtConfigResult> {
  return loadConfig(options)
}

/**
 * Load config with EditorConfig fallbacks resolved for one file.
 * Explicit oxfmt overrides remain unevaluated and retain their config-relative globs.
 *
 * @param options - Loader settings with the target file path.
 * @returns Config with per-file EditorConfig defaults and config metadata.
 *
 * @example
 *
 * ```typescript
 * import { loadOxfmtConfigForFile } from 'load-oxfmt-config'
 *
 * // With quote_type = single under [*.ts] and no explicit singleQuote option
 * const { config } = await loadOxfmtConfigForFile({ filepath: 'src/app.ts' })
 * console.log(config.singleQuote) // => true
 * ```
 */
export async function loadOxfmtConfigForFile(
  options: LoadOxfmtConfigOptions & { filepath: string },
): Promise<LoadOxfmtConfigResult> {
  return loadConfig(options, 'per-file')
}

/**
 * Share discovery and caches between static and per-file loading.
 *
 * @param options - Loader settings.
 * @param editorconfigMode - Return static overrides or resolve defaults for the target file.
 * @returns Loaded config and metadata.
 */
async function loadConfig(
  options: LoadOxfmtConfigOptions,
  editorconfigMode: 'per-file' | 'static' = 'static',
): Promise<LoadOxfmtConfigResult> {
  const useCache = options.useCache !== false
  const useCliConfig = options.useCliConfig === true
  const cwd = resolve(options.cwd || process.cwd())
  const filepath = options.filepath ? resolve(cwd, options.filepath) : undefined

  const { configPath, loadedConfig } = options
  const configLookupCwd =
    configPath || options.disableNestedConfig || !filepath
      ? cwd
      : dirname(filepath)

  let searchDir: string | undefined
  let onlyCwd = false

  if (options.editorconfig !== false) {
    const editorconfig = isObject(options.editorconfig)
      ? options.editorconfig
      : undefined

    onlyCwd = editorconfig?.onlyCwd ?? false
    searchDir = editorconfig?.cwd
      ? resolve(editorconfig.cwd)
      : useCliConfig
        ? cwd
        : getEditorconfigSearchDir(configLookupCwd, configPath)
  }

  let resolvedPath = loadedConfig?.filepath

  if (!loadedConfig) {
    const resolveConfig = () =>
      resolveOxfmtrcPath(configLookupCwd, configPath, {
        errorOnConflict: useCliConfig,
      })

    resolvedPath = useCache
      ? await cachePromise(
          oxfmtResolveCache,
          JSON.stringify([configLookupCwd, configPath, useCliConfig]),
          resolveConfig,
        )
      : await resolveConfig()
  }

  let editorconfigPath: string | undefined

  if (searchDir) {
    const resolveEditorconfig = () =>
      resolveEditorconfigPath(searchDir, onlyCwd)

    editorconfigPath = useCache
      ? await cachePromise(
          editorconfigResolveCache,
          JSON.stringify([searchDir, onlyCwd]),
          resolveEditorconfig,
        )
      : await resolveEditorconfig()
  }

  const configDir = resolvedPath ? dirname(resolvedPath) : undefined
  const targetFile = editorconfigMode === 'per-file' ? filepath : undefined
  const loadTask = async () => {
    const oxfmtConfig = loadedConfig
      ? loadedConfig.config
      : await loadConfigSource(resolvedPath, useCache, useCliConfig)

    if (!editorconfigPath) {
      return oxfmtConfig
    }

    const editorconfigData = await readEditorconfigFromFile(
      editorconfigPath,
      configDir ?? dirname(editorconfigPath),
      {
        filepath: targetFile,
        useCache,
      },
    )

    const mergedConfig = mergeRootOptions(
      oxfmtConfig,
      editorconfigData.rootOptions,
    )
    const mergedOverrides = mergeOverrides(
      oxfmtConfig,
      editorconfigData.overrides,
    )

    if (!mergedOverrides) {
      return mergedConfig
    }

    return {
      ...mergedConfig,
      overrides: mergedOverrides,
    }
  }

  const config =
    useCache && !loadedConfig
      ? await cachePromise(
          configCache,
          JSON.stringify([
            resolvedPath,
            editorconfigPath,
            configLookupCwd,
            configPath,
            useCliConfig,
            targetFile,
          ]),
          loadTask,
        )
      : await loadTask()

  return resolvedPath
    ? { config, dirname: configDir, filepath: resolvedPath }
    : { config }
}

/**
 * Keep raw source options separate from the EditorConfig merge stage.
 *
 * @param resolvedPath - Absolute config path, if discovery found one.
 * @param useCache - Whether to reuse parsed files and cached modules.
 * @param useCliConfig - Whether JSON files may contain comments and trailing commas.
 * @returns Source options before merging EditorConfig, or empty options without a config.
 */
async function loadConfigSource(
  resolvedPath: string | undefined,
  useCache: boolean,
  useCliConfig: boolean,
): Promise<OxfmtOptions> {
  if (!resolvedPath) {
    return {}
  }

  const readSource = () =>
    readConfigFromFile(resolvedPath, { useCache, useCliConfig }).catch(
      error => {
        throw new Error(
          `Failed to parse oxfmt configuration file at ${resolvedPath}: ${error instanceof Error ? error.message : String(error)}`,
          { cause: error },
        )
      },
    )

  return useCache
    ? cachePromise(
        sourceCache,
        JSON.stringify([resolvedPath, useCliConfig]),
        readSource,
      )
    : readSource()
}
