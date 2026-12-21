/**
 * Playlist fallback classification & safe category merging for YouTube sync.
 *
 * Background (Dec 2026):
 * Two YouTube playlists ("Development" and "Viaje a Corea") were removed.
 * When syncing from YouTube:
 *   1. Every video already present in `src/config/videos.ts` keeps its existing
 *      category untouched — zero disruption to existing categorization or metadata.
 *   2. Any video discovered from channel uploads that is not in any remaining
 *      playlist (and not already categorized in `videos.ts`) is classified by
 *      language:
 *        - Spanish videos -> `korea` ("Viaje a Corea")
 *        - Everything else -> `development` ("Development")
 */

export const CATEGORY_ORDER = [
  'korea',
  'finance',
  'kubernetes',
  'development',
  'security',
  'programming',
] as const

export type CategoryName = (typeof CATEGORY_ORDER)[number]

export interface FallbackClassificationInput {
  title?: string | null
  description?: string | null
  tags?: string[] | null
  defaultAudioLanguage?: string | null
  defaultLanguage?: string | null
}

export interface UploadCandidate extends FallbackClassificationInput {
  id: string
}

export interface MergeCategoryPlaylistsInput {
  currentByCategory: Partial<Record<CategoryName, readonly string[]>>
  fetchedByPlaylist: Partial<Record<CategoryName, readonly string[]>>
  channelUploads?: readonly UploadCandidate[]
}

export interface MergeCategoryPlaylistsResult {
  merged: Record<CategoryName, string[]>
  newByCategory: Partial<Record<CategoryName, string[]>>
  movedByCategory: Partial<Record<CategoryName, Array<{ id: string; from: CategoryName }>>>
  preservedByCategory: Partial<Record<CategoryName, string[]>>
  fallbackByCategory: Partial<Record<'korea' | 'development', string[]>>
}

const SPANISH_TAGS = new Set([
  'viaje',
  'corea',
  'viaje a corea',
  'español',
  'espanol',
  'spanish',
  'latinoamérica',
  'latinoamerica',
  'seúl',
  'seul',
])

const SPANISH_STRONG_CHAR_RE = /[ñÑ¿¡]/
const SPANISH_ACCENT_RE = /[áéíóúüÁÉÍÓÚÜ]/
const KOREAN_SPANISH_LESSON_RE = /스페인어/

/**
 * Unmistakably Spanish vocabulary (never English words) — a single match in a title
 * is enough when combined with Spanish context or on its own for Viaje a Corea titles.
 */
const SPANISH_EXCLUSIVE_WORD_RE =
  /\b(viaje|corea|espa[nñ]ol|cuaderno|apuntes|diario|recuerdo|mudarse|reubicaci[oó]n|inversi[oó]n|supervivencia|comida|bocetos|llegada|latinoam[eé]rica|se[uú]l|gu[ií]a|sabidur[ií]a|coraz[oó]n|espa[nñ]a)\b/gi

/**
 * Common Spanish words (excluding English words like "plan", "con", "no", "a",
 * and avoiding case-insensitive "al" which collides with OCR "Al" typos for "AI").
 */
const SPANISH_WORD_RE =
  /\b(el|la|los|las|del|una|unos|unas|para|por|sin|tu|mi|su|gu[ií]a|viaje|corea|espa[nñ]ol|cuaderno|apuntes|diario|recuerdo|hasta|pronto|maestro|mudarse|reubicaci[oó]n|inversi[oó]n|supervivencia|arte|pedir|comida|museo|muros|coraz[oó]n|sabidur[ií]a|tonos|bocetos|llegada|latinoam[eé]rica|se[uú]l|c[oó]mo|qu[eé]|sobre|desde|hacia|entre|ciudad|cultura|idioma|aprender|historia|vida|espa[nñ]a|m[eé]xico|panam[aá]|costa|rica)\b/gi

const SPANISH_SUPPORT_RE = /\b(de|en|un|con|y)\b/gi

function uniqueLowerMatches(text: string, regex: RegExp): string[] {
  const matches = text.match(regex)
  if (!matches) return []
  return [...new Set(matches.map((m) => m.toLowerCase()))]
}

function isSpanishCode(lang: string | null | undefined): boolean {
  const normalized = (lang ?? '').trim().toLowerCase()
  return normalized === 'es' || normalized.startsWith('es-') || normalized.startsWith('es_')
}

