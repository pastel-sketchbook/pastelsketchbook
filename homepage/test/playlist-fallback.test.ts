import { describe, expect, test } from 'bun:test'
import { readFileSync } from 'fs'
import { resolve } from 'path'
import { VIDEO_CONFIG } from '../src/config/videos'
import {
  buildPublicVideoMetadata,
  CATEGORY_ORDER,
  classifyFallbackCategory,
  isSpanishVideo,
  mergeCategoryPlaylists,
} from '../src/lib/playlist-fallback'

describe('isSpanishVideo & classifyFallbackCategory', () => {
  test('routes videos with Spanish YouTube language metadata to korea', () => {
    expect(isSpanishVideo({ title: 'Busan 2027', defaultAudioLanguage: 'es' })).toBe(true)
    expect(isSpanishVideo({ title: 'Busan 2027', defaultAudioLanguage: 'es-419' })).toBe(true)
    expect(isSpanishVideo({ title: 'Busan 2027', defaultLanguage: 'es-ES' })).toBe(true)
    expect(classifyFallbackCategory({ title: 'Busan 2027', defaultAudioLanguage: 'es' })).toBe(
      'korea'
    )
  })

  test('routes videos with Viaje a Corea / Spanish tags to korea', () => {
    expect(classifyFallbackCategory({ title: 'Incheon', tags: ['viaje', 'corea'] })).toBe('korea')
    expect(classifyFallbackCategory({ title: 'Travel Notes', tags: ['Español'] })).toBe('korea')
  })

  test('routes Spanish-titled videos without language metadata to korea', () => {
    expect(classifyFallbackCategory({ title: 'Un Viaje a Sokcho' })).toBe('korea')
    expect(classifyFallbackCategory({ title: 'Seúl 2026: Tu Diario de Viaje' })).toBe('korea')
    expect(classifyFallbackCategory({ title: '¿Cómo Aprender Coreano?' })).toBe('korea')
    expect(classifyFallbackCategory({ title: 'España y Corea del Sur' })).toBe('korea')
  })

  test('routes Spanish-description videos with neutral title when audio language is unset', () => {
    expect(
      classifyFallbackCategory({
        title: 'Daejeon 2027',
        description:
          'Una guía completa para tu viaje por Corea del Sur con apuntes de cultura y comida.',
      })
    ).toBe('korea')
  })

  test('routes English technical videos and OCR Al-typo titles to development', () => {
    expect(
      classifyFallbackCategory({
        title: 'Reins: The Framework for Al-Assisted Development',
        tags: ['ai', 'development'],
      })
    ).toBe('development')
    expect(
      classifyFallbackCategory({
        title: 'Compound Engineering',
        tags: ['al', 'plan'],
      })
    ).toBe('development')
    expect(
      classifyFallbackCategory({
        title: 'The Modern JVM Architectural Playbook',
        defaultAudioLanguage: 'en',
      })
    ).toBe('development')
  })

  test('respects explicit non-Spanish audio language on English titles', () => {
    expect(
      classifyFallbackCategory({
        title: 'Daejeon 2027',
        description: 'Una guía para tu viaje por Corea del Sur con comida y cultura.',
        defaultAudioLanguage: 'en-US',
      })
    ).toBe('development')
  })

  test('achieves 100% accuracy across the committed catalog', () => {
    const metadataPath = resolve(import.meta.dir, '../public/videos-metadata.json')
    const parsed = JSON.parse(readFileSync(metadataPath, 'utf-8')) as {
      videos: Array<{ id: string; title: string; tags?: string[] }>
    }
    const koreaIds = new Set<string>(VIDEO_CONFIG.korea)

    const falsePositives: string[] = []
    const falseNegatives: string[] = []

    for (const video of parsed.videos) {
      const predicted = classifyFallbackCategory(video)
      const isKorea = koreaIds.has(video.id)
      if (isKorea && predicted !== 'korea') {
        falseNegatives.push(`${video.id}: ${video.title}`)
      }
      if (!isKorea && predicted === 'korea') {
        falsePositives.push(`${video.id}: ${video.title}`)
      }
    }

    expect(falsePositives).toEqual([])
    expect(falseNegatives).toEqual([])
  })
})

