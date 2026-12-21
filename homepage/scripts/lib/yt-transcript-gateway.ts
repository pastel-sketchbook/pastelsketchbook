/**
 * Anti-Corruption Layer for the `yt-transcript` Zig CLI binary.
 * Encapsulates subprocess execution, `--` flag separation, and retry backoff.
 */

import { execFileSync } from 'child_process'
import { resolve } from 'path'

export interface TranscriptFetchResult {
  transcript: string | null
  error: string | null
}

export const YT_TRANSCRIPT_BIN = resolve(
  '..',
  'tools',
  'yt-transcript',
  'zig-out',
  'bin',
  'yt-transcript'
)

const TRANSCRIPT_RETRIES = 3
const TRANSCRIPT_RETRY_DELAY = 2000

export function sleep(ms: number): Promise<void> {
  return new Promise((r) => setTimeout(r, ms))
}

export async function fetchTranscriptWithRetry(
  videoId: string,
  maxChars: number
): Promise<TranscriptFetchResult> {
  let lastError: string | null = null

  for (let attempt = 1; attempt <= TRANSCRIPT_RETRIES; attempt++) {
    try {
      // Use `--` separator so IDs starting with `-` are not parsed as flags.
      const result = execFileSync(
        YT_TRANSCRIPT_BIN,
        ['--max-chars', String(maxChars), '--', videoId],
        { encoding: 'utf-8', timeout: 30_000, stdio: ['pipe', 'pipe', 'pipe'] }
      )
      return { transcript: result.trim(), error: null }
    } catch (err) {
      const msg = err instanceof Error ? err.message : String(err)
      lastError = msg
      if (attempt < TRANSCRIPT_RETRIES) {
        console.warn(
          `    [warn] Transcript attempt ${attempt}/${TRANSCRIPT_RETRIES} failed: ${msg}`
        )
        await sleep(TRANSCRIPT_RETRY_DELAY * attempt)
      } else {
        console.warn(
          `    [warn] Transcript unavailable after ${TRANSCRIPT_RETRIES} attempts: ${msg}`
        )
      }
    }
  }

  return { transcript: null, error: lastError }
}
