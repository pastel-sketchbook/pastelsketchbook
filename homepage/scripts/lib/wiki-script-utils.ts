import { execFileSync } from 'child_process'
import { existsSync, readFileSync, writeFileSync } from 'fs'
import { resolve } from 'path'
import { HIDDEN_VIDEO_IDS, VIDEO_CONFIG } from '../../src/config/videos'
import { isYouTubeShort } from '../../src/lib/youtube-shorts'

export { fmtDate, fmtViews, isoDate } from '../../src/utils/wiki'

export interface ScriptVideoMetadata {
  id: string
  title: string
  views: number
  date: string
  tags?: string[]
  durationSec?: number
  isShort?: boolean
}

export interface ScriptMetadataFile {
  videos: ScriptVideoMetadata[]
  generatedAt: string
  count: number
}

export interface TranscriptFetchResult {
  transcript: string | null
  error: string | null
}

export interface WikiCliArgs {
  top: number
  all: boolean
  category?: string
  id?: string
  force: boolean
  maxChars: number
}

export interface VideoSelectionResult {
  selected: ScriptVideoMetadata[]
  runLabel: string
  excludedShorts: number
}

export const WIKI_ROOT = resolve('..', 'wiki')
export const METADATA_PATH = resolve('public', 'videos-metadata.json')
export const YT_TRANSCRIPT_BIN = resolve(
  '..',
  'tools',
  'yt-transcript',
  'zig-out',
  'bin',
  'yt-transcript'
)

const TRANSCRIPT_RETRIES = 3
const TRANSCRIPT_RETRY_DELAY = 2000

export function resolveCategory(videoId: string): string {
  for (const [category, ids] of Object.entries(VIDEO_CONFIG)) {
    if ((ids as readonly string[]).includes(videoId)) return category
  }
  return 'uncategorized'
}

export function sleep(ms: number): Promise<void> {
  return new Promise((r) => setTimeout(r, ms))
}

export function parseWikiCliArgs(defaultMaxChars: number): WikiCliArgs {
  const args = process.argv.slice(2)
  const result: WikiCliArgs = {
    top: 10,
    all: false,
    force: false,
    maxChars: defaultMaxChars,
  }

  for (let i = 0; i < args.length; i++) {
    if (args[i] === '--top' && args[i + 1]) {
      result.top = Number.parseInt(args[i + 1], 10)
      i++
    } else if (args[i] === '--all') {
      result.all = true
    } else if (args[i] === '--category' && args[i + 1]) {
      result.category = args[i + 1]
      i++
    } else if (args[i] === '--id' && args[i + 1]) {
      result.id = args[i + 1]
      i++
    } else if (args[i] === '--force') {
      result.force = true
    } else if (args[i] === '--max-chars' && args[i + 1]) {
      result.maxChars = Number.parseInt(args[i + 1], 10)
      i++
    }
  }

  return result
}

export function isExcludedFromWiki(v: ScriptVideoMetadata): boolean {
  if (HIDDEN_VIDEO_IDS.has(v.id)) return true
  if (v.isShort === true) return true
  return isYouTubeShort({
    durationSec: v.durationSec,
    title: v.title,
  })
}

export function selectWikiVideos(
  videos: ScriptVideoMetadata[],
  args: Pick<WikiCliArgs, 'id' | 'category' | 'all' | 'top'>
): VideoSelectionResult {
  if (args.id) {
    const pool = videos.filter((v) => v.id === args.id)
    const selected = pool.filter((v) => !isExcludedFromWiki(v))
    return {
      selected,
      runLabel: `single: ${args.id}`,
      excludedShorts: pool.length - selected.length,
    }
  }

  if (args.category) {
    const catIds = new Set<string>(VIDEO_CONFIG[args.category as keyof typeof VIDEO_CONFIG] || [])
    const pool = videos.filter((v) => catIds.has(v.id))
    const selected = pool.filter((v) => !isExcludedFromWiki(v)).sort((a, b) => b.views - a.views)
    return {
      selected,
      runLabel: `category: ${args.category}`,
      excludedShorts: pool.length - selected.length,
    }
  }

  if (args.all) {
    const selected = videos.filter((v) => !isExcludedFromWiki(v)).sort((a, b) => b.views - a.views)
    return {
      selected,
      runLabel: 'all videos (excl. shorts/hidden)',
      excludedShorts: videos.length - selected.length,
    }
  }

  const pool = videos.filter((v) => !isExcludedFromWiki(v)).sort((a, b) => b.views - a.views)
  return {
    selected: pool.slice(0, args.top),
    runLabel: `top ${args.top} by views (excl. shorts/hidden)`,
    excludedShorts: videos.length - pool.length,
  }
}

export async function fetchTranscriptWithRetry(
  videoId: string,
  maxChars: number
): Promise<TranscriptFetchResult> {
  let lastError: string | null = null

  for (let attempt = 1; attempt <= TRANSCRIPT_RETRIES; attempt++) {
    try {
      // Use `--` separator so IDs starting with `-` are not parsed as flags.
      const result = execFileSync(
        YT_TRANSCRIPT_BIN,
        ['--max-chars', String(maxChars), '--', videoId],
        { encoding: 'utf-8', timeout: 30_000, stdio: ['pipe', 'pipe', 'pipe'] }
      )
      return { transcript: result.trim(), error: null }
    } catch (err) {
      const msg = err instanceof Error ? err.message : String(err)
      lastError = msg
      if (attempt < TRANSCRIPT_RETRIES) {
        console.warn(
          `    [warn] Transcript attempt ${attempt}/${TRANSCRIPT_RETRIES} failed: ${msg}`
        )
        await sleep(TRANSCRIPT_RETRY_DELAY * attempt)
      } else {
        console.warn(
          `    [warn] Transcript unavailable after ${TRANSCRIPT_RETRIES} attempts: ${msg}`
        )
      }
    }
  }

  return { transcript: null, error: lastError }
}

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
