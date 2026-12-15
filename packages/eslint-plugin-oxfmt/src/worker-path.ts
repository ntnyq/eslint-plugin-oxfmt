import { fileURLToPath, URL } from 'node:url'

/**
 * Absolute path to the workers shipped alongside the package's `dist` directory.
 */
export const workersDir = fileURLToPath(new URL('../workers', import.meta.url))
