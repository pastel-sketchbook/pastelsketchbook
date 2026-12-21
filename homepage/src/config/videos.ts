/**
 * Centralized video configuration & schema.
 *
 * Schema and derived indexes live here; mutable catalog IDs live in
 * `src/config/video-catalog.json` so sync updates never rewrite TypeScript source.
 */

import { z } from 'zod'
import type { CategoryName } from '../catalog/categories'
import videoCatalog from './video-catalog.json'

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

export interface VideoCatalogFile {
  categories: Record<CategoryName, string[]>
  hiddenVideoIds: string[]
}

export const VIDEO_CONFIG: Readonly<Record<CategoryName, readonly string[]>> =
  videoCatalog.categories

/**
 * Videos to hide from the showcase regardless of YouTube privacy status.
 * Auto-synced into `src/config/video-catalog.json` by `sync-videos.ts`:
 *   - private/deleted videos
 *   - YouTube Shorts (duration < 2 min via contentDetails — title tags are NOT reliable)
 * Manual IDs may also be added for staged full videos not yet released to the wiki.
 */
export const HIDDEN_VIDEO_IDS: ReadonlySet<string> = new Set(videoCatalog.hiddenVideoIds)

export const allVideoIds = [
  ...VIDEO_CONFIG.korea,
  ...VIDEO_CONFIG.finance,
  ...VIDEO_CONFIG.kubernetes,
  ...VIDEO_CONFIG.development,
  ...VIDEO_CONFIG.security,
  ...VIDEO_CONFIG.programming,
].filter((id) => !HIDDEN_VIDEO_IDS.has(id))

export const videoCategories: Record<string, CategoryName> = {}

for (const [category, ids] of Object.entries(VIDEO_CONFIG) as [CategoryName, readonly string[]][]) {
  for (const id of ids) {
    videoCategories[id] = category
  }
}
