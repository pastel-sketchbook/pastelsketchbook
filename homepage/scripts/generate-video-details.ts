/**
 * Generate per-video wiki detail pages from raw YouTube transcripts
 *
 * Fetches transcript for each video and writes scaffold markdown pages
 * to wiki/videos/details/{id}.md. Summary enrichment (key takeaways,
 * topics covered) is performed by the LLM from raw transcripts, not
 * by this script.
 *
 * Usage:
 *   bun scripts/generate-video-details.ts              # top 10 by views
 *   bun scripts/generate-video-details.ts --top 20     # top 20
 *   bun scripts/generate-video-details.ts --all        # all videos
 *   bun scripts/generate-video-details.ts --id VIDEO_ID
 *   bun scripts/generate-video-details.ts --category rust
 *   bun scripts/generate-video-details.ts --force      # regenerate existing
 */

import { execSync } from 'child_process'
import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'fs'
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
import { fetchTranscriptWithRetry, sleep } from './lib/yt-transcript-gateway'

interface FailedDetailEntry {
  id: string
  title: string
  category: string
  reason: string
}

const WIKI_DETAILS = resolve(WIKI_ROOT, 'videos', 'details')
const RAW_TRANSCRIPTS_DIR = resolve(WIKI_ROOT, 'raw', 'transcripts')
const FAILED_REPORT_PATH = resolve(WIKI_DETAILS, '_failed.json')

const MAX_TRANSCRIPT_CHARS = 30_000

// -- Helpers --

function writeFailedReport(
  failed: FailedDetailEntry[],
  runLabel: string,
  totalSelected: number,
  generated: number,
  skipped: number
): void {
  const payload = {
    generatedAt: new Date().toISOString(),
    runLabel,
    selected: totalSelected,
    generated,
    skipped,
    failedCount: failed.length,
    failed,
  }
  writeFileSync(FAILED_REPORT_PATH, `${JSON.stringify(payload, null, 2)}\n`)
}