/**
 * Returns true when a video is Spanish (or a Spanish-language Viaje a Corea entry)
 * and should be routed to the `korea` ("Viaje a Corea") category when missing a playlist.
 */
export function isSpanishVideo(input: FallbackClassificationInput): boolean {
  if (isSpanishCode(input.defaultAudioLanguage) || isSpanishCode(input.defaultLanguage)) {
    return true
  }

  const tags = (input.tags ?? []).map((t) => t.trim().toLowerCase())
  if (tags.some((t) => SPANISH_TAGS.has(t))) {
    return true
  }

  const title = (input.title ?? '').trim()
  if (KOREAN_SPANISH_LESSON_RE.test(title)) {
    return true
  }

  // If YouTube explicitly marks non-Spanish audio (e.g. "en", "ko"), trust it
  // unless Spanish tags or Korean-Spanish-lesson title matched above.
  const audioLang = (input.defaultAudioLanguage ?? '').trim().toLowerCase()
  if (audioLang && !isSpanishCode(audioLang)) {
    return false
  }

  if (title) {
    if (SPANISH_STRONG_CHAR_RE.test(title)) {
      return true
    }

    if (uniqueLowerMatches(title, SPANISH_EXCLUSIVE_WORD_RE).length >= 1) {
      return true
    }

    const strong = uniqueLowerMatches(title, SPANISH_WORD_RE)
    const support = uniqueLowerMatches(title, SPANISH_SUPPORT_RE)
    const hasAccent = SPANISH_ACCENT_RE.test(title)

    if (hasAccent && (strong.length >= 1 || support.length >= 1)) {
      return true
    }
    if (strong.length >= 2) {
      return true
    }
    if (strong.length >= 1 && support.length >= 2) {
      return true
    }
  }

  // Description fallback only when audio language is unset and title was inconclusive
  // (e.g. a bare city name like "Daejeon 2026"). Stricter threshold avoids link boilerplate.
  const description = (input.description ?? '').trim()
  if (!audioLang && description) {
    const descStrong = uniqueLowerMatches(description, SPANISH_WORD_RE)
    const descSupport = uniqueLowerMatches(description, SPANISH_SUPPORT_RE)
    if (SPANISH_STRONG_CHAR_RE.test(description) && descStrong.length >= 2) {
      return true
    }
    if (descStrong.length >= 3 && descSupport.length >= 2) {
      return true
    }
  }

  return false
}

/**
 * Fallback category for videos that do not belong to any YouTube playlist.
 * Spanish videos -> `korea` ("Viaje a Corea"); all other videos -> `development`.
 */
export function classifyFallbackCategory(
  input: FallbackClassificationInput
): 'korea' | 'development' {
  return isSpanishVideo(input) ? 'korea' : 'development'
}

/**
 * Merge live playlist items, committed `VIDEO_CONFIG` IDs, and uncategorized channel
 * uploads using strict precedence:
 *   1. Live YouTube playlist (always honored when present; if a video appears in
 *      multiple live playlists and one matches its committed category, keep that one)
 *   2. Committed `VIDEO_CONFIG` category (preserves all videos from removed playlists)
 *   3. Channel uploads fallback (Spanish -> `korea`, everything else -> `development`)
 *
 * Guarantees every video ID appears in at most one category.
 */
