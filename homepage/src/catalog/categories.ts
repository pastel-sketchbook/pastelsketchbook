/**
 * Canonical category catalog for Pastel Sketchbook.
 * Single source of truth for category IDs, display labels, and visual colors
 * across Showcase, Wiki, Books, and CLI scripts.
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

export interface CategoryMeta {
  id: CategoryName
  /** Label shown on Showcase tabs (bounded context: Web Showcase). */
  showcaseLabel: string
  /** Label shown on Wiki & Book pages (bounded context: Wiki Publishing). */
  wikiLabel: string
  color: string
  showcaseOrder: number
}

export const CATEGORY_CATALOG: Readonly<Record<CategoryName, CategoryMeta>> = {
  development: {
    id: 'development',
    showcaseLabel: 'Development',
    wikiLabel: 'Development',
    color: '#e05562',
    showcaseOrder: 1,
  },
  finance: {
    id: 'finance',
    showcaseLabel: 'Finance',
    wikiLabel: 'Finance',
    color: '#e09030',
    showcaseOrder: 2,
  },
  kubernetes: {
    id: 'kubernetes',
    showcaseLabel: 'Kubernetes',
    wikiLabel: 'Kubernetes',
    color: '#34c4a0',
    showcaseOrder: 3,
  },
  security: {
    id: 'security',
    showcaseLabel: 'Security',
    wikiLabel: 'Security',
    color: '#d06898',
    showcaseOrder: 4,
  },
  korea: {
    id: 'korea',
    showcaseLabel: 'Viaje a Corea',
    wikiLabel: 'Learn Spanish',
    color: '#4ab0c8',
    showcaseOrder: 5,
  },
  programming: {
    id: 'programming',
    showcaseLabel: '프로그래밍',
    wikiLabel: '프로그래밍',
    color: '#d4a520',
    showcaseOrder: 6,
  },
}

export const CATEGORY_COLORS: Readonly<Record<string, string>> = Object.fromEntries(
  Object.values(CATEGORY_CATALOG).map((c) => [c.id, c.color])
)

export function categoryLabel(name: string): string {
  const meta = CATEGORY_CATALOG[name as CategoryName]
  if (meta) return meta.wikiLabel
  return name.charAt(0).toUpperCase() + name.slice(1)
}

export function showcaseCategoryLabel(name: string): string {
  const meta = CATEGORY_CATALOG[name as CategoryName]
  if (meta) return meta.showcaseLabel
  return name.charAt(0).toUpperCase() + name.slice(1)
}

export type ShowcaseTabId = CategoryName | 'all'

export const SHOWCASE_TABS: readonly { id: ShowcaseTabId; label: string }[] = [
  { id: 'all', label: 'All Seeds' },
  ...Object.values(CATEGORY_CATALOG)
    .sort((a, b) => a.showcaseOrder - b.showcaseOrder)
    .map((c) => ({ id: c.id as ShowcaseTabId, label: c.showcaseLabel })),
]
