// @ts-check

import { expect, it } from 'vitest'
import { formatViaOxfmt } from '../workers/format.mjs'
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
