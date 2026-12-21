/**
 * Pure CLI argument parsing and wiki eligibility/selection policy.
 * Zero filesystem or subprocess I/O.
 */

import { HIDDEN_VIDEO_IDS, VIDEO_CONFIG } from '../../src/config/videos'
import { isYouTubeShort } from '../../src/lib/youtube-shorts'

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

export function resolveCategory(videoId: string): string {
  for (const [category, ids] of Object.entries(VIDEO_CONFIG)) {
    if (ids.includes(videoId)) return category
  }
  return 'uncategorized'
}

export function parseWikiCliArgs(
  defaultMaxChars: number,
  argv: readonly string[] = process.argv.slice(2)
): WikiCliArgs {
  const result: WikiCliArgs = {
    top: 10,
    all: false,
    force: false,
    maxChars: defaultMaxChars,
  }

  for (let i = 0; i < argv.length; i++) {
    if (argv[i] === '--top' && argv[i + 1]) {
      result.top = Number.parseInt(argv[i + 1], 10)
      i++
    } else if (argv[i] === '--all') {
      result.all = true
    } else if (argv[i] === '--category' && argv[i + 1]) {
      result.category = argv[i + 1]
      i++
    } else if (argv[i] === '--id' && argv[i + 1]) {
      result.id = argv[i + 1]
      i++
    } else if (argv[i] === '--force') {
      result.force = true
    } else if (argv[i] === '--max-chars' && argv[i + 1]) {
      result.maxChars = Number.parseInt(argv[i + 1], 10)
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