function loadTranscriptFromRaw(videoId: string): string | null {
  const rawPath = resolve(RAW_TRANSCRIPTS_DIR, `${videoId}.md`)
  if (!existsSync(rawPath)) return null

  const content = readFileSync(rawPath, 'utf-8')
  const match = content.match(/\n## Transcript\n\n([\s\S]*?)\n---\n\*Captured on/m)
  if (!match) return null

  const transcript = match[1].trim()
  return transcript.length > 0 ? transcript : null
}

function hasFullDetailContent(detailPath: string): boolean {
  if (!existsSync(detailPath)) return false

  const content = readFileSync(detailPath, 'utf-8')

  const hasSummary = /\n## Summary\n\n[\s\S]+?(?=\n## |\n---\n\*)/m.test(content)
  const hasTranscript = /\n## Transcript\n\n```[\s\S]*?```/m.test(content)
  const transcriptUnavailable = content.includes('*Transcript unavailable for this video.*')

  // Extract videoId from frontmatter to check raw transcript exists
  const videoIdMatch = content.match(/^videoId:\s*(.+)$/m)
  const hasRawTranscript = videoIdMatch
    ? existsSync(resolve(RAW_TRANSCRIPTS_DIR, `${videoIdMatch[1].trim()}.md`))
    : true // if we can't parse the id, don't block on this check

  // In transcript-only mode, "complete" means:
  // - we either have a transcript embedded, or we explicitly recorded it's unavailable.
  // - the corresponding raw transcript file exists (if transcript was available).
  return (
    hasSummary &&
    (hasTranscript || transcriptUnavailable) &&
    (hasRawTranscript || transcriptUnavailable)
  )
}

// -- Transcript --

async function getTranscript(videoId: string): Promise<string | null> {
  const { transcript } = await fetchTranscriptWithRetry(videoId, MAX_TRANSCRIPT_CHARS)
  return transcript
}

// -- Page Generation --

function generateDetailPage(
  video: ScriptVideoMetadata,
  category: string,
  transcriptAvailable: boolean,
  transcript: string | null
): string {
  const now = new Date().toISOString()
  const tags = video.tags || []

  const lines: string[] = [
    '---',
    'type: video',
    `videoId: ${video.id}`,
    `category: ${category}`,
    `tags: [${tags.join(', ')}]`,
    `views: ${video.views}`,
    `date: ${video.date}`,
    `summarized: ${now}`,
    '---',
    '',
    `# ${video.title}`,
    '',
    `> [${category}](../${category}.md) · ${fmtViews(video.views)} views · ${fmtDate(video.date)}`,
    `> [Watch on YouTube](https://youtu.be/${video.id})`,
    '',
  ] // end lines array initial

  if (!transcriptAvailable) {
    lines.push('## Summary', '', '*Transcript unavailable for this video.*', '')
  } else if (transcript) {
    lines.push(
      '## Summary',
      '',
      '*Pending LLM enrichment from raw transcript.*',
      '',
      '## Transcript',
      '',
      '```',
      transcript.substring(0, 5000),
      '```',
      ''
    )
    if (transcript.length > 5000) {
      lines.push(
        `*Transcript truncated (${transcript.length} chars). Full transcript in [raw wiki](../raw/transcripts/${video.id}.md).*`,
        ''
      )
    }
  } else {
    lines.push('## Summary', '', '*Pending LLM enrichment from raw transcript.*', '')
  }

  lines.push('')

  if (tags.length > 0) {
    lines.push('## Tags', '', tags.map((t) => `[${t}](../tags/${t}.md)`).join(' · '), '')
  }

  lines.push(
    '---',
    `*Auto-generated on ${fmtDate(now)}. Back to [${category}](../${category}.md) · [index](../index.md).*`
  )

  return lines.join('\n')
}

// -- Log --

function appendLog(count: number, label: string) {
  const date = isoDate(new Date().toISOString())
  appendWikiLog(
    `## [${date}] ingest | Video Details`,
    `Generated ${count} video detail pages (${label}).`
  )
}

// -- Main --

async function main() {
  if (!existsSync(METADATA_PATH)) {
    console.error('[error] videos-metadata.json not found. Run sync:videos first.')
    process.exit(1)
  }

  const metadata: ScriptMetadataFile = JSON.parse(readFileSync(METADATA_PATH, 'utf-8'))
  const args = parseWikiCliArgs(MAX_TRANSCRIPT_CHARS)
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

  mkdirSync(WIKI_DETAILS, { recursive: true })

  let generated = 0
  let skipped = 0
  let loadedFromRaw = 0
  let fetchedFromYoutube = 0
  let missingTranscript = 0
  let skippedComplete = 0
  const failed: FailedDetailEntry[] = []

  console.log(`\nGenerating video details (${runLabel})\n`)

  for (let i = 0; i < selected.length; i++) {
    const video = selected[i]
    const outPath = resolve(WIKI_DETAILS, `${video.id}.md`)

    const rawTranscriptExists = existsSync(resolve(RAW_TRANSCRIPTS_DIR, `${video.id}.md`))
    const detailExists = existsSync(outPath)
    const transcriptKnownUnavailable =
      detailExists &&
      readFileSync(outPath, 'utf-8').includes('*Transcript unavailable for this video.*')
    if (detailExists && !args.force && (rawTranscriptExists || transcriptKnownUnavailable)) {
      console.log(`  [${i + 1}/${selected.length}] Skipping: ${video.title} (exists)`)
      skipped++
      continue
    }
    if (detailExists && !args.force && !rawTranscriptExists) {
      console.log(
        `  [${i + 1}/${selected.length}] Regenerating: ${video.title} (missing raw transcript)`
      )
    }

    if (args.force && hasFullDetailContent(outPath)) {
      console.log(`  [${i + 1}/${selected.length}] Skipping: ${video.title} (already complete)`)
      skipped++
      skippedComplete++
      continue
    }

    console.log(
      `  [${i + 1}/${selected.length}] Processing: ${video.title} (${fmtViews(video.views)} views)`
    )

    const category = resolveCategory(video.id)

    let transcript = loadTranscriptFromRaw(video.id)
    if (transcript) {
      loadedFromRaw++
    } else {
      transcript = await getTranscript(video.id)
      await sleep(500)
      if (transcript) fetchedFromYoutube++
    }

    if (!transcript) {
      missingTranscript++
    }

    // Write page
    const page = generateDetailPage(video, category, transcript !== null, transcript || null)
    writeFileSync(outPath, page)
    generated++
    console.log(`    Written: details/${video.id}.md`)
  }

  if (generated > 0) {
    appendLog(generated, runLabel)
  }

  writeFailedReport(failed, runLabel, selected.length, generated, skipped)

  console.log(`\nDone. Generated ${generated}, skipped ${skipped} existing.`)
  if (args.force) {
    console.log(`Force-mode complete skips: ${skippedComplete}`)
  }
  console.log(
    `Transcript source: raw=${loadedFromRaw}, youtube=${fetchedFromYoutube}, missing=${missingTranscript}`
  )
  console.log(`Failed detail report: ${FAILED_REPORT_PATH} (${failed.length} failures)`)

  // Re-run wiki generation so category pages and wiki-bundle.json
  // pick up the newly created detail pages immediately.
  if (generated > 0) {
    console.log('\nRegenerating wiki pages to link new detail pages...')
    try {
      execSync('bun scripts/generate-wiki.ts', {
        cwd: resolve(import.meta.dir, '..'),
        stdio: 'inherit',
      })
    } catch (err) {
      console.warn(
        `[warn] Wiki regeneration failed: ${err instanceof Error ? err.message : String(err)}`
      )
    }
  }
}

main().catch((err) => {
  console.error('Fatal error:', err instanceof Error ? err.message : String(err))
  process.exit(1)
})
