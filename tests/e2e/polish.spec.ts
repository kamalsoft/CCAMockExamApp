import { expect, test } from '@playwright/test'
import { signedIn } from './session.ts'

test('digit keys choose an option, and Enter submits and then continues in the drill', async ({ page }) => {
  await signedIn(page)
  await page.goto('/#drill')
  await page.getByLabel(/Agentic Architecture & Orchestration/).check()
  await page.getByRole('button', { name: 'Start drill' }).click()
  await expect(page.getByText('Question 1 of')).toBeVisible()
  await page.keyboard.press('2')
  await expect(page.locator('fieldset input').nth(1)).toBeChecked()
  await page.keyboard.press('Enter')
  await expect(page.getByRole('status').filter({ hasText: /Correct|Incorrect/ })).toBeVisible()
  await page.keyboard.press('Enter')
  await expect(page.getByText('Question 2 of')).toBeVisible()
})

test('a digit key does nothing while typing in a text field', async ({ page }) => {
  await signedIn(page)
  await page.goto('/#settings')
  await page.getByRole('combobox', { name: 'Mode', exact: true }).focus()
  await page.keyboard.press('2')
  await expect(page.getByRole('combobox', { name: 'Mode', exact: true })).toHaveValue('light')
})

test('Ctrl+K opens the palette, and Enter goes to the highlighted section', async ({ page }) => {
  await signedIn(page)
  await page.goto('/#track')
  await expect(page.getByRole('heading', { name: 'Get started with a mode' })).toBeVisible()
  await page.keyboard.press('Control+k')
  await expect(page.getByRole('dialog', { name: 'Go to a section or domain' })).toBeVisible()
  await page.getByRole('searchbox', { name: 'Search sections and domains' }).fill('walk')
  await page.keyboard.press('Enter')
  await expect(page).toHaveURL(/#walkthrough$/)
  await expect(page.getByRole('dialog')).toHaveCount(0)
  await expect(page.getByRole('heading', { name: 'Walkthroughs', level: 2 })).toBeVisible()
})

test('Escape closes the palette', async ({ page }) => {
  await signedIn(page)
  await page.goto('/#track')
  await expect(page.getByRole('heading', { name: 'Get started with a mode' })).toBeVisible()
  await page.keyboard.press('Control+k')
  await expect(page.getByRole('dialog')).toBeVisible()
  await page.keyboard.press('Escape')
  await expect(page.getByRole('dialog')).toHaveCount(0)
})

test('changing the layout shows a short confirmation', async ({ page }) => {
  await signedIn(page)
  await page.goto('/#settings')
  await page.getByRole('combobox', { name: 'Layout', exact: true }).selectOption('top-tabs')
  await expect(page.getByRole('status').filter({ hasText: 'Layout set to Top tabs' })).toBeVisible()
})

test('a drill with no matching questions says why, and offers the way out', async ({ page }) => {
  await signedIn(page)
  await page.goto('/#drill')
  await expect(page.getByText('No question matches these settings. Choose at least one domain.')).toBeVisible()
  await expect(page.getByRole('button', { name: 'Start drill' })).toBeDisabled()
})

test('progress shows a bar for each domain, with the target marked', async ({ page }) => {
  await signedIn(page)
  await page.goto('/#progress')
  await expect(page.getByRole('heading', { name: 'By domain' })).toBeVisible()
  await expect(page.getByRole('img', { name: /Agentic Architecture & Orchestration: no answers yet/ })).toBeVisible()
  await expect(page.getByText('The line marks the target of 65%.')).toBeVisible()
})

test('Help explains how to use the app, answers common questions, and lists the required documents', async ({ page }) => {
  await signedIn(page)
  await page.goto('/#drill')
  await page.getByRole('link', { name: 'Help' }).click()
  await expect(page.getByRole('heading', { name: 'How to use Certrun' })).toBeVisible()
  await expect(page.getByRole('heading', { name: 'Frequently asked questions' })).toBeVisible()
  await expect(page.getByRole('heading', { name: 'Required documents and sources' })).toBeVisible()
  await page.getByText('Is my progress saved? Can I use another device?').click()
  await expect(page.getByText('Progress is saved in this browser, on this device only.')).toBeVisible()
})
