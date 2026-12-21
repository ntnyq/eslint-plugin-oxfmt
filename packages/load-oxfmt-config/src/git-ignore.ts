import { readFile, stat } from 'node:fs/promises'
import { dirname, isAbsolute, join, resolve } from 'node:path'
import { cachePromise } from './cache'

/**
 * Nearest Git root for each directory searched, including unsuccessful lookups.
 */
const repoRootCache = new Map<string, Promise<string | undefined>>()

/**
 * Candidate ignore files shared by targets in the same directory.
 */
const gitignorePathsCache = new Map<string, Promise<GitignorePaths>>()

/**
 * Location of `info/exclude` after resolving Git directory pointers for each root.
 */
const infoExcludePathCache = new Map<string, Promise<string | undefined>>()

/**
 * Git ignore candidates and the boundary used to collect them.
 */
interface GitignorePaths {
  /**
   * Potential ignore files in matching order, from the root to the target directory.
   */
  entries: { baseDir: string; paths: string[] }[]
  /**
   * Nearest ancestor containing a `.git` entry, or undefined outside a repository.
   */
  repoRoot: string | undefined
}

/**
 * Collect source-relative ignore files without repeating Git discovery for sibling files.
 *
 * @param filepath - Absolute path of the file being checked.
 * @param useCache - Whether to reuse directory and repository lookups.
 * @returns Candidate entries in root-first order and the enclosing repository root.
 */
export function collectGitignorePaths(
  filepath: string,
  useCache: boolean,
): Promise<GitignorePaths> {
  const fileDir = dirname(filepath)
  const discover = () => readGitignorePaths(fileDir, useCache)

  return useCache
    ? cachePromise(gitignorePathsCache, fileDir, discover)
    : discover()
}

/**
 * Resolve a repository's info exclude file, including worktree common directories.
 *
 * @param repoRoot - Working tree directory containing the `.git` entry.
 * @param useCache - Whether to reuse a previously resolved location.
 * @returns Candidate path, or undefined when the Git directory cannot be located.
 */
export function resolveGitInfoExcludePath(
  repoRoot: string,
  useCache: boolean,
): Promise<string | undefined> {
  const discover = () => readGitInfoExcludePath(repoRoot)

  return useCache
    ? cachePromise(infoExcludePathCache, repoRoot, discover)
    : discover()
}

/**
 * Find the nearest git repo root by walking up from a start directory.
 *
 * @param fromDir - Directory to start from.
 * @param useCache - Whether to reuse lookups for each ancestor visited.
 * @returns Repo root directory, or undefined when no git boundary is found.
 */
function findGitRepoRoot(
  fromDir: string,
  useCache: boolean,
): Promise<string | undefined> {
  const discover = async (): Promise<string | undefined> => {
    if (await hasGitEntry(fromDir)) {
      return fromDir
    }

    const parentDir = dirname(fromDir)

    return parentDir === fromDir
      ? undefined
      : findGitRepoRoot(parentDir, useCache)
  }

  return useCache ? cachePromise(repoRootCache, fromDir, discover) : discover()
}

/**
 * Check whether a directory looks like a git repo root.
 *
 * A `.git` entry can be either a directory (regular repo) or a file (worktree/submodule).
 *
 * @param dir - Directory to inspect.
 * @returns True when `.git` exists under the directory.
 */
async function hasGitEntry(dir: string) {
  try {
    await stat(join(dir, '.git'))

    return true
  } catch (error) {
    const code = (error as NodeJS.ErrnoException).code

    if (code === 'ENOENT' || code === 'ENOTDIR') {
      return false
    }

    throw error
  }
}

/**
 * Collect `.gitignore` files from file directory up to git repo boundary.
 *
 * @param fileDir - Absolute target directory.
 * @param useCache - Whether Git discovery can be reused.
 * @returns Collected ignore files and repo root when found.
 */
async function readGitignorePaths(fileDir: string, useCache: boolean) {
  const repoRoot = await findGitRepoRoot(fileDir, useCache)
  const entries: GitignorePaths['entries'] = []
  let current = fileDir

  while (true) {
    entries.push({ baseDir: current, paths: [join(current, '.gitignore')] })

    if (repoRoot && current === repoRoot) {
      break
    }

    const parent = dirname(current)

    if (parent === current) {
      break
    }

    current = parent
  }

  return {
    entries: entries.reverse(),
    repoRoot,
  }
}

/**
 * Resolve the git info exclude file from a repo root.
 *
 * Worktrees and submodules store `.git` as a file containing a `gitdir:` pointer.
 *
 * @param repoRoot - Git repository working tree root.
 * @returns Absolute path to the git info exclude file, or undefined when unavailable.
 */
async function readGitInfoExcludePath(repoRoot: string) {
  const gitEntryPath = join(repoRoot, '.git')

  try {
    const stats = await stat(gitEntryPath)

    if (stats.isDirectory()) {
      return join(gitEntryPath, 'info', 'exclude')
    }

    if (!stats.isFile()) {
      return undefined
    }

    const gitEntryContent = await readFile(gitEntryPath, 'utf8')
    const gitdirLine = gitEntryContent
      .split(/\r?\n/u)
      .find(line => line.startsWith('gitdir:'))
    const gitdir = gitdirLine?.slice('gitdir:'.length).trim()

    if (!gitdir) {
      return undefined
    }

    const resolvedGitDir = isAbsolute(gitdir)
      ? gitdir
      : resolve(repoRoot, gitdir)
    const commonDirPath = join(resolvedGitDir, 'commondir')

    try {
      const commonDirContent = await readFile(commonDirPath, 'utf8')
      const commonDir = commonDirContent.trim()

      if (commonDir) {
        const resolvedCommonDir = isAbsolute(commonDir)
          ? commonDir
          : resolve(resolvedGitDir, commonDir)

        return join(resolvedCommonDir, 'info', 'exclude')
      }
    } catch (error) {
      const code = (error as NodeJS.ErrnoException).code

      if (code !== 'ENOENT' && code !== 'ENOTDIR') {
        throw error
      }
    }

    return join(resolvedGitDir, 'info', 'exclude')
  } catch (error) {
    const code = (error as NodeJS.ErrnoException).code

    if (code === 'ENOENT' || code === 'ENOTDIR') {
      return undefined
    }

    throw error
  }
}
