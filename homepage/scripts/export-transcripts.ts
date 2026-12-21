import { existsSync, mkdirSync, readdirSync, readFileSync, writeFileSync } from 'fs'
import { resolve } from 'path'
import { fmtDate, fmtViews, isoDate } from '../src/catalog/video-formatters'
import { appendWikiLog, METADATA_PATH, WIKI_ROOT } from './lib/wiki-log-writer'
import {
  parseWikiCliArgs,
  resolveCategory,
  type ScriptMetadataFile,
  type ScriptVideoMetadata,
  selectWikiVideos,
} from './lib/wiki-selection-policy'
import { fetchTranscriptWithRetry, sleep, YT_TRANSCRIPT_BIN } from './lib/yt-transcript-gateway'

interface FailedTranscriptEntry {
  id: string
  title: string
  category: string
  error: string
}

const TRANSCRIPTS_DIR = resolve(WIKI_ROOT, 'raw', 'transcripts')
const PUBLIC_TRANSCRIPTS_DIR = resolve('public', 'transcripts')
const FAILED_REPORT_PATH = resolve(TRANSCRIPTS_DIR, '_failed.json')

const DEFAULT_MAX_TRANSCRIPT_CHARS = 120_000

function writeFailedReport(
  failed: FailedTranscriptEntry[],
  runLabel: string,
  attempted: number,
  written: number,
  skipped: number
): void {
  const payload = {
    generatedAt: new Date().toISOString(),
    runLabel,
    attempted,
    written,
    skipped,
    failedCount: failed.length,
    failed,
  }
  writeFileSync(FAILED_REPORT_PATH, `${JSON.stringify(payload, null, 2)}\n`)
}

function generateTranscriptPage(
  video: ScriptVideoMetadata,
  category: string,
  transcript: string
): string {
  const now = new Date().toISOString()
  const lines: string[] = [
    '---',
    'type: source',
    `videoId: ${video.id}`,
    `category: ${category}`,
    `title: ${JSON.stringify(video.title)}`,
    `views: ${video.views}`,
    `date: ${video.date}`,
    `captured: ${now}`,
    '---',
    '',
    `# ${video.title}`,
    '',
    `> Category: [${category}](../../videos/${category}.md) · ${fmtViews(video.views)} views · ${fmtDate(video.date)}`,
    `> [Watch on YouTube](https://youtu.be/${video.id})`,
    '',
    '## Transcript',
    '',
    transcript,
    '',
    '---',
    `*Captured on ${fmtDate(now)}.*`,
  ]
  return lines.join('\n')
}

function appendLog(count: number, label: string) {
  const date = isoDate(new Date().toISOString())
  const heading = `## [${date}] ingest | Video Transcripts`
  appendWikiLog(
    heading,
    `Exported ${count} transcript files (${label}) to \`wiki/raw/transcripts\`.`
  )
}

async function main() {
  if (!existsSync(METADATA_PATH)) {
    console.error('[error] videos-metadata.json not found. Run sync:videos first.')
    process.exit(1)
  }

  if (!existsSync(YT_TRANSCRIPT_BIN)) {
    console.error(
      `[error] yt-transcript binary not found at ${YT_TRANSCRIPT_BIN}. Run task tools:yt-transcript first.`
    )
    process.exit(1)
  }

  const metadata: ScriptMetadataFile = JSON.parse(readFileSync(METADATA_PATH, 'utf-8'))
  const args = parseWikiCliArgs(DEFAULT_MAX_TRANSCRIPT_CHARS)
  const { selected, runLabel, excludedShorts } = selectWikiVideos(metadata.videos, args)

  if (excludedShorts > 0) {
    console.log(
      `Skipping ${excludedShorts} Shorts/hidden videos (duration < 2 min or HIDDEN_VIDEO_IDS)`
    )
  }

  if (selected.length === 0) {
    console.log('No videos matched the criteria.')
    return
  }

  if (!Number.isFinite(args.maxChars) || args.maxChars <= 0) {
    console.error('[error] --max-chars must be a positive integer.')
    process.exit(1)
  }

  mkdirSync(TRANSCRIPTS_DIR, { recursive: true })

  let written = 0
  let skipped = 0
  const failed: FailedTranscriptEntry[] = []

  console.log(`\nExporting transcripts (${runLabel})\n`)

  for (let i = 0; i < selected.length; i++) {
    const video = selected[i]
    const outPath = resolve(TRANSCRIPTS_DIR, `${video.id}.md`)

    if (existsSync(outPath) && !args.force) {
      console.log(`  [${i + 1}/${selected.length}] Skipping: ${video.title} (exists)`)
      skipped++
      continue
    }

    console.log(`  [${i + 1}/${selected.length}] Fetching: ${video.title}`)
    const { transcript, error } = await fetchTranscriptWithRetry(video.id, args.maxChars)
    await sleep(500)

    if (!transcript) {
      console.log('    [skip] Transcript unavailable')
      failed.push({
        id: video.id,
        title: video.title,
        category: resolveCategory(video.id),
        error: error || 'unknown error',
      })
      continue
    }

    const page = generateTranscriptPage(video, resolveCategory(video.id), transcript)
    writeFileSync(outPath, page)
    written++
    console.log(`    Written: raw/transcripts/${video.id}.md`)
  }

  if (written > 0) {
    appendLog(written, runLabel)
  }

  writeFailedReport(failed, runLabel, selected.length, written, skipped)

  const synced = syncPublicTranscripts()

  console.log(`\nDone. Exported ${written}, skipped ${skipped} existing.`)
  console.log(`Synced ${synced} transcripts to public/transcripts/.`)
  console.log(`Failed transcript report: ${FAILED_REPORT_PATH} (${failed.length} failures)`)
}

/**
 * Mirror raw transcript .md files to homepage/public/transcripts/ so they ship
 * with the static build and are reachable via `/transcripts/<videoId>.md`.
 * Skips internal artifacts like `_failed.json`. Idempotent: rewrites every file
 * so newly enriched or corrected raw transcripts always reach the build.
 */
function syncPublicTranscripts(): number {
  mkdirSync(PUBLIC_TRANSCRIPTS_DIR, { recursive: true })
  let count = 0
  for (const name of readdirSync(TRANSCRIPTS_DIR)) {
    if (!name.endsWith('.md')) continue
    const src = resolve(TRANSCRIPTS_DIR, name)
    const dst = resolve(PUBLIC_TRANSCRIPTS_DIR, name)
    writeFileSync(dst, readFileSync(src, 'utf-8'))
    count++
  }
  return count
}

main().catch((err) => {
  console.error('Fatal error:', err instanceof Error ? err.message : String(err))
  process.exit(1)
})
