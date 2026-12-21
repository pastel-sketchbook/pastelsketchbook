/**
 * Pure domain engine for wiki detail parsing, topic normalization, clustering,
 * cross-category tag overlap, and Jaccard related-video ranking.
 * Zero filesystem or network I/O.
 */

export interface WikiDetailRecord {
  summary: string
  takeaways: string[]
  topics: string[]
}

export interface WikiVideoInput {
  id: string
  title: string
  views: number
  date: string
  tags?: string[]
}

export interface TopicCluster<T extends WikiVideoInput = WikiVideoInput> {
  name: string
  videos: T[]
  tags: string[]
}

export interface RelatedVideo {
  id: string
  score: number
  sharedTopics: string[]
}

/** Extract text between `## <heading>` and the next `##` or horizontal rule (`---`). */
export function extractMarkdownSection(md: string, heading: string): string | null {
  const regex = new RegExp(`^## ${heading}\\s*\\n([\\s\\S]*?)(?=^## |^---\\s*$)`, 'mg')
  const match = regex.exec(md)
  return match ? match[1].trim() : null
}

/** Parse a per-video detail markdown document into structured summary/takeaways/topics. */
export function parseDetailMarkdown(content: string): WikiDetailRecord | null {
  const summary = extractMarkdownSection(content, 'Summary')
  if (!summary) return null

  const takeawaysRaw = extractMarkdownSection(content, 'Key Takeaways')
  const topicsRaw = extractMarkdownSection(content, 'Topics Covered')

  const takeaways = takeawaysRaw
    ? takeawaysRaw
        .split('\n')
        .map((line) => line.replace(/^-\s*/, '').trim())
        .filter(Boolean)
    : []

  const topics = topicsRaw
    ? topicsRaw
        .split('·')
        .map((t) => t.replace(/`/g, '').trim())
        .filter(Boolean)
    : []

  return { summary, takeaways, topics }
}

export function normalizeTopic(topic: string): string {
  return topic.trim().toLowerCase().replace(/\s+/g, ' ')
}

const TOPIC_STOP_WORDS = new Set([
  'the',
  'and',
  'for',
  'with',
  'from',
  'into',
  'over',
  'via',
  'based',
])

export function topicVariants(topic: string): string[] {
  const out = new Set<string>()
  const push = (t: string) => {
    const n = normalizeTopic(t)
    if (n) out.add(n)
  }

  push(topic)

  // Expand "foo (bar)" into "foo" and "bar"
  const paren = topic.match(/^(.*?)\s*\(([^)]+)\)\s*$/)
  if (paren) {
    push(paren[1])
    push(paren[2])
  }

  for (const v of [...out]) {
    if (v.includes('text-to-speech')) out.add('tts')
    if (v.includes('speech-to-text')) out.add('stt')
    if (v.includes('server-sent events')) out.add('sse')
  }

  // Add individual words as variants so partial overlaps register.
  for (const v of [...out]) {
    const words = v.split(/[\s/]+/).filter((w) => w.length >= 3 && !TOPIC_STOP_WORDS.has(w))
    for (const w of words) out.add(w)
  }

  return [...out]
}

export function slugifyTopic(topic: string): string {
  const base = normalizeTopic(topic)
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
  return base.length > 0 ? base : 'topic'
}

export const CLUSTER_KEYWORDS: Readonly<Record<string, readonly string[]>> = {
  'AKS & Networking': ['aks', 'networking', 'cni', 'ingress', 'load balancer'],
  'Service Mesh': ['istio', 'service mesh', 'mtls', 'envoy', 'linkerd'],
  'AI & ML': ['ai', 'ml', 'gemini', 'genai', 'llm', 'copilot', 'generative'],
  'Identity & Auth': ['identity', 'oauth', 'authentication', 'azure ad', 'entra', 'zero trust'],
  'CI/CD & DevOps': ['ci/cd', 'pipeline', 'deployment', 'blue-green', 'gitops', 'helm'],
  'Data & Databases': [
    'database',
    'duckdb',
    'scylladb',
    'badgerdb',
    'dragonfly',
    'motherduck',
    'meilisearch',
    'fabric',
  ],
  Rust: ['rust', 'fearless concurrency', 'zero-copy'],
  Go: ['go', 'golang'],
  Architecture: ['architecture', 'microservices', 'event-driven', 'platform'],
  Security: ['security', 'spicedb', 'authorization', 'secure', 'zero trust'],
  Messaging: ['rabbitmq', 'nats', 'event hubs', 'messaging', 'kafka'],
  CUE: ['cue'],
  'Containers & Docker': ['docker', 'traefik', 'container'],
}

export function clusterVideos<T extends WikiVideoInput>(videos: readonly T[]): TopicCluster<T>[] {
  const clusters = new Map<string, TopicCluster<T>>()

  for (const v of videos) {
    const haystack = [v.title.toLowerCase(), ...(v.tags || []).map((t) => t.toLowerCase())].join(
      ' '
    )

    for (const [clusterName, keywords] of Object.entries(CLUSTER_KEYWORDS)) {
      if (keywords.some((kw) => haystack.includes(kw))) {
        let cluster = clusters.get(clusterName)
        if (!cluster) {
          cluster = { name: clusterName, videos: [], tags: [] }
          clusters.set(clusterName, cluster)
        }
        if (!cluster.videos.some((cv) => cv.id === v.id)) {
          cluster.videos.push(v)
        }
        for (const tag of v.tags || []) {
          if (!cluster.tags.includes(tag)) cluster.tags.push(tag)
        }
      }
    }
  }

  return [...clusters.values()]
    .filter((c) => c.videos.length >= 2)
    .sort((a, b) => b.videos.length - a.videos.length)
}

export function findSharedTags(
  allCategoryTags: Record<string, Map<string, number>>
): { tag: string; categories: string[] }[] {
  const tagToCats = new Map<string, string[]>()
  for (const [cat, tags] of Object.entries(allCategoryTags)) {
    for (const tag of tags.keys()) {
      let cats = tagToCats.get(tag)
      if (!cats) {
        cats = []
        tagToCats.set(tag, cats)
      }
      cats.push(cat)
    }
  }
  return [...tagToCats.entries()]
    .filter(([, cats]) => cats.length >= 2)
    .map(([tag, categories]) => ({ tag, categories }))
    .sort((a, b) => b.categories.length - a.categories.length)
}

export function computeRelatedVideos(
  videoDetails: ReadonlyMap<string, WikiDetailRecord>,
  idToCategory: ReadonlyMap<string, string>,
  forId: string,
  max: number
): RelatedVideo[] {
  const seed = videoDetails.get(forId)
  if (!seed || seed.topics.length === 0) return []

  const seedTopics = new Set(seed.topics.flatMap(topicVariants))
  const seedCategory = idToCategory.get(forId) || ''

  const scored: RelatedVideo[] = []
  for (const [id, detail] of videoDetails.entries()) {
    if (id === forId) continue
    if (detail.topics.length === 0) continue

    const topics = detail.topics.flatMap(topicVariants)
    const otherSet = new Set(topics)

    const shared: string[] = []
    for (const t of seedTopics) {
      if (otherSet.has(t)) shared.push(t)
    }
    if (shared.length === 0) continue

    const unionSize = new Set([...seedTopics, ...otherSet]).size
    const jaccard = unionSize > 0 ? shared.length / unionSize : 0

    // Small boost for same category to keep results locally coherent.
    const cat = idToCategory.get(id) || ''
    const boost = seedCategory && cat === seedCategory ? 0.05 : 0
    scored.push({ id, score: jaccard + boost, sharedTopics: shared })
  }

  return scored.sort((a, b) => b.score - a.score).slice(0, max)
}
