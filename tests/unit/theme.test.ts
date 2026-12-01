import { describe, expect, it } from 'vitest'
import { DEFAULT_THEME, tokensFor, themeStore, type Theme } from '../../src/lib/theme.ts'

const memory = (initial?: string) => {
  const data = new Map<string, string>(initial === undefined ? [] : [['cca-theme-v1', initial]])
  return { getItem: (k: string) => data.get(k) ?? null, setItem: (k: string, v: string) => void data.set(k, v) }
}
const theme = (over: Partial<Theme>): Theme => ({ ...DEFAULT_THEME, ...over })

describe('tokensFor', () => {
  it('light is the default and keeps the original paper colour', () => {
    const { tokens, dark } = tokensFor(DEFAULT_THEME, false)
    expect(dark).toBe(false)
    expect(tokens.paper).toBe('#f4f6f5')
  })

  it('dark and AMOLED are dark, and AMOLED uses pure black', () => {
    expect(tokensFor(theme({ base: 'dark' }), false).dark).toBe(true)
    expect(tokensFor(theme({ base: 'amoled' }), false).tokens.paper).toBe('#000000')
  })

  it('system follows the device setting', () => {
    expect(tokensFor(theme({ base: 'system' }), true).dark).toBe(true)
    expect(tokensFor(theme({ base: 'system' }), false).dark).toBe(false)
  })

  it('high contrast uses black text and borders on white', () => {
    const { tokens } = tokensFor(theme({ base: 'high-contrast' }), false)
    expect(tokens.ink).toBe('#000000')
    expect(tokens.rule).toBe('#000000')
  })

  it('the accent swatch sets the accent in both light and dark', () => {
    expect(tokensFor(theme({ accent: 'ocean' }), false).tokens.accent).toBe('#1d5fa8')
    expect(tokensFor(theme({ accent: 'ocean', base: 'dark' }), false).tokens.accent).toBe('#6ea8e6')
  })

  it('colour-blind safe status colours use blue for correct and orange for incorrect', () => {
    const { tokens } = tokensFor(theme({ status: 'colour-blind' }), false)
    expect(tokens.pass).toBe('#1f5fa8')
    expect(tokens.fail).toBe('#b45309')
  })
})

describe('themeStore', () => {
  it('starts in the light default', () => {
    expect(themeStore(memory()).get()).toEqual(DEFAULT_THEME)
  })

  it('keeps a valid choice on this device', () => {
    const storage = memory()
    themeStore(storage).set(theme({ base: 'sepia', accent: 'coral' }))
    expect(themeStore(storage).get()).toEqual(theme({ base: 'sepia', accent: 'coral' }))
  })

  it('falls back to the default for stored values that are not known themes', () => {
    expect(themeStore(memory('{"base":"neon","accent":"spruce","status":"standard"}')).get()).toEqual(DEFAULT_THEME)
    expect(themeStore(memory('not json')).get()).toEqual(DEFAULT_THEME)
  })
})