describe('mergeCategoryPlaylists', () => {
  test('preserves all existing korea and development videos when their playlists are gone', () => {
    const result = mergeCategoryPlaylists({
      currentByCategory: {
        korea: ['k1', 'k2'],
        finance: ['f1'],
        kubernetes: ['kube1'],
        development: ['d1', 'd2', 'd3'],
        security: ['s1'],
        programming: ['p1'],
      },
      fetchedByPlaylist: {
        korea: [],
        finance: ['f2', 'f1'],
        kubernetes: ['kube1'],
        development: [],
        security: ['s1'],
        programming: ['p1'],
      },
      channelUploads: [
        { id: 'new_dev', title: 'Building Reliable Rust Services', defaultAudioLanguage: 'en' },
        { id: 'new_es', title: 'Mi Cuaderno de Viaje: Suwon', tags: ['viaje', 'corea'] },
        { id: 'f2', title: 'New Finance Talk' }, // already in finance playlist
        { id: 'd1', title: 'Existing Dev Talk' }, // already preserved in development
        { id: 'k1', title: 'Existing Korea Talk' }, // already preserved in korea
        { id: 'kube1', title: 'Existing Kube Talk' }, // already in kubernetes
      ],
    })

    expect(result.merged.korea).toEqual(['new_es', 'k1', 'k2'])
    expect(result.merged.development).toEqual(['new_dev', 'd1', 'd2', 'd3'])
    expect(result.merged.finance).toEqual(['f2', 'f1'])
    expect(result.merged.kubernetes).toEqual(['kube1'])
    expect(result.merged.security).toEqual(['s1'])
    expect(result.merged.programming).toEqual(['p1'])

    expect(result.fallbackByCategory).toEqual({
      korea: ['new_es'],
      development: ['new_dev'],
    })
    expect(result.newByCategory).toEqual({
      korea: ['new_es'],
      finance: ['f2'],
      development: ['new_dev'],
    })
    expect(result.preservedByCategory).toEqual({
      korea: ['k1', 'k2'],
      development: ['d1', 'd2', 'd3'],
    })
  })

  test('honors a video’s live playlist when present, even if previously in another category', () => {
    const result = mergeCategoryPlaylists({
      currentByCategory: {
        korea: ['k1'],
        finance: ['f1'],
        kubernetes: ['kube1'],
        development: ['d1', 'd2'],
        security: [],
        programming: [],
      },
      fetchedByPlaylist: {
        finance: ['d1', 'f1'], // d1 added to finance playlist -> honor finance
        kubernetes: ['k1', 'kube1'], // k1 added to kubernetes playlist -> honor kubernetes
      },
      channelUploads: [
        { id: 'd1', title: 'Moved to Finance' },
        { id: 'd2', title: 'Still in Development' },
      ],
    })

    expect(result.merged.finance).toEqual(['d1', 'f1'])
    expect(result.merged.kubernetes).toEqual(['k1', 'kube1'])
    expect(result.merged.development).toEqual(['d2'])
    expect(result.merged.korea).toEqual([])
    expect(result.movedByCategory).toEqual({
      finance: [{ id: 'd1', from: 'development' }],
      kubernetes: [{ id: 'k1', from: 'korea' }],
    })

    const allIds = CATEGORY_ORDER.flatMap((c) => result.merged[c])
    expect(new Set(allIds).size).toBe(allIds.length)
  })

  test('prefers committed category without churn when a video appears in two live playlists', () => {
    const result = mergeCategoryPlaylists({
      currentByCategory: {
        korea: [],
        finance: [],
        kubernetes: [],
        development: [],
        security: ['s1'],
        programming: [],
      },
      fetchedByPlaylist: {
        finance: ['s1'],
        security: ['s1'],
      },
    })

    expect(result.merged.security).toEqual(['s1'])
    expect(result.merged.finance).toEqual([])
    expect(result.movedByCategory).toEqual({})
  })
})

describe('buildPublicVideoMetadata', () => {
  test('orders deterministically, deduplicates, and excludes hidden/short IDs', () => {
    const fetched = [
      { id: 'b', title: 'B', views: 20, date: '2026-12-01T00:00:00Z' },
      { id: 'a', title: 'A', views: 10, date: '2026-12-01T00:00:00Z' },
      { id: 's', title: 'Short', views: 5, date: '2026-12-01T00:00:00Z', isShort: true },
      { id: 'h', title: 'Hidden', views: 1, date: '2026-12-01T00:00:00Z' },
    ]

    const result = buildPublicVideoMetadata({
      fetched,
      orderedIds: ['a', 'b', 'a', 's', 'h', 'missing'],
      hiddenIds: new Set(['h']),
      shortIds: new Set(['s']),
    })

    expect(result.map((v) => v.id)).toEqual(['a', 'b'])
  })
})
