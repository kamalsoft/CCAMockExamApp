import { expect, test } from '@playwright/test'
import { signedIn } from './session.ts'

// Screenshot comparisons catch unintended layout and colour changes. Baselines are per platform.
// Regenerate with: npx playwright test visual --update-snapshots
const shots = [
  { name: 'track-overview', route: '#track', theme: 'light' },
  { name: 'track-overview-dark', route: '#track', theme: 'dark' },
  { name: 'drill-light', route: '#drill', theme: 'light' },
  { name: 'walkthrough-dark', route: '#walkthrough-d1', theme: 'dark' },
  { name: 'progress-light', route: '#progress', theme: 'light' },
]

for (const shot of shots) {
  test(`visual: ${shot.name}`, async ({ page }) => {
    await page.setViewportSize({ width: 1100, height: 760 })
    await signedIn(page)
    await page.addInitScript((base) => {
      localStorage.setItem('cca-theme-v1', JSON.stringify({ base, accent: 'spruce', status: 'standard' }))
    }, shot.theme)
    await page.goto(`/${shot.route}`)
    await expect(page.getByRole('heading', { level: 1 })).toBeVisible()
    await page.waitForFunction("document.getAnimations().every((an) => an.playState !== 'running')")
    await expect(page).toHaveScreenshot(`${shot.name}.png`, { fullPage: false, maxDiffPixelRatio: 0.01, animations: 'disabled' })
  })
}
