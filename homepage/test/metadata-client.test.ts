import { describe, expect, test } from 'bun:test'
import { categoryLabel, showcaseCategoryLabel, SHOWCASE_TABS } from '../src/catalog/categories'
import {
  chunkIds,
  fetchVideoMetadataCatalog,
  METADATA_API_MAX_IDS,
  type FetchLike,
} from '../src/catalog/metadata-client'

function jsonResponse(body: unknown, status = 200): Response {
  return new Response(JSON.stringify(body), {
    status,
    headers: { 'Content-Type': 'application/json' },
  })
}

describe('Showcase ↔ Metadata API contract', () => {
  test('Given >50 video IDs, When metadata is requested, Then every API call stays within the 50-ID limit and merges results', async () => {
    const ids = Array.from({ length: 120 }, (_, i) => `vid_${String(i).padStart(3, '0')}`)
    const requestedBatchSizes: number[] = []

    const fakeFetch: FetchLike = async (input) => {
      const url = String(input)
      expect(url.startsWith('/api/videos/metadata?ids=')).toBe(true)
      const batch = url.split('ids=')[1].split(',')
      requestedBatchSizes.push(batch.length)
      expect(batch.length).toBeLessThanOrEqual(METADATA_API_MAX_IDS)

      return jsonResponse({
        videos: batch.map((id) => ({
          id,
          title: `Title ${id}`,
          views: 10,
          date: '2026-12-01T00:00:00Z',
        })),
      })
    }

    const result = await fetchVideoMetadataCatalog(ids, { fetchFn: fakeFetch })

    expect(result.source).toBe('api')
    expect(result.error).toBeUndefined()
    expect(requestedBatchSizes).toEqual([50, 50, 20])
    expect(result.videos.length).toBe(120)
    expect(result.videos[0].id).toBe('vid_000')
    expect(result.videos[119].id).toBe('vid_119')
  })

  test('Given API returns 429 rate-limited, When metadata is requested, Then static /videos-metadata.json fallback is served', async () => {
    const fakeFetch: FetchLike = async (input) => {
      const url = String(input)
      if (url.startsWith('/api/videos/metadata')) {
        return jsonResponse({ error: 'Too many requests' }, 429)
      }
      if (url === '/videos-metadata.json') {
        return jsonResponse({
          videos: [{ id: 'v1', title: 'Cached Talk', views: 99, date: '2026-12-01T00:00:00Z' }],
        })
      }
      return new Response('Not found', { status: 404 })
    }

    const result = await fetchVideoMetadataCatalog(['v1'], { fetchFn: fakeFetch })

    expect(result.source).toBe('fallback')
    expect(result.error).toContain('rate limited')
    expect(result.videos).toEqual([
      { id: 'v1', title: 'Cached Talk', views: 99, date: '2026-12-01T00:00:00Z' },
    ])
  })

  test('Given both API and static fallback fail, When metadata is requested, Then placeholder entries keep UI navigable', async () => {
    const fakeFetch: FetchLike = async () => {
      throw new Error('network down')
    }

    const result = await fetchVideoMetadataCatalog(['a', 'b'], { fetchFn: fakeFetch })

    expect(result.source).toBe('placeholder')
    expect(result.videos.map((v) => v.id)).toEqual(['a', 'b'])
    expect(result.videos.every((v) => v.title === 'Metadata unavailable')).toBe(true)
  })

  test('chunkIds rejects non-positive batch sizes', () => {
    expect(() => chunkIds(['a'], 0)).toThrow()
  })
})

describe('Category bounded-context labels', () => {
  test('keeps "Viaje a Corea" on Showcase and "Learn Spanish" on Wiki', () => {
    expect(showcaseCategoryLabel('korea')).toBe('Viaje a Corea')
    expect(categoryLabel('korea')).toBe('Learn Spanish')

    const koreaTab = SHOWCASE_TABS.find((t) => t.id === 'korea')
    expect(koreaTab?.label).toBe('Viaje a Corea')
  })
})
