/**
 * Sync videos from YouTube playlists + channel uploads and update all metadata
 *
 * This script:
 * 1. Fetches videos from configured live playlists
 * 2. Preserves all existing committed video IDs in src/config/videos.ts (never disrupting
 *    categories for videos from removed playlists such as "Development" and "Viaje a Corea")
 * 3. Discovers any channel uploads missing from playlists via the channel's uploads playlist,
 *    routing Spanish videos to `korea` ("Viaje a Corea") and all others to `development`
 * 4. Updates src/config/videos.ts when new videos or hidden IDs change
 * 5. Generates fresh metadata and saves to public/videos-metadata.json
 *
 * Usage: bun scripts/sync-videos.ts
 *
 * Environment Variables:
 * - VITE_YOUTUBE_API_KEY: YouTube Data API key (required for online sync)
 */

import { readFileSync, writeFileSync } from 'fs'
import { resolve } from 'path'
import { allVideoIds, videoCategories } from '../src/config/videos'
import {
  buildPublicVideoMetadata,
  CATEGORY_ORDER,
  type CategoryName,
  type FallbackClassificationInput,
  mergeCategoryPlaylists,
  type UploadCandidate,
} from '../src/lib/playlist-fallback'
import { isYouTubeShort, parseIso8601Duration } from '../src/lib/youtube-shorts'

// Load env variables from .env.local
function loadEnv() {
  const envPath = resolve('.env.local')
  try {
    const envContent = readFileSync(envPath, 'utf-8')
    envContent.split('\n').forEach((line) => {
      const [key, ...valueParts] = line.split('=')
      if (key && !key.startsWith('#')) {
        const value = valueParts.join('=').trim()
        if (value) {
          process.env[key.trim()] = value
        }
      }
    })
  } catch {
    // .env.local not found — expected in CI or when env is set externally
  }
}

interface PlaylistConfig {
  /** YouTube playlist ID, or null when the playlist has been removed on YouTube. */
  id: string | null
  name: CategoryName
}

interface PlaylistVideo {
  id: string
  title: string
  description?: string
}

interface VideoMetadata {
  id: string
  title: string
  views: number
  date: string
  tags?: string[]
  /** Duration in seconds from YouTube contentDetails (Shorts detection). */
  durationSec?: number
  /** True when classified as a YouTube Short. */
  isShort?: boolean
}

/**
 * Uploads playlist for @ChrisH-v4e (channel UCJvNRhBQIzYO5bOUQvvev3A).
 * Used to discover videos that are not in any remaining playlist.
 */
const CHANNEL_UPLOADS_PLAYLIST_ID = 'UUJvNRhBQIzYO5bOUQvvev3A'

const PLAYLISTS: PlaylistConfig[] = [
  // Removed on YouTube (Dec 2026); existing IDs preserved from src/config/videos.ts
  // and uncategorized Spanish channel uploads fall back here ("Viaje a Corea").
  { id: null, name: 'korea' },
  { id: 'PLOZ1_i7WA_ECACxs7BkfGh_ZxTSwQ_s7y', name: 'finance' },
  { id: 'PLOZ1_i7WA_EAeKcYgHWr9MjHlK8JCDJKr', name: 'kubernetes' },
  // Removed on YouTube (Dec 2026); existing IDs preserved from src/config/videos.ts
  // and uncategorized non-Spanish channel uploads fall back here ("Development").
  { id: null, name: 'development' },
  { id: 'PLOZ1_i7WA_EC5yyJi_oSJ44bA2Ek7JcD0', name: 'security' },
  { id: 'PLOZ1_i7WA_EDVKibanO4XgyJJxa1ryWbE', name: 'programming' },
]

