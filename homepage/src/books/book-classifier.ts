/**
 * Pure text normalization, tokenization, and Jaccard similarity scoring
 * for classifying wiki videos into book chapters. Zero filesystem I/O.
 */

export const CLASSIFIER_STOP_WORDS: ReadonlySet<string> = new Set([
  'this',
  'that',
  'the',
  'and',
  'for',
  'with',
  'from',
  'into',
  'via',
  'but',
  'not',
  'are',
  'was',
  'has',
  'its',
  'can',
  'how',
  'new',
  'one',
  'two',
  'three',
  'four',
  'five',
  'six',
  'seven',
  'eight',
  'nine',
  'ten',
  'first',
  'second',
  'layer',
  'level',
  'old',
  'end',
  'era',
  'age',
  'world',
  'core',
  'over',
  'each',
  'does',
  'set',
  'our',
  'out',
  'key',
  'big',
  'top',
  'low',
  'far',
  'get',
  'way',
  'make',
  'made',
  'case',
  'code',
  'deep',
  'true',
  'real',
  'best',
  'some',
  'than',
  'more',
  'most',
  'much',
  'also',
  'even',
  'just',
  'well',
  'part',
  'role',
  'kind',
  'form',
  'year',
  'years',
  'time',
  'long',
  'very',
  'still',
  'across',
  'within',
  'without',
  'high',
  'between',
  'through',
  'during',
  'before',
  'after',
  'above',
  'below',
  'under',
  'about',
  'around',
  'every',
  'where',
])

export function normToken(s: string): string {
  return s
    .toLowerCase()
    .replace(/[-_\s]+/g, ' ')
    .trim()
}

export function tokenizeText(s: string): string[] {
  return normToken(s)
    .split(/[\s,;:.!?()/\\&]+/)
    .filter((t) => t.length > 2 && !CLASSIFIER_STOP_WORDS.has(t))
}

export function tagTokens(s: string): string[] {
  return normToken(s)
    .split(/[-_\s]+/)
    .filter((t) => t.length > 1 && !CLASSIFIER_STOP_WORDS.has(t))
}

export function jaccardFiltered(a: ReadonlySet<string>, b: ReadonlySet<string>): number {
  if (a.size === 0 || b.size === 0) return 0
  let intersection = 0
  for (const item of a) {
    if (b.has(item)) intersection++
  }
  const union = a.size + b.size - intersection
  return union === 0 ? 0 : intersection / union
}

export interface ChapterVote {
  bookTitle: string
  chapterNumber: number
  chapterTitle: string
  bookId: string
  score: number
  reasons: string[]
}

export function selectBestChapterVote(
  votes: readonly ChapterVote[],
  allowedChapters: ReadonlySet<number>
): ChapterVote | null {
  const filtered = votes.filter(
    (v) => allowedChapters.size === 0 || allowedChapters.has(v.chapterNumber)
  )
  if (filtered.length === 0) return null
  return [...filtered].sort((a, b) => b.score - a.score)[0]
}
