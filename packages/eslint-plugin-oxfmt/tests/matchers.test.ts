import { expect, it } from 'vitest'
import { formatViaOxfmt } from '../workers/format.mjs'
import { getCachedOxfmtGlobMatcher } from '../workers/matchers.mjs'
import { isPathOutsideBase } from '../workers/paths.mjs'

it.each([
  '..',
  '../sibling/a.js',
  String.raw`..\sibling\a.js`,
  '/other/a.js',
  'D:/other/a.js',
  String.raw`D:\other\a.js`,
  String.raw`\\server\share\a.js`,
])('recognizes paths outside the matching base: %s', relativePath => {
  expect(isPathOutsideBase(relativePath)).toBe(true)
})

it.each([
  { file: 'generated/a.js', ignored: true },
  { file: 'generated/keep.js', ignored: false },
  { file: '..file.root.js', ignored: true },
  { file: '../outside.root.js', ignored: false },
])('matches inline ignore rules for $file', async ({ file, ignored }) => {
  const cwd = import.meta.dirname
  const result = await formatViaOxfmt(`${cwd}/${file}`, 'x=1', {
    cwd,
    ignorePatterns: ['{generated,dist}/*', '!generated/keep.js', '*.root.js'],
    respectOxfmtDefaultIgnores: false,
    useConfig: false,
  })

  expect(Boolean(result.ignored)).toBe(ignored)
})

it.each([
  ['src/**/a.js', ['src/a.js', 'src/lib/deep/a.js'], ['lib/src/a.js']],
  ['src/**.js', ['src/a.js'], ['src/lib/a.js']],
  ['**/.hidden/*.js', ['.hidden/.a.js', 'src/.hidden/a.js'], ['src/.a.js']],
  [
    '{src,test}/**/*.{js,ts}',
    ['src/lib/b.ts', 'test/a.js'],
    ['lib/a.js', 'src/a.jsx'],
  ],
  ['src/{,lib/}*.js', ['src/a.js', 'src/lib/a.js'], ['src/lib/deep/a.js']],
  ['a{,b}.js', ['a.js', 'ab.js'], ['b.js']],
  ['a{}.js', ['a.js'], ['a{}.js']],
  ['[[]id[]]/*.js', ['[id]/a.js'], ['i/a.js']],
  ['a[}].js', ['a}.js'], ['a.js']],
  ['a\\{b,c\\}.js', ['a{b,c}.js'], ['ab.js', 'ac.js']],
  ['a\\*.js', ['a*.js'], ['ab.js']],
  ['a\\?.js', ['a?.js'], ['ab.js']],
  ['@(a|b).js', ['@(a|b).js'], ['a.js', 'b.js']],
  ['"a".js', ['"a".js'], ['a.js']],
  ['中*.js', ['src/中.js'], ['src/a中.js', '中.JS']],
] satisfies [string, string[], string[]][])(
  'matches oxfmt glob %s',
  (pattern, included, excluded) => {
    const matches = getCachedOxfmtGlobMatcher([pattern])

    expect([...included, ...excluded].filter(matches)).toEqual(included)
  },
)

it.each(['a[.js', 'a{.js', 'a{b,{c,d}.js'])(
  'reports the original unclosed glob %s',
  pattern => {
    expect(() => getCachedOxfmtGlobMatcher(['*.js', pattern])).toThrow(
      `Invalid glob pattern \`${pattern}\``,
    )
  },
)

// The CLI matches individual bytes here, while the plugin matches Unicode characters.
it.each([
  ['?.js', '😀.js'],
  ['[é中].js', '中.js'],
])('matches %s against %s only in the plugin', (pattern, file) => {
  expect(getCachedOxfmtGlobMatcher([pattern])(file)).toBe(true)
})

it.each(['a}.js', '[z-a].js'])(
  'rejects the CLI-accepted glob %s in the plugin',
  pattern => {
    expect(() => getCachedOxfmtGlobMatcher([pattern])).toThrow(
      `Invalid glob pattern \`${pattern}\``,
    )
  },
)
