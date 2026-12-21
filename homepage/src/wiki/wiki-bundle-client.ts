/**
 * Browser HTTP client for loading and validating `/wiki-bundle.json`.
 */

import { WikiBundleSchema, type WikiBundle } from '../types/wiki'

export async function fetchWikiBundle(): Promise<WikiBundle> {
  const response = await fetch('/wiki-bundle.json')
  if (!response.ok) throw new Error(`Failed to load wiki: ${response.status}`)
  const data = await response.json()
  return WikiBundleSchema.parse(data)
}
