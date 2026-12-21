/**
 * Pure display formatters for videos and wiki pages.
 * Zero I/O or browser dependencies — safe to import from UI routes and CLI scripts alike.
 */

export function fmtViews(n: number): string {
  if (n >= 1_000_000) return `${(n / 1_000_000).toFixed(1)}M`
  if (n >= 1_000) return `${(n / 1_000).toFixed(1)}K`
  return n.toString()
}

export function fmtDate(iso: string): string {
  return new Date(iso).toLocaleDateString('en-US', {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
  })
}

export function isoDate(iso: string): string {
  return iso.split('T')[0]
}