async function fetchPlaylistVideos(playlistId: string, apiKey: string): Promise<PlaylistVideo[]> {
  const videos: PlaylistVideo[] = []
  let pageToken = ''

  try {
    while (true) {
      const url = new URL('https://www.googleapis.com/youtube/v3/playlistItems')
      url.searchParams.set('playlistId', playlistId)
      url.searchParams.set('part', 'snippet')
      url.searchParams.set('maxResults', '50')
      url.searchParams.set('key', apiKey)
      if (pageToken) url.searchParams.set('pageToken', pageToken)

      const response = await fetch(url.toString())
      if (!response.ok) {
        throw new Error(`API error: ${response.status} ${response.statusText}`)
      }

      const data = await response.json()

      if (data.error) {
        throw new Error(`API error: ${data.error.message}`)
      }

      const items = data.items || []
      for (const item of items) {
        const videoId = item.snippet?.resourceId?.videoId
        const title = item.snippet?.title
        const description = item.snippet?.description
        if (videoId && title) {
          videos.push({ id: videoId, title, description })
        }
      }

      pageToken = data.nextPageToken
      if (!pageToken) break
    }
  } catch (error) {
    console.error(
      `Failed to fetch playlist ${playlistId}:`,
      error instanceof Error ? error.message : error
    )
  }

  return videos
}

interface FetchResult {
  metadata: VideoMetadata[]
  /** Extra snippet language/description signals used only for fallback category routing. */
  classificationInfo: Map<string, FallbackClassificationInput>
  /** Private/deleted/missing IDs — always hidden. */
  hiddenIds: string[]
  /** YouTube Shorts detected via duration < 2 min — always hidden from wiki pipeline. */
  shortIds: string[]
}

async function fetchVideoMetadata(videoIds: string[], apiKey: string): Promise<FetchResult> {
  const uniqueIds = [...new Set(videoIds)]
  if (uniqueIds.length === 0) {
    return { metadata: [], classificationInfo: new Map(), hiddenIds: [], shortIds: [] }
  }

  const allMetadata: VideoMetadata[] = []
  const classificationInfo = new Map<string, FallbackClassificationInput>()
  const returnedIds = new Set<string>()
  const nonPublicIds: string[] = []
  const shortIds: string[] = []
  const BATCH_SIZE = 50 // YouTube API max is 50 per request

  try {
    for (let i = 0; i < uniqueIds.length; i += BATCH_SIZE) {
      const batch = uniqueIds.slice(i, i + BATCH_SIZE)
      const ids = batch.join(',')
      // contentDetails.duration is the authoritative Shorts signal (title tags are optional)
      const url = `https://www.googleapis.com/youtube/v3/videos?part=snippet,statistics,status,contentDetails&id=${ids}&key=${apiKey}`

      const response = await fetch(url)

      if (!response.ok) {
        throw new Error(`YouTube API error: ${response.status} ${response.statusText}`)
      }

      const data = await response.json()

      if (data.error) {
        throw new Error(`YouTube API error: ${data.error.message}`)
      }

      for (const item of data.items || []) {
        returnedIds.add(item.id)
        const privacy = item.status?.privacyStatus

        const title = item.snippet?.title || ''
        const tags = (item.snippet?.tags || []).map((tag: string) => tag.toLowerCase())
        classificationInfo.set(item.id, {
          title,
          description: item.snippet?.description,
          tags,
          defaultAudioLanguage: item.snippet?.defaultAudioLanguage,
          defaultLanguage: item.snippet?.defaultLanguage,
        })

        if (privacy && privacy !== 'public') {
          nonPublicIds.push(item.id)
          console.log(`    ⊘ Skipping non-public video ${item.id} (${privacy})`)
          continue
        }

        const durationIso = item.contentDetails?.duration as string | undefined
        const durationSec = parseIso8601Duration(durationIso) ?? undefined
        const short = isYouTubeShort({ durationSec, durationIso, title })

        if (short) {
          shortIds.push(item.id)
          console.log(
            `    🩳 Short detected ${item.id} (${durationSec ?? '?'}s) — ${title.slice(0, 50)}`
          )
        }

        allMetadata.push({
          id: item.id,
          title,
          views: Number(item.statistics.viewCount) || 0,
          date: item.snippet.publishedAt || new Date().toISOString(),
          tags,
          ...(durationSec !== undefined ? { durationSec } : {}),
          isShort: short,
        })
      }
    }

    // Videos requested but not returned by YouTube are deleted/private
    const missingIds = uniqueIds.filter((id) => !returnedIds.has(id))
    if (missingIds.length > 0) {
      console.log(`    ⊘ ${missingIds.length} videos not returned by YouTube (deleted/private)`)
    }

    const hiddenIds = [...nonPublicIds, ...missingIds]
    return { metadata: allMetadata, classificationInfo, hiddenIds, shortIds }
  } catch (error) {
    console.error('Failed to fetch video metadata:', error instanceof Error ? error.message : error)
    return { metadata: [], classificationInfo: new Map(), hiddenIds: [], shortIds: [] }
  }
}

