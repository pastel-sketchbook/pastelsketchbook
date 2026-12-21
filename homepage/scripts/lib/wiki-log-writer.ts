/**
 * Append-only writer for `wiki/log.md` and shared wiki script filesystem paths.
 */

import { existsSync, readFileSync, writeFileSync } from 'fs'
import { resolve } from 'path'

export const WIKI_ROOT = resolve('..', 'wiki')
export const METADATA_PATH = resolve('public', 'videos-metadata.json')

const WIKI_LOG_SEED = `---\ntype: log\n---\n\n# Wiki Log\n\nAppend-only chronological record of wiki operations.\n\n`

export function appendWikiLog(
  heading: string,
  body: string,
  logPath = resolve(WIKI_ROOT, 'log.md')
): void {
  const entry = `${heading}\n\n${body}\n`

  if (existsSync(logPath)) {
    const existing = readFileSync(logPath, 'utf-8')
    if (existing.includes(heading)) return
    writeFileSync(logPath, `${existing}\n${entry}`)
    return
  }

  writeFileSync(logPath, `${WIKI_LOG_SEED}${entry}`)
}
