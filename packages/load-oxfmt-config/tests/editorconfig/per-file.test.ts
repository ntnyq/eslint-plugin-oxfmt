import { mkdir, writeFile } from 'node:fs/promises'
import { join } from 'node:path'
import { expect, it } from 'vitest'
import { loadOxfmtConfig, loadOxfmtConfigForFile } from '../../src'
import { withTempDir } from '../helpers'

it('reuses raw config for per-file defaults without rereading or poisoning caches', async () => {
  await withTempDir('oxfmt-preloaded-file-config-', async cwd => {
    const configPath = join(cwd, '.oxfmtrc.json')

    await writeFile(configPath, '{"semi":false}')
    await writeFile(join(cwd, '.editorconfig'), '[*]\nquote_type = single\n')
    const loadedConfig = await loadOxfmtConfig({
      cwd,
      editorconfig: false,
      useCache: false,
    })

    await writeFile(configPath, '{invalid')

    const reused = await loadOxfmtConfigForFile({
      cwd,
      editorconfig: false,
      filepath: 'src/a.js',
      loadedConfig,
    })

    expect(reused).toEqual(loadedConfig)
    expect(reused.config).toBe(loadedConfig.config)

    expect(
      await loadOxfmtConfigForFile({ cwd, filepath: 'src/a.js', loadedConfig }),
    ).toEqual({
      config: { semi: false, singleQuote: true },
      dirname: cwd,
      filepath: configPath,
    })
    expect(loadedConfig.config).toEqual({ semi: false })

    await writeFile(configPath, '{"semi":true}')
    expect(
      (await loadOxfmtConfigForFile({ cwd, filepath: 'src/a.js' })).config,
    ).toEqual({ semi: true, singleQuote: true })
  })
})

it('discovers new parent configs when looking up a sibling directory', async () => {
  await withTempDir('oxfmt-sibling-discovery-', async cwd => {
    const src = join(cwd, 'src')

    await mkdir(join(src, 'a'), { recursive: true })
    await mkdir(join(src, 'b'))
    await writeFile(join(cwd, '.oxfmtrc.json'), '{"semi":false}')
    await writeFile(join(cwd, '.editorconfig'), '[*]\nindent_size = 3\n')

    const first = await loadOxfmtConfigForFile({ cwd, filepath: 'src/a/x.ts' })

    expect(first.config).toEqual({ semi: false, tabWidth: 3 })

    await writeFile(join(src, '.oxfmtrc.json'), '{"semi":true}')
    await writeFile(join(src, '.editorconfig'), '[*]\nindent_size = 5\n')

    const sibling = await loadOxfmtConfigForFile({
      cwd,
      filepath: 'src/b/x.ts',
    })

    expect(sibling.config).toEqual({ semi: true, tabWidth: 5 })
    expect(sibling.dirname).toBe(src)
  })
})

it('resolves ancestor EditorConfig sections without changing explicit override paths', async () => {
  await withTempDir('oxfmt-file-config-', async cwd => {
    const packageDir = join(cwd, 'packages/app')

    await mkdir(packageDir, { recursive: true })
    const overrides = [{ files: ['src/*.js'], options: { semi: false } }]

    await writeFile(
      join(packageDir, '.oxfmtrc.json'),
      JSON.stringify({ overrides }),
    )
    await writeFile(join(cwd, '.editorconfig'), '[*.js]\nquote_type = single\n')

    const result = await loadOxfmtConfigForFile({
      cwd,
      filepath: 'packages/app/src/a.js',
    })

    expect(result).toEqual({
      config: { overrides, singleQuote: true },
      dirname: packageDir,
      filepath: join(packageDir, '.oxfmtrc.json'),
    })
  })
})

it('isolates cached per-file fallbacks from sibling files and static results', async () => {
  await withTempDir('oxfmt-file-config-cache-', async cwd => {
    await writeFile(join(cwd, '.oxfmtrc.json'), '{}')
    await writeFile(
      join(cwd, '.editorconfig'),
      '[*.js]\nquote_type = single\n[*.ts]\nquote_type = double\n',
    )
    const staticResult = await loadOxfmtConfig({ cwd })
    const javascript = await loadOxfmtConfigForFile({
      cwd,
      filepath: 'src/a.js',
    })
    const typescript = await loadOxfmtConfigForFile({
      cwd,
      filepath: 'src/a.ts',
    })

    expect(javascript.config).toEqual({ singleQuote: true })
    expect(typescript.config).toEqual({ singleQuote: false })
    expect(
      (await loadOxfmtConfigForFile({ cwd, filepath: 'src/a.js' })).config,
    ).toBe(javascript.config)
    expect((await loadOxfmtConfig({ cwd })).config).toBe(staticResult.config)
    expect(staticResult.config.overrides).toHaveLength(2)

    await writeFile(join(cwd, '.editorconfig'), '[*]\nquote_type = double\n')
    await writeFile(join(cwd, '.oxfmtrc.json'), '{"semi":false}')
    expect(
      (await loadOxfmtConfigForFile({ cwd, filepath: 'src/a.js' })).config,
    ).toBe(javascript.config)
    expect(
      (
        await loadOxfmtConfigForFile({
          cwd,
          filepath: 'src/a.js',
          useCache: false,
        })
      ).config,
    ).toEqual({ semi: false, singleQuote: false })
  })
})

it('resolves EditorConfig without an oxfmt config or matching working directory', async () => {
  await withTempDir('oxfmt-editorconfig-only-', async cwd => {
    const child = join(cwd, 'src')

    await mkdir(child)
    await writeFile(
      join(cwd, '.editorconfig'),
      '[src/*.js]\nquote_type = single\n',
    )

    const result = await loadOxfmtConfigForFile({
      cwd: child,
      filepath: 'a.js',
    })

    expect(result).toEqual({ config: { singleQuote: true } })
    expect(
      (
        await loadOxfmtConfigForFile({
          cwd: child,
          editorconfig: false,
          filepath: 'a.js',
        })
      ).config,
    ).toEqual({})
  })
})

it('does not apply scoped or global EditorConfig settings outside their directory', async () => {
  await withTempDir('oxfmt-editorconfig-scope-', async cwd => {
    const editorDir = join(cwd, 'other')

    await mkdir(editorDir)
    await writeFile(join(cwd, '.oxfmtrc.json'), '{}')
    await writeFile(
      join(editorDir, '.editorconfig'),
      '[*]\nquote_type = single\n[*.js]\nmax_line_length = 40\n',
    )

    const result = await loadOxfmtConfigForFile({
      cwd,
      editorconfig: { cwd: editorDir },
      filepath: 'src/a.js',
    })

    expect(result.config).toEqual({})
  })
})
