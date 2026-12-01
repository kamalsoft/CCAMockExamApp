import AxeBuilder from '@axe-core/playwright'
import { expect, test } from '@playwright/test'
import { signedIn } from './session.ts'

// Every main screen, in three colour themes, must pass the WCAG 2.x A and AA automated checks.
const screens = ['#track', '#drill', '#exam', '#walkthrough-d1', '#lab-d1', '#progress', '#bank', '#settings', '#help']
const themes = ['light', 'dark', 'high-contrast']

for (const theme of themes) {
  for (const screen of screens) {
    test(`${screen} has no accessibility violations in ${theme}`, async ({ page }) => {
      await signedIn(page)
      await page.addInitScript((base) => {
        localStorage.setItem('cca-theme-v1', JSON.stringify({ base, accent: 'spruce', status: 'standard' }))
      }, theme)
      await page.goto(`/${screen}`)
      await expect(page.getByRole('heading', { level: 1 })).toBeVisible()
      // Wait for the entrance animation to finish, so the check sees the page as a reader does.
      await page.waitForFunction("document.getAnimations().every((an) => an.playState !== 'running')")
      const results = await new AxeBuilder({ page }).withTags(['wcag2a', 'wcag2aa']).analyze()
      const summary = results.violations.map((v) => `${v.id} (${v.impact}): ${v.nodes.length} node(s) — ${v.help}`)
      expect(summary, summary.join('\n')).toEqual([])
    })
  }
}
