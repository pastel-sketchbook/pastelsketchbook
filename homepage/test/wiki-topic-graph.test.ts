import { describe, expect, test } from 'bun:test'
import {
  jaccardFiltered,
  selectBestChapterVote,
  tagTokens,
  tokenizeText,
} from '../src/books/book-classifier'
import {
  clusterVideos,
  computeRelatedVideos,
  findSharedTags,
  parseDetailMarkdown,
  slugifyTopic,
  topicVariants,
} from '../src/wiki/wiki-topic-graph'
import { parseWikiCliArgs, selectWikiVideos } from '../scripts/lib/wiki-selection-policy'

describe('Wiki topic graph & detail parser', () => {
  test('Given a standard detail markdown page, When parsed, Then summary, takeaways, and topics are extracted', () => {
    const md = `---
type: video
videoId: abc123
---

# Sample Talk

## Summary

A concise architectural summary.

## Key Takeaways

- First concrete takeaway.
- Second concrete takeaway.

## Topics Covered

\`rust async\` · \`tokio runtime\` · \`server-sent events\`

---
*Auto-generated*
`
    const parsed = parseDetailMarkdown(md)
    expect(parsed).toEqual({
      summary: 'A concise architectural summary.',
      takeaways: ['First concrete takeaway.', 'Second concrete takeaway.'],
      topics: ['rust async', 'tokio runtime', 'server-sent events'],
    })
  })

  test('Given a detail page without a Summary section, When parsed, Then null is returned', () => {
    expect(parseDetailMarkdown('# Empty\n\n## Key Takeaways\n\n- None\n')).toBeNull()
  })

  test('Given shared topic tokens across videos, When computing related videos, Then self is excluded and same-category siblings rank first', () => {
    const details = new Map([
      ['v1', { summary: 's1', takeaways: [], topics: ['rust async', 'tokio runtime'] }],
      ['v2', { summary: 's2', takeaways: [], topics: ['rust async', 'tokio runtime'] }],
      ['v3', { summary: 's3', takeaways: [], topics: ['rust async', 'tokio runtime'] }],
      ['v4', { summary: 's4', takeaways: [], topics: ['retirement planning'] }],
    ])
    const categories = new Map([
      ['v1', 'development'],
      ['v2', 'security'],
      ['v3', 'development'],
      ['v4', 'finance'],
    ])

    const related = computeRelatedVideos(details, categories, 'v1', 5)
    expect(related.map((r) => r.id)).toEqual(['v3', 'v2'])
    expect(related.some((r) => r.id === 'v1')).toBe(false)
    expect(related[0].score).toBeGreaterThan(related[1].score)
  })

  test('topicVariants expands parentheticals and known acronyms, slugifyTopic normalizes slugs', () => {
    expect(topicVariants('Server-Sent Events (SSE)')).toContain('sse')
    expect(slugifyTopic('Zero-Trust / AKS Networking!')).toBe('zero-trust-aks-networking')
  })

  test('clusterVideos requires at least 2 matching videos per cluster and findSharedTags finds cross-category overlap', () => {
    const clusters = clusterVideos([
      { id: '1', title: 'Rust Ownership', views: 10, date: '2026-01-01T00:00:00Z', tags: ['rust'] },
      { id: '2', title: 'Rust Async', views: 20, date: '2026-01-02T00:00:00Z', tags: ['rust'] },
      { id: '3', title: 'CUE Schemas', views: 5, date: '2026-01-03T00:00:00Z', tags: ['cue'] },
    ])
    expect(clusters.map((c) => c.name)).toEqual(['Rust'])

    const shared = findSharedTags({
      development: new Map([
        ['rust', 5],
        ['jsx', 1],
      ]),
      security: new Map([['rust', 2]]),
    })
    expect(shared).toEqual([{ tag: 'rust', categories: ['development', 'security'] }])
  })
})

describe('Book classifier pure helpers', () => {
  test('jaccardFiltered and selectBestChapterVote honor category-allowed chapters', () => {
    const a = new Set(tokenizeText('Rust Tokio Async Runtime'))
    const b = new Set(tagTokens('rust-tokio-runtime'))
    expect(jaccardFiltered(a, b)).toBeGreaterThan(0.5)

    const best = selectBestChapterVote(
      [
        {
          bookId: 'b1',
          bookTitle: 'Book',
          chapterNumber: 1,
          chapterTitle: 'Disallowed',
          score: 0.9,
          reasons: ['r'],
        },
        {
          bookId: 'b1',
          bookTitle: 'Book',
          chapterNumber: 6,
          chapterTitle: 'Allowed',
          score: 0.4,
          reasons: ['r'],
        },
      ],
      new Set([6, 7])
    )
    expect(best?.chapterNumber).toBe(6)
  })
})

describe('Wiki CLI selection policy', () => {
  test('parses flags cleanly and excludes Shorts from selection', () => {
    const args = parseWikiCliArgs(120_000, ['--all', '--force', '--max-chars', '50000'])
    expect(args).toEqual({
      top: 10,
      all: true,
      force: true,
      maxChars: 50000,
    })

    const selection = selectWikiVideos(
      [
        {
          id: 'full1',
          title: 'Full Talk',
          views: 100,
          date: '2026-01-01T00:00:00Z',
          durationSec: 600,
        },
        {
          id: 'short1',
          title: 'Short Clip',
          views: 999,
          date: '2026-01-01T00:00:00Z',
          durationSec: 55,
        },
      ],
      { all: true, top: 10 }
    )
    expect(selection.selected.map((v) => v.id)).toEqual(['full1'])
    expect(selection.excludedShorts).toBe(1)
  })
})
