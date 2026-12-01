// The frame around every section page. The choice is kept on this device, so it survives reloads.
export const LAYOUT_CATEGORIES = ['Structural and adaptive', 'Navigation shell', 'Feed and cards'] as const

export const LAYOUTS = [
  { id: 'list-detail', name: 'List and detail', category: 'Structural and adaptive', description: 'Sections in a list beside the content on a laptop. On a phone, the list and the content are separate screens.' },
  { id: 'right-sidebar', name: 'Support pane', category: 'Structural and adaptive', description: 'The content with a panel on the right that shows your readiness and what is left to do.' },
  { id: 'bottom-sheet', name: 'Bottom sheet menu', category: 'Structural and adaptive', description: 'The content takes the full width. Sections open from a button in a sheet at the bottom.' },
  { id: 'sidebar', name: 'Sidebar', category: 'Navigation shell', description: 'Sections in a column on the left. A good default on a laptop.' },
  { id: 'left-rail', name: 'Left rail', category: 'Navigation shell', description: 'A narrow list of sections on the left, with more room for content.' },
  { id: 'top-tabs', name: 'Top tabs', category: 'Navigation shell', description: 'Underlined tabs under the title.' },
  { id: 'centered-tabs', name: 'Centered tabs', category: 'Navigation shell', description: 'Centered title and tabs, with a narrow reading column.' },
  { id: 'sticky-bar', name: 'Sticky bar', category: 'Navigation shell', description: 'A bar of sections that stays at the top while you scroll.' },
  { id: 'bottom-bar', name: 'Bottom bar', category: 'Navigation shell', description: 'Sections in a bar at the bottom, within reach on a phone.' },
  { id: 'section-menu', name: 'Section menu', category: 'Navigation shell', description: 'One drop-down to choose the section. Uses the least space.' },
  { id: 'stacked', name: 'Stacked list', category: 'Navigation shell', description: 'A plain list of sections above the content.' },
  { id: 'tiles', name: 'Feed or card grid', category: 'Feed and cards', description: 'Each section as a card in a grid above the content.' },
] as const

export type LayoutId = (typeof LAYOUTS)[number]['id']
export const DEFAULT_LAYOUT: LayoutId = 'sidebar'

const isLayoutId = (value: string | null): value is LayoutId => LAYOUTS.some((l) => l.id === value)

const KEY = 'cca-layout-v1'

type StorageLike = { getItem(key: string): string | null; setItem(key: string, value: string): void }

export function layoutStore(custom?: StorageLike) {
  // Looked up lazily: even reading localStorage throws when site data is blocked.
  const storage = () => custom ?? (globalThis as unknown as { localStorage: StorageLike }).localStorage
  return {
    get(): LayoutId {
      try {
        const stored = storage().getItem(KEY)
        return isLayoutId(stored) ? stored : DEFAULT_LAYOUT
      } catch {
        return DEFAULT_LAYOUT
      }
    },
    set(id: LayoutId) {
      try {
        storage().setItem(KEY, id)
      } catch {
        // Storage blocked: the choice lasts until the page reloads.
      }
    },
  }
}
