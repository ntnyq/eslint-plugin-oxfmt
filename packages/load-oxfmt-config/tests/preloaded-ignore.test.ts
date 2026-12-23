import { writeFile } from 'node:fs/promises'
import { join } from 'node:path'
import { expect, it } from 'vitest'
import { isOxfmtIgnored } from '../src'
import { withTempDir } from './helpers'

it('reuses preloaded config and its matching base without rereading disk', async () => {
  await withTempDir('oxfmt-preloaded-ignore-', async cwd => {
    await writeFile(join(cwd, '.oxfmtrc.json'), '{invalid')
    const loadedConfig = {
      config: { ignorePatterns: ['generated/**'] },
      dirname: join(cwd, 'package'),
    }
    const options = {
      cwd,
      includeDefaultIgnores: false,
      loadedConfig,
      useCache: false,
    }

    expect(
      await isOxfmtIgnored({ ...options, filepath: 'package/generated/a.js' }),
    ).toEqual({ ignored: true, reason: 'config-ignore-patterns' })
    expect(
      await isOxfmtIgnored({ ...options, filepath: 'generated/a.js' }),
    ).toEqual({ ignored: false })
    expect(
      await isOxfmtIgnored({
        ...options,
        filepath: 'package/generated/a.js',
        loadConfigForIgnorePatterns: false,
      }),
    ).toEqual({ ignored: false })
    expect(
      await isOxfmtIgnored({
        ...options,
        filepath: 'package/generated/a.js',
        includeConfigIgnorePatterns: false,
      }),
    ).toEqual({ ignored: false })
  })
})

it('keeps global ignores ahead of preloaded config pattern validation', async () => {
  await withTempDir('oxfmt-preloaded-global-', async cwd => {
    await writeFile(join(cwd, '.prettierignore'), 'generated/')
    expect(
      await isOxfmtIgnored({
        cwd,
        filepath: 'generated/a.js',
        loadedConfig: {
          config: { ignorePatterns: ['../invalid'] },
          dirname: cwd,
        },
      }),
    ).toEqual({ ignored: true, reason: 'prettierignore' })
  })
})

it.each([false, true])(
  'matches globset alternatives with cache=%s',
  async useCache => {
    await withTempDir('oxfmt-braces-', async cwd => {
      const ignorePatterns = [
        '{foo,dir/bar}.js',
        '**/*.{js,{ts,tsx}}.generated',
        '{a,b}{1,2}.js',
        '{!important,#draft}.js',
        '🚀{a,b}.js',
        'x{foo,}.js',
        '{1..3}.js',
        'file{[a,b],c}.js',
        '!{a1,b2}.js',
      ]
      const options = {
        cwd,
        includeDefaultIgnores: false,
        loadedConfig: { config: { ignorePatterns }, dirname: cwd },
        useCache,
      }

      for (const filepath of [
        'foo.js',
        'dir/bar.js',
        'src/a.tsx.generated',
        'a2.js',
        'b1.js',
        '!important.js',
        '#draft.js',
        '🚀b.js',
        'xfoo.js',
        '1..3.js',
        'file,.js',
      ]) {
        expect(await isOxfmtIgnored({ ...options, filepath })).toEqual({
          ignored: true,
          reason: 'config-ignore-patterns',
        })
      }

      for (const filepath of [
        'dir/foo.js',
        'a1.js',
        'b2.js',
        'x.js',
        '2.js',
        'src/a.txt.generated',
        'filed.js',
      ]) {
        expect(await isOxfmtIgnored({ ...options, filepath })).toEqual({
          ignored: false,
        })
      }
    })
  },
)

it('bounds expansion of adjacent brace groups', async () => {
  const cwd = import.meta.dirname
  const ignorePatterns = ['{a,b}'.repeat(14)]

  await expect(
    isOxfmtIgnored({
      cwd,
      filepath: 'a.js',
      includeDefaultIgnores: false,
      loadedConfig: { config: { ignorePatterns }, dirname: cwd },
    }),
  ).rejects.toThrow('Too many alternatives in ignore pattern')
})
