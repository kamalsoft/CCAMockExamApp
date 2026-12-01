import { createContext, useContext } from 'react'
import type { ContentIndex } from './lib/content-index.ts'

// Each live track is its own module, built by scripts/build-index.ts. A track loads only when the learner selects it.
const loaders: Record<string, () => Promise<{ default: ContentIndex }>> = {
  architect: () => import('virtual:content/architect') as Promise<{ default: ContentIndex }>,
  associate: () => import('virtual:content/associate') as Promise<{ default: ContentIndex }>,
  developer: () => import('virtual:content/developer') as Promise<{ default: ContentIndex }>,
  'forward-deployed-engineer': () => import('virtual:content/forward-deployed-engineer') as Promise<{ default: ContentIndex }>,
  sales: () => import('virtual:content/sales') as Promise<{ default: ContentIndex }>,
}

export const hasContent = (trackId: string) => trackId in loaders

// A reload picks up the new build. The flag stops a broken build from reloading forever.
const RELOAD_KEY = 'cca-reloaded-for-build'

// Reloads once per visit, so a build that is still broken cannot reload forever. Returns false when it did not reload.
export function reloadForNewBuild(): boolean {
  try {
    if (sessionStorage.getItem(RELOAD_KEY)) return false
    sessionStorage.setItem(RELOAD_KEY, '1')
  } catch {
    return false
  }
  window.location.reload()
  return true
}

export function clearReloadFlag() {
  try {
    sessionStorage.removeItem(RELOAD_KEY)
  } catch {
    // Nothing stored, nothing to clear.
  }
}

export function loadContent(trackId: string): Promise<ContentIndex> {
  const load = loaders[trackId]
  if (!load) return Promise.reject(new Error(`No content for track ${trackId}`))
  return load().then((m) => m.default)
}

// The selected track's content, provided once by the track view so pages don't need it passed down.
export const ContentContext = createContext<ContentIndex | null>(null)

export function useContent(): ContentIndex {
  const content = useContext(ContentContext)
  if (!content) throw new Error('useContent outside a loaded track')
  return content
}

// The walkthrough section that explains a concept, if the domain has a walkthrough.
export function conceptAnchor(content: ContentIndex, domainId: string, concept: string) {
  const page = content.walkthroughs.find((w) => w.domainId === domainId)
  return page?.sections.find((s) => s.concepts.includes(concept))?.anchor
}
