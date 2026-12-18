import { describe, expect, it, afterEach } from 'bun:test'
import { isLocalAppHost } from '../src/lib/is-local-host'

// Bun types `import.meta.env` as process.env (string values); at runtime DEV is a boolean.
const env = import.meta.env as unknown as { DEV: boolean }

describe('isLocalAppHost', () => {
  const originalDev = env.DEV
  // eslint-disable-next-line @typescript-eslint/no-explicit-any -- hostname stub needs a partial Location
  const originalLocation: any = globalThis.location

  afterEach(() => {
    env.DEV = originalDev
    ;(globalThis as any).location = originalLocation
  })

  it('returns true in dev mode', () => {
    env.DEV = true
    expect(isLocalAppHost()).toBe(true)
  })

  it('returns true for localhost when not in dev mode', () => {
    env.DEV = false
    // window === globalThis (see test/setup.ts), so this also sets window.location
    ;(globalThis as any).location = { hostname: 'localhost' }
    expect(isLocalAppHost()).toBe(true)
  })

  it('returns false for production hostnames', () => {
    env.DEV = false
    ;(globalThis as any).location = { hostname: 'pastel-sketchbook.vercel.app' }
    expect(isLocalAppHost()).toBe(false)
  })
})