export function mergeCategoryPlaylists(
  input: MergeCategoryPlaylistsInput
): MergeCategoryPlaylistsResult {
  const existingCategoryById = new Map<string, CategoryName>()
  for (const cat of CATEGORY_ORDER) {
    for (const id of input.currentByCategory[cat] ?? []) {
      if (!existingCategoryById.has(id)) {
        existingCategoryById.set(id, cat)
      }
    }
  }

  // Determine the authoritative live-playlist owner for every video returned by any live playlist.
  // If a video appears in multiple live playlists, prefer its committed category (if also in that
  // live playlist) to avoid churn; otherwise take the first live playlist in CATEGORY_ORDER.
  const liveOwnerById = new Map<string, CategoryName>()
  for (const cat of CATEGORY_ORDER) {
    for (const id of input.fetchedByPlaylist[cat] ?? []) {
      const currentOwner = liveOwnerById.get(id)
      if (!currentOwner) {
        liveOwnerById.set(id, cat)
      } else if (existingCategoryById.get(id) === cat) {
        liveOwnerById.set(id, cat)
      }
    }
  }

  const merged: Record<CategoryName, string[]> = {
    korea: [],
    finance: [],
    kubernetes: [],
    development: [],
    security: [],
    programming: [],
  }
  const newByCategory: Partial<Record<CategoryName, string[]>> = {}
  const movedByCategory: Partial<Record<CategoryName, Array<{ id: string; from: CategoryName }>>> =
    {}
  const preservedByCategory: Partial<Record<CategoryName, string[]>> = {}
  const fallbackByCategory: Partial<Record<'korea' | 'development', string[]>> = {}

  const assignedIds = new Set<string>()

  // 1. Place live-playlist videos in their authoritative playlist category,
  //    then preserve committed IDs that are not owned by any live playlist.
  for (const cat of CATEGORY_ORDER) {
    const current = [...(input.currentByCategory[cat] ?? [])]
    const currentSet = new Set(current)
    const fetched = input.fetchedByPlaylist[cat] ?? []

    const nextIds: string[] = []
    const addedHere: string[] = []
    const movedHere: Array<{ id: string; from: CategoryName }> = []
    const seenHere = new Set<string>()

    for (const id of fetched) {
      if (seenHere.has(id) || liveOwnerById.get(id) !== cat) continue

      seenHere.add(id)
      assignedIds.add(id)
      nextIds.push(id)

      const existingCat = existingCategoryById.get(id)
      if (existingCat && existingCat !== cat) {
        movedHere.push({ id, from: existingCat })
      } else if (!currentSet.has(id)) {
        addedHere.push(id)
      }
    }

    const preserved: string[] = []
    for (const id of current) {
      if (seenHere.has(id)) continue
      // Skip if a live playlist now owns this video in another category.
      const liveOwner = liveOwnerById.get(id)
      if (liveOwner && liveOwner !== cat) continue

      seenHere.add(id)
      assignedIds.add(id)
      nextIds.push(id)
      preserved.push(id)
    }

    merged[cat] = nextIds
    if (addedHere.length > 0) {
      newByCategory[cat] = addedHere
    }
    if (movedHere.length > 0) {
      movedByCategory[cat] = movedHere
    }
    if (preserved.length > 0) {
      preservedByCategory[cat] = preserved
    }
  }

  // 2. Route channel uploads that are not in any playlist and not already in VIDEO_CONFIG.
  //    Prepend in upload order (newest first) ahead of preserved existing IDs.
  const fallbackBucket: Record<'korea' | 'development', string[]> = {
    korea: [],
    development: [],
  }

  for (const upload of input.channelUploads ?? []) {
    if (!upload.id || assignedIds.has(upload.id)) continue
    const target = classifyFallbackCategory(upload)
    assignedIds.add(upload.id)
    fallbackBucket[target].push(upload.id)
  }

  for (const target of ['korea', 'development'] as const) {
    const ids = fallbackBucket[target]
    if (ids.length === 0) continue
    merged[target] = [...ids, ...merged[target]]
    fallbackByCategory[target] = ids
    newByCategory[target] = [...ids, ...(newByCategory[target] ?? [])]
  }

  return {
    merged,
    newByCategory,
    movedByCategory,
    preservedByCategory,
    fallbackByCategory,
  }
}

export interface SafeMetadataEntry {
  id: string
  title: string
  views: number
  date: string
  tags?: string[]
  durationSec?: number
  isShort?: boolean
}

/**
 * Assemble deterministic public video metadata ordered by `orderedIds`,
 * excluding hidden/short IDs and deduplicating by ID.
 */
export function buildPublicVideoMetadata<T extends SafeMetadataEntry>(params: {
  fetched: readonly T[]
  orderedIds: readonly string[]
  hiddenIds: ReadonlySet<string>
  shortIds: ReadonlySet<string>
}): T[] {
  const fetchedById = new Map<string, T>()
  for (const item of params.fetched) {
    if (!fetchedById.has(item.id)) {
      fetchedById.set(item.id, item)
    }
  }

  const seen = new Set<string>()
  const result: T[] = []

  for (const id of params.orderedIds) {
    if (seen.has(id) || params.hiddenIds.has(id) || params.shortIds.has(id)) continue
    const item = fetchedById.get(id)
    if (!item) continue
    seen.add(id)
    result.push(item)
  }

  return result
}
