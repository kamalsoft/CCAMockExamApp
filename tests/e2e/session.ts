import type { Page } from '@playwright/test'

// Signs the learner in on this device and selects the Architect path, so tests start on its overview.
export const signedIn = (page: Page) =>
  page.addInitScript(() => {
    localStorage.setItem('cca-profile-v1', 'Tester')
    localStorage.setItem('cca-track-v1', 'architect')
  })
