// Colour themes. A theme is three choices: the base mode, the accent, and the status colours.
// Applying a theme overrides the design tokens in src/index.css on the page root.

export const BASE_MODES = [
  { id: 'light', name: 'Light', description: 'Bright paper with dark text.' },
  { id: 'system', name: 'System default', description: 'Follows your device: light or dark, as your system is set.' },
  { id: 'dark', name: 'Dark', description: 'Dark grey surfaces, softer on the eyes in low light.' },
  { id: 'amoled', name: 'AMOLED black', description: 'Pure black background. Saves battery on OLED screens.' },
  { id: 'sepia', name: 'Sepia', description: 'Warm paper with brown text, for long reading.' },
  { id: 'high-contrast', name: 'High contrast', description: 'The strongest separation between text, borders and background.' },
] as const

export const ACCENTS = [
  { id: 'spruce', name: 'Spruce', light: ['#0d5c58', '#0a4845', '#e4efed'], dark: ['#5fb8af', '#7ccbc3', '#16302e'] },
  { id: 'ocean', name: 'Ocean blue', light: ['#1d5fa8', '#15467e', '#e6eff9'], dark: ['#6ea8e6', '#8bbcef', '#14233a'] },
  { id: 'emerald', name: 'Emerald green', light: ['#1e7a4c', '#135a36', '#e5f3ea'], dark: ['#5fc08f', '#7fd0a6', '#132a1e'] },
  { id: 'coral', name: 'Sunset coral', light: ['#b5482f', '#8c3520', '#fbeae5'], dark: ['#ef8a72', '#f5a18c', '#2e1a15'] },
  { id: 'purple', name: 'Royal purple', light: ['#5b3fa0', '#402a78', '#eeeaf8'], dark: ['#a58bea', '#bba6f0', '#221c35'] },
  { id: 'slate', name: 'Slate', light: ['#475569', '#323e50', '#eaedf1'], dark: ['#94a3b8', '#aebbcc', '#1e2530'] },
] as const

// Status colours: pass, fail and the fail background. Colour-blind safe uses blue and orange, not red and green.
export const STATUS_PALETTES = [
  { id: 'standard', name: 'Standard', description: 'Green for correct, red for incorrect.' },
  { id: 'colour-blind', name: 'Colour-blind safe', description: 'Blue for correct, orange for incorrect. Works for red-green colour blindness.' },
] as const

export type BaseMode = (typeof BASE_MODES)[number]['id']
export type AccentId = (typeof ACCENTS)[number]['id']
export type StatusId = (typeof STATUS_PALETTES)[number]['id']
export type Theme = { base: BaseMode; accent: AccentId; status: StatusId }

export const DEFAULT_THEME: Theme = { base: 'light', accent: 'spruce', status: 'standard' }

type Tokens = Record<string, string>

// The parts of the page root and of matchMedia that the theme uses. Kept structural so this file needs no DOM types.
type RootLike = { style: { setProperty(name: string, value: string): void; removeProperty(name: string): void; colorScheme: string } }
type MediaLike = { matches: boolean; addEventListener(type: 'change', listener: () => void): void }

const LIGHT: Tokens = {
  paper: '#f4f6f5', surface: '#ffffff', ink: '#15211f', 'ink-soft': '#33413f', muted: '#5b6866',
  rule: '#d8e0dd', 'line-strong': '#9aa8a4', 'caution': '#8a5a00', 'caution-soft': '#fbf3e0', 'caution-line': '#e0b860', 'on-accent': '#ffffff',
}
const DARK: Tokens = {
  paper: '#121212', surface: '#1e1e1e', ink: '#eceeee', 'ink-soft': '#d0d7d4', muted: '#a0aba7',
  rule: '#2f3836', 'line-strong': '#5f6d69', 'caution': '#f0b455', 'caution-soft': '#2a2110', 'caution-line': '#7a5a1e', 'on-accent': '#0b0f0e',
}
const BASE_TOKENS: Record<BaseMode, { light: Tokens; dark: Tokens }> = {
  light: { light: LIGHT, dark: DARK },
  system: { light: LIGHT, dark: DARK },
  dark: { light: DARK, dark: DARK },
  amoled: {
    light: DARK,
    dark: { ...DARK, paper: '#000000', surface: '#0c0c0c', rule: '#222222', 'line-strong': '#444444', 'caution-soft': '#1c1708' },
  },
  sepia: {
    light: { ...LIGHT, paper: '#f4ecd8', surface: '#fbf6ea', ink: '#3b2a1a', 'ink-soft': '#4a3728', muted: '#6b5744', rule: '#d9cbae', 'line-strong': '#a8957a', 'caution-soft': '#f7ebc8', 'caution-line': '#d4b26a' },
    dark: DARK,
  },
  'high-contrast': {
    light: { ...LIGHT, paper: '#ffffff', surface: '#ffffff', ink: '#000000', 'ink-soft': '#000000', muted: '#262626', rule: '#000000', 'line-strong': '#000000', 'caution': '#5c3b00', 'caution-soft': '#fff2cc', 'caution-line': '#000000' },
    dark: DARK,
  },
}

