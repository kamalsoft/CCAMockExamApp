import { describe, expect, it } from 'vitest'
import { DEFAULT_LAYOUT, LAYOUTS, layoutStore } from '../../src/lib/layout.ts'

const memory = (initial?: string) => {
  const data = new Map<string, string>(initial === undefined ? [] : [['cca-layout-v1', initial]])
  return { getItem: (k: string) => data.get(k) ?? null, setItem: (k: string, v: string) => void data.set(k, v) }
}

describe('layouts', () => {
  it('offers at least ten layouts with unique ids', () => {
    expect(LAYOUTS.length).toBeGreaterThanOrEqual(10)
    expect(new Set(LAYOUTS.map((l) => l.id)).size).toBe(LAYOUTS.length)
  })

  it('uses the sidebar until a layout is chosen', () => {
    expect(layoutStore(memory()).get()).toBe(DEFAULT_LAYOUT)
  })

  it('keeps the chosen layout on this device', () => {
    const storage = memory()
    layoutStore(storage).set('top-tabs')
    expect(layoutStore(storage).get()).toBe('top-tabs')
  })

  it('falls back to the default when the stored value is not a known layout', () => {
    expect(layoutStore(memory('not-a-layout')).get()).toBe(DEFAULT_LAYOUT)
  })
})
