import { expect, test } from '@playwright/test'
import { signedIn } from './session.ts'
import { LAYOUTS } from '../../src/lib/layout.ts'

// Every layout must show the section content, keep its section nav, and fit a phone without sideways scroll.
for (const layout of LAYOUTS) {
  test(`${layout.name} layout loads the drill and fits a phone`, async ({ page }) => {
    await page.setViewportSize({ width: 390, height: 844 })
    await signedIn(page)
    await page.addInitScript((id) => localStorage.setItem('cca-layout-v1', id), layout.id)
    await page.goto('/#drill')
    await expect(page.getByRole('heading', { name: 'Domain drill' })).toBeVisible()
    if (layout.id === 'section-menu') {
      await expect(page.getByLabel('Section')).toHaveValue('drill')
    } else if (layout.id === 'bottom-sheet') {
      await page.getByRole('button', { name: 'Sections' }).click()
      await expect(page.getByRole('dialog', { name: 'Sections' }).getByRole('link', { name: 'Mock exam' })).toBeVisible()
      await page.keyboard.press('Escape')
    } else if (layout.id === 'list-detail') {
      // On a phone the list and the content are separate screens, so the section list is hidden here.
      await expect(page.getByRole('link', { name: 'Back to overview' })).toBeVisible()
    } else {
      await expect(page.getByRole('link', { name: 'Mock exam' })).toBeVisible()
    }
    const overflow = await page.evaluate('document.documentElement.scrollWidth - document.documentElement.clientWidth')
    expect(overflow).toBeLessThanOrEqual(0)
  })
}

test('choosing a layout in Settings applies it to every section and is kept after reload', async ({ page }) => {
  await signedIn(page)
  await page.goto('/#settings')
  await page.getByRole('combobox', { name: 'Layout', exact: true }).selectOption('top-tabs')
  await expect(page.getByRole('link', { name: 'Mock exam' })).toBeVisible()
  await page.reload()
  await expect(page.getByRole('combobox', { name: 'Layout', exact: true })).toHaveValue('top-tabs')
  expect(await page.evaluate("localStorage.getItem('cca-layout-v1')")).toBe('top-tabs')
  await page.goto('/#exam')
  await expect(page.getByRole('heading', { name: 'Mock exam', exact: true })).toBeVisible()
})

test('choosing a colour mode in Settings changes the page at once and is kept after reload', async ({ page }) => {
  await signedIn(page)
  await page.goto('/#settings')
  await page.getByRole('combobox', { name: 'Mode', exact: true }).selectOption('dark')
  expect(await page.evaluate('getComputedStyle(document.body).backgroundColor')).toBe('rgb(18, 18, 18)')
  await page.reload()
  expect(await page.evaluate('getComputedStyle(document.body).backgroundColor')).toBe('rgb(18, 18, 18)')
  await page.getByRole('combobox', { name: 'Mode', exact: true }).selectOption('light')
  expect(await page.evaluate('getComputedStyle(document.body).backgroundColor')).toBe('rgb(244, 246, 245)')
})