const STATUS_TOKENS: Record<StatusId, { light: Tokens; dark: Tokens }> = {
  standard: {
    light: { pass: '#1e6b43', fail: '#9e3a2e', 'fail-soft': '#f8ebe9' },
    dark: { pass: '#6fd39a', fail: '#f08a7a', 'fail-soft': '#2b1714' },
  },
  'colour-blind': {
    light: { pass: '#1f5fa8', fail: '#b45309', 'fail-soft': '#fdf0e3' },
    dark: { pass: '#6aa8f0', fail: '#f5a35c', 'fail-soft': '#2d2015' },
  },
}

// Dark-mode bases are the ones whose background is dark. Sepia, high contrast and light are light.
const isDark = (base: BaseMode, systemDark: boolean) => base === 'dark' || base === 'amoled' || (base === 'system' && systemDark)

const ACCENT_TOKENS = (accent: AccentId, dark: boolean): Tokens => {
  const found = ACCENTS.find((a) => a.id === accent) ?? ACCENTS[0]
  const [a, strong, soft] = dark ? found.dark : found.light
  return { accent: a, 'accent-strong': strong, 'accent-soft': soft }
}

// Every token any theme sets, so switching back to Light clears the old values.
const ALL_KEYS = [...new Set([...Object.keys(LIGHT), ...Object.keys(DARK), 'accent', 'accent-strong', 'accent-soft', 'pass', 'fail', 'fail-soft'])]

// The tokens for one theme, given whether the system is currently dark.
export function tokensFor(theme: Theme, systemDark: boolean): { tokens: Tokens; dark: boolean } {
  const dark = isDark(theme.base, systemDark)
  const base = BASE_TOKENS[theme.base][dark ? 'dark' : 'light']
  const status = STATUS_TOKENS[theme.status][dark ? 'dark' : 'light']
  return { tokens: { ...base, ...ACCENT_TOKENS(theme.accent, dark), ...status }, dark }
}

// Writes the tokens onto the page root. Keys the theme does not set are removed first.
export function applyTheme(root: RootLike, theme: Theme, systemDark: boolean) {
  const { tokens, dark } = tokensFor(theme, systemDark)
  for (const key of ALL_KEYS) {
    if (key in tokens) root.style.setProperty(`--color-${key}`, tokens[key])
    else root.style.removeProperty(`--color-${key}`)
  }
  root.style.colorScheme = dark ? 'dark' : 'light'
}

const KEY = 'cca-theme-v1'

type StorageLike = { getItem(key: string): string | null; setItem(key: string, value: string): void }

export function themeStore(custom?: StorageLike) {
  // Looked up lazily: even reading localStorage throws when site data is blocked.
  const storage = () => custom ?? (globalThis as unknown as { localStorage: StorageLike }).localStorage
  return {
    get(): Theme {
      try {
        const parsed: unknown = JSON.parse(storage().getItem(KEY) ?? 'null')
        const p = parsed as Partial<Theme> | null
        const valid =
          p &&
          BASE_MODES.some((b) => b.id === p.base) &&
          ACCENTS.some((a) => a.id === p.accent) &&
          STATUS_PALETTES.some((s) => s.id === p.status)
        return valid ? (p as Theme) : DEFAULT_THEME
      } catch {
        return DEFAULT_THEME
      }
    },
    set(theme: Theme) {
      try {
        storage().setItem(KEY, JSON.stringify(theme))
      } catch {
        // Storage blocked: the choice lasts until the page reloads.
      }
    },
  }
}

// Applies the saved theme now, and again whenever the system switches between light and dark.
export function startTheme(root: RootLike, match: (query: string) => MediaLike) {
  const media = match('(prefers-color-scheme: dark)')
  const apply = () => applyTheme(root, themeStore().get(), media.matches)
  apply()
  media.addEventListener('change', apply)
}
