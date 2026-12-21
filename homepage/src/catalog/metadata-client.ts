/**
 * Client for retrieving public video metadata with bounded batching and graceful fallback.
 *
 * Contract with `/api/videos/metadata`:
 *   - Each request carries at most `METADATA_API_MAX_IDS` (50) video IDs.
 *   - If any live API batch fails (network, 429, 5xx, non-OK), falls back to
 *     static `/videos-metadata.json`.
 *   - If both live API and static fallback fail, emits placeholder entries so UI stays usable.
 */

import { logger } from '../lib/logger'

export const METADATA_API_MAX_IDS = 50

export interface VideoMetadataItem {
  id: string
  title: string
  views: number
  date: string
  tags?: string[]
}

export interface MetadataResult {
  videos: VideoMetadataItem[]
  source: 'api' | 'fallback' | 'placeholder'
  error?: string
}

export type FetchLike = (input: string | URL) => Promise<Response>

export function chunkIds(ids: readonly string[], batchSize = METADATA_API_MAX_IDS): string[][] {
  if (batchSize <= 0) throw new Error('batchSize must be positive')
  const batches: string[][] = []
  for (let i = 0; i < ids.length; i += batchSize) {
    batches.push(ids.slice(i, i + batchSize))
  }
  return batches
}

export async function fetchVideoMetadataCatalog(
  videoIds: readonly string[],
  options?: { fetchFn?: FetchLike; batchSize?: number }
): Promise<MetadataResult> {
  const fetchFn: FetchLike = options?.fetchFn ?? ((url) => fetch(url))
  const batchSize = options?.batchSize ?? METADATA_API_MAX_IDS
  const batches = chunkIds(videoIds, batchSize)

  try {
    const videos: VideoMetadataItem[] = []

    for (const batch of batches) {
      const apiResponse = await fetchFn(`/api/videos/metadata?ids=${batch.join(',')}`)

      if (apiResponse.status === 429) {
        throw new Error('API rate limited - too many requests')
      }

      if (!apiResponse.ok) {
        throw new Error(`API returned ${apiResponse.status}`)
      }

      const data = (await apiResponse.json()) as { videos?: VideoMetadataItem[] }
      if (!Array.isArray(data.videos)) {
        throw new Error('API returned invalid metadata payload')
      }
      videos.push(...data.videos)
    }

    logger.info('Fetched metadata from API', {
      videoCount: videos.length,
      batches: batches.length,
      source: 'api',
    })
    return { videos, source: 'api' }
  } catch (error) {
    const errorMsg = error instanceof Error ? error.message : String(error)
    logger.warn('API route failed, falling back to static metadata', {
      error: errorMsg,
    })

    // Fallback: static JSON generated at build time
    try {
      const fallbackResponse = await fetchFn('/videos-metadata.json')
      if (fallbackResponse.ok) {
        const data = (await fallbackResponse.json()) as { videos?: VideoMetadataItem[] }
        if (Array.isArray(data.videos)) {
          logger.info('Using fallback metadata', {
            videoCount: data.videos.length,
            source: 'fallback',
          })
          return { videos: data.videos, source: 'fallback', error: errorMsg }
        }
      }
    } catch (fallbackError) {
      const fallbackErrorMsg =
        fallbackError instanceof Error ? fallbackError.message : String(fallbackError)
      logger.error('Fallback metadata also failed', fallbackErrorMsg)
    }

    // Last resort: placeholder records so the gallery remains navigable
    return {
      videos: videoIds.map((videoId) => ({
        id: videoId,
        title: 'Metadata unavailable',
        views: 0,
        date: new Date().toISOString(),
      })),
      source: 'placeholder',
      error: 'No metadata source available',
    }
  }
}
