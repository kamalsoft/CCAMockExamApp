export type Route =
  | { page: 'home' }
  | { page: 'track' | 'drill'; domainId?: string }
  | { page: 'exam' | 'progress' | 'settings' | 'bank' | 'help' }
  | { page: 'walkthrough' | 'lab'; domainId?: string; anchor?: string }

// Hash routes: #home (choose a path), #track (the chosen track's overview), #drill, #exam, #progress, #settings, #bank, #walkthrough-d1, #wt-d1-<section>, #lab-d1. Empty hash is home.
export function parseRoute(hash: string): Route {
  const h = hash.replace(/^#/, '')
  if (h === '' || h === 'home') return { page: 'home' }
  if (h === 'exam' || h === 'progress' || h === 'settings' || h === 'bank' || h === 'help') return { page: h }
  if (h === 'walkthrough' || h === 'lab') return { page: h }
  if (h === 'track') return { page: 'track' }
  let m = h.match(/^(walkthrough|lab)-(d\d+)$/)
  if (m) return { page: m[1] as 'walkthrough' | 'lab', domainId: m[2] }
  m = h.match(/^wt-(d\d+)-.+$/)
  if (m) return { page: 'walkthrough', domainId: m[1], anchor: h }
  m = h.match(/^drill\?domain=(d\d+)$/)
  if (m) return { page: 'drill', domainId: m[1] }
  return { page: 'drill' }
}