function readExistingMetadataCount(outputPath: string): number {
  try {
    const parsed = JSON.parse(readFileSync(outputPath, 'utf-8')) as { videos?: unknown[] }
    return Array.isArray(parsed.videos) ? parsed.videos.length : 0
  } catch {
    return 0
  }
}

function formatIdArray(ids: readonly string[]): string {
  if (ids.length === 0) return '[]'
  return `[\n    ${ids.map((id) => `'${id}'`).join(',\n    ')},\n  ]`
}

async function syncVideos() {
  loadEnv()
  const apiKey = process.env.VITE_YOUTUBE_API_KEY

  if (!apiKey) {
    console.warn(
      '⚠️  VITE_YOUTUBE_API_KEY not set.\n' +
        '   Falling back to offline metadata sync from existing JSON + raw transcripts.\n' +
        '   To refresh from YouTube, set VITE_YOUTUBE_API_KEY in .env.local (dev) or Vercel project settings (prod).'
    )

    const outputPath = resolve('public/videos-metadata.json')
    const wikiRawDir = resolve('..', 'wiki', 'raw', 'transcripts')

    let existing: { videos: VideoMetadata[] }
    try {
      existing = JSON.parse(readFileSync(outputPath, 'utf-8')) as { videos: VideoMetadata[] }
    } catch {
      existing = { videos: [] }
    }

    const byId = new Map(existing.videos.map((v) => [v.id, v]))

    for (const id of allVideoIds) {
      if (byId.has(id)) continue

      const rawPath = resolve(wikiRawDir, `${id}.md`)
      try {
        const raw = readFileSync(rawPath, 'utf-8')
        const title = raw.match(/\n#\s+(.+)\n/)?.[1]?.trim() || id
        const views = Number(raw.match(/\nviews:\s*(\d+)\n/)?.[1] || 0)
        const date = raw.match(/\ndate:\s*([^\n]+)\n/)?.[1]?.trim() || new Date().toISOString()

        byId.set(id, {
          id,
          title,
          views,
          date,
          tags: [],
        })
      } catch {
        byId.set(id, {
          id,
          title: id,
          views: 0,
          date: new Date().toISOString(),
          tags: [],
        })
      }
    }

    const videos = [...byId.values()].map((v) => ({
      ...v,
      // Ensure stable lowercase tags if they exist
      tags: (v.tags || []).map((t) => t.toLowerCase()),
    }))

    // Keep the output deterministic: group by category ordering, then views desc.
    videos.sort((a, b) => {
      const ca = videoCategories[a.id] || 'zzzz'
      const cb = videoCategories[b.id] || 'zzzz'
      if (ca !== cb) return ca.localeCompare(cb)
      return b.views - a.views
    })

    writeFileSync(
      outputPath,
      JSON.stringify(
        { videos, generatedAt: new Date().toISOString(), count: videos.length },
        null,
        2
      )
    )
    console.log(`  ✓ Offline metadata sync complete (${videos.length} videos)`)
    return
  }

  console.log('📡 Fetching playlists & channel uploads...\n')

  // Read current committed config so existing categories are always preserved
  const configPath = resolve('src/config/videos.ts')
  const currentConfig = readFileSync(configPath, 'utf-8')

  const currentByCategory: Partial<Record<CategoryName, string[]>> = {}
  for (const cat of CATEGORY_ORDER) {
    const regex = new RegExp(`${cat}:\\s*\\[([^\\]]*)\\]`, 's')
    const match = currentConfig.match(regex)
    if (match) {
      currentByCategory[cat] = (match[1].match(/'[^']+'/g) ?? []).map((s) => s.slice(1, -1))
    } else {
      currentByCategory[cat] = []
    }
  }

  // Fetch remaining live playlists (removed playlists are skipped; committed IDs preserved)
  const fetchedByPlaylist: Partial<Record<CategoryName, string[]>> = {}
  for (const playlist of PLAYLISTS) {
    if (!playlist.id) {
      const existingCount = currentByCategory[playlist.name]?.length ?? 0
      console.log(
        `  Skipping removed ${playlist.name} playlist (preserving ${existingCount} existing videos; uncategorized uploads will fall back here)`
      )
      fetchedByPlaylist[playlist.name] = []
      continue
    }

    console.log(`  Fetching ${playlist.name} playlist...`)
    const videos = await fetchPlaylistVideos(playlist.id, apiKey)
    fetchedByPlaylist[playlist.name] = videos.map((v) => v.id)
    console.log(`    ✓ Found ${videos.length} videos`)
  }

  // Fetch channel uploads playlist so videos missing from any playlist are still discovered
  console.log(`  Fetching channel uploads (${CHANNEL_UPLOADS_PLAYLIST_ID})...`)
  const channelUploadItems = await fetchPlaylistVideos(CHANNEL_UPLOADS_PLAYLIST_ID, apiKey)
  console.log(`    ✓ Found ${channelUploadItems.length} channel uploads`)

  // Gather all IDs to fetch metadata for (existing committed + live playlists + channel uploads)
  const allCandidateIds = [
    ...new Set([
      ...CATEGORY_ORDER.flatMap((cat) => [
        ...(fetchedByPlaylist[cat] ?? []),
        ...(currentByCategory[cat] ?? []),
      ]),
      ...channelUploadItems.map((u) => u.id),
    ]),
  ]

  // Fetch metadata for all videos before finalizing fallback routing & config write
  console.log('\n🎥 Fetching video metadata (incl. contentDetails.duration for Shorts)...')
  const {
    metadata: videos,
    classificationInfo,
    hiddenIds,
    shortIds,
  } = await fetchVideoMetadata(allCandidateIds, apiKey)

  if (videos.length === 0) {
    console.warn('⚠️  No video metadata fetched — keeping existing config and metadata untouched')
    return
  }

  // Enrich channel uploads with YouTube snippet language/tags/description for fallback routing
  const enrichedUploads: UploadCandidate[] = channelUploadItems.map((item) => {
    const info = classificationInfo.get(item.id)
    return {
      id: item.id,
      title: info?.title ?? item.title,
      description: info?.description ?? item.description,
      tags: info?.tags,
      defaultAudioLanguage: info?.defaultAudioLanguage,
      defaultLanguage: info?.defaultLanguage,
    }
  })

  const {
    merged: playlistData,
    newByCategory: newVideosFound,
    movedByCategory,
    preservedByCategory,
    fallbackByCategory,
  } = mergeCategoryPlaylists({
    currentByCategory,
    fetchedByPlaylist,
    channelUploads: enrichedUploads,
  })

  for (const cat of CATEGORY_ORDER) {
    const moved = movedByCategory[cat]
    if (moved && moved.length > 0) {
      console.log(`    ↪ Honored live ${cat} playlist for ${moved.length} moved video(s)`)
    }
    const preserved = preservedByCategory[cat]
    if (preserved && preserved.length > 0) {
      console.log(`    ⊕ Preserved ${preserved.length} existing ${cat} videos not in live playlist`)
    }
  }
  for (const target of ['korea', 'development'] as const) {
    const routed = fallbackByCategory[target]
    if (routed && routed.length > 0) {
      const label = target === 'korea' ? 'Viaje a Corea (Spanish)' : 'Development (default)'
      console.log(`    ↪ Routed ${routed.length} uncategorized upload(s) -> ${label}`)
    }
  }

  const totalNewVideos = Object.values(newVideosFound).reduce((sum, arr) => sum + arr.length, 0)
  const totalMovedVideos = Object.values(movedByCategory).reduce((sum, arr) => sum + arr.length, 0)

  if (hiddenIds.length > 0) {
    console.log(`\n🔒 ${hiddenIds.length} non-public/missing videos:`)
    hiddenIds.forEach((id) => console.log(`    - ${id}`))
  }

  if (shortIds.length > 0) {
    console.log(`\n🩳 ${shortIds.length} YouTube Shorts (duration < 2 min) — auto-hidden:`)
    shortIds.forEach((id) => {
      const v = videos.find((x) => x.id === id)
      console.log(`    - ${id} (${v?.durationSec ?? '?'}s) ${v?.title?.slice(0, 50) ?? ''}`)
    })
  }

  // Preserve manual HIDDEN entries (staged full videos not yet released), plus private + Shorts
  const manualHiddenRegex = /HIDDEN_VIDEO_IDS[^[]*\[([^\]]*)\]/s
  const manualMatch = currentConfig.match(manualHiddenRegex)
  // Extract only quoted string literals (real video IDs) from the HIDDEN block.
  const existingHiddenIds = manualMatch
    ? (manualMatch[1].match(/'[^']+'/g) ?? []).map((s) => s.slice(1, -1))
    : []
  const allHiddenIds = [...new Set([...hiddenIds, ...shortIds, ...existingHiddenIds])]

  // Assemble public metadata deterministically in category order, excluding Shorts & non-public
  const orderedIds = CATEGORY_ORDER.flatMap((cat) => playlistData[cat])
  const publicVideos = buildPublicVideoMetadata({
    fetched: videos,
    orderedIds,
    hiddenIds: new Set(hiddenIds),
    shortIds: new Set(shortIds),
  })

  // Guard against partial API outages clobbering existing metadata
  const outputPath = resolve('public/videos-metadata.json')
  const existingMetadataCount = readExistingMetadataCount(outputPath)
  if (existingMetadataCount > 0 && publicVideos.length < Math.floor(existingMetadataCount * 0.8)) {
    console.error(
      `⚠️  Refusing to overwrite metadata: fetched ${publicVideos.length} public videos vs ${existingMetadataCount} existing.`
    )
    return
  }

  // Update config if there are new videos, playlist moves, or hidden IDs changed
  const prevHiddenSorted = [...existingHiddenIds].sort().join(',')
  const nextHiddenSorted = [...allHiddenIds].sort().join(',')
  const configNeedsUpdate =
    totalNewVideos > 0 || totalMovedVideos > 0 || prevHiddenSorted !== nextHiddenSorted
  if (configNeedsUpdate) {
    const reason = [
      totalNewVideos > 0 ? `${totalNewVideos} new videos` : null,
      totalMovedVideos > 0 ? `${totalMovedVideos} playlist moves` : null,
      shortIds.length > 0 ? `${shortIds.length} shorts` : null,
      hiddenIds.length > 0 ? `${hiddenIds.length} non-public` : null,
    ]
      .filter(Boolean)
      .join(', ')
    console.log(`\n📝 Updating video config (${reason || 'hidden set changed'})...`)

    const newConfig = `/**
 * Centralized video configuration
 * Single source of truth for all video IDs across the app
 */

import { z } from 'zod'

// Schema for validating video metadata responses
export const VideoMetadataSchema = z.object({
  id: z.string(),
  title: z.string(),
  views: z.number().nonnegative(),
  date: z.string().datetime(),
  tags: z.array(z.string()).optional(),
  /** Duration in seconds from YouTube contentDetails (authoritative Shorts signal). */
  durationSec: z.number().nonnegative().optional(),
  /** True when classified as a YouTube Short (duration < 2 min). */
  isShort: z.boolean().optional(),
})

export const VideoMetadataResponseSchema = z.object({
  videos: z.array(VideoMetadataSchema),
  source: z.enum(['api', 'fallback', 'placeholder']).optional(),
  timestamp: z.string().datetime().optional(),
})

export type VideoMetadata = z.infer<typeof VideoMetadataSchema>
export type VideoMetadataResponse = z.infer<typeof VideoMetadataResponseSchema>

export const VIDEO_CONFIG = {
  korea: ${formatIdArray(playlistData.korea)},
  finance: ${formatIdArray(playlistData.finance)},
  kubernetes: ${formatIdArray(playlistData.kubernetes)},
  development: ${formatIdArray(playlistData.development)},
  security: ${formatIdArray(playlistData.security)},
  programming: ${formatIdArray(playlistData.programming)},
} as const

/**
 * Videos to hide from the showcase regardless of YouTube privacy status.
 * Auto-synced by sync-videos.ts:
 *   - private/deleted videos
 *   - YouTube Shorts (duration < 2 min via contentDetails — title tags are NOT reliable)
 * Manual IDs may also be added for staged full videos not yet released to the wiki.
 */
export const HIDDEN_VIDEO_IDS: ReadonlySet<string> = new Set([
${allHiddenIds.map((id) => `  '${id}',`).join('\n')}
])

export const allVideoIds = [
  ...VIDEO_CONFIG.korea,
  ...VIDEO_CONFIG.finance,
  ...VIDEO_CONFIG.kubernetes,
  ...VIDEO_CONFIG.development,
  ...VIDEO_CONFIG.security,
  ...VIDEO_CONFIG.programming,
].filter((id) => !HIDDEN_VIDEO_IDS.has(id))

export const videoCategories: Record<string, keyof typeof VIDEO_CONFIG> = {}

Object.entries(VIDEO_CONFIG).forEach(([category, ids]) => {
  ids.forEach((id) => {
    videoCategories[id] = category as keyof typeof VIDEO_CONFIG
  })
})
`

    writeFileSync(configPath, newConfig)
    console.log('  ✓ Updated src/config/videos.ts')
  } else {
    console.log('\n✓ Config is up to date (no new videos, no hidden changes)')
  }

  // Save public metadata (exclude Shorts — they live only in HIDDEN_VIDEO_IDS)
  const output = {
    videos: publicVideos,
    generatedAt: new Date().toISOString(),
    count: publicVideos.length,
  }

  writeFileSync(outputPath, JSON.stringify(output, null, 2))
  console.log(
    `  ✓ Generated ${publicVideos.length} public video metadata (excluded ${shortIds.length} Shorts)`
  )
  console.log(`  ✓ Saved to ${outputPath}`)

  // Print summary
  console.log('\n✅ Sync complete!')
  if (totalNewVideos > 0) {
    console.log(`\nNew videos by category:`)
    for (const [category, ids] of Object.entries(newVideosFound)) {
      console.log(`  ${category}: ${ids.length} new`)
      ids.forEach((id) => console.log(`    - ${id}`))
    }
  }
  if (shortIds.length > 0) {
    console.log(
      `\n🩳 Shorts auto-hidden via duration < 2 min (title tags not required): ${shortIds.length}`
    )
  }
}

syncVideos().catch((err) => {
  console.error('Fatal error:', err instanceof Error ? err.message : String(err))
  process.exit(1)
})
