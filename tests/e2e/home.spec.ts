import { readFileSync } from 'node:fs'
import { expect, test } from '@playwright/test'
import { signedIn } from './session.ts'

const bank = JSON.parse(readFileSync(new URL('../../content/architect/bank/questions.json', import.meta.url), 'utf8'))

test('signed out, the app asks for a name before anything else, and Continue waits for one', async ({ page }) => {
  await page.goto('/#exam')
  await expect(page.getByRole('heading', { name: 'Sign in to continue' })).toBeVisible()
  await expect(page.getByLabel('What should we call you?')).toBeVisible()
  const continueButton = page.getByRole('button', { name: 'Continue' })
  await expect(continueButton).toBeDisabled()
  await page.getByLabel('What should we call you?').fill('   ')
  await expect(continueButton).toBeDisabled()
  await expect(page.getByRole('link', { name: 'Mock Exam' })).toHaveCount(0)
})

test('creating a profile signs in and shows the path chooser; sign out returns to sign-in', async ({ page }) => {
  await page.goto('/')
  await page.getByLabel('What should we call you?').fill('  Ada  ')
  await page.getByRole('button', { name: 'Continue' }).click()
  await expect(page.getByRole('heading', { name: 'Choose your path, Ada' })).toBeVisible()
  await page.getByRole('button', { name: 'Sign out' }).click()
  await expect(page.getByRole('heading', { name: 'Sign in to continue' })).toBeVisible()
  await expect(page.getByRole('button', { name: 'Sign in as Ada' })).toBeVisible()
})

test('a profile stays on this device across reloads and can be signed into again', async ({ page }) => {
  await page.goto('/')
  await page.getByLabel('What should we call you?').fill('Ada')
  await page.getByRole('button', { name: 'Continue' }).click()
  await page.getByRole('button', { name: 'Sign out' }).click()
  await page.reload()
  await page.getByRole('button', { name: 'Sign in as Ada' }).click()
  await expect(page.getByRole('heading', { name: 'Choose your path, Ada' })).toBeVisible()
  expect(await page.evaluate("localStorage.getItem('cca-profile-v1')")).toBe('Ada')
})

test('the chooser lists all five paths; only live paths open, the rest say coming soon', async ({ page }) => {
  await signedIn(page)
  await page.goto('/')
  for (const name of ['Claude Associate', 'Claude Developer', 'Claude Certified Architect', 'Claude Forward Deployed Engineer', 'Claude Sales']) {
    await expect(page.getByRole('heading', { name, level: 3 })).toBeVisible()
  }
  await expect(page.getByText('Content coming soon')).toHaveCount(0)
  await expect(page.getByRole('button', { name: /Claude Developer/ })).toBeVisible()
  await page.getByRole('button', { name: /Claude Certified Architect/ }).click()
  await expect(page.getByRole('heading', { name: 'Get started with a mode' })).toBeVisible()
})

test('home page loads', async ({ page }) => {
  await signedIn(page)
  await page.goto('/#track')
  await expect(page.getByRole('heading', { name: 'Claude Certified Architect Mock Exam', level: 1 })).toBeVisible()
  await expect(page.getByRole('heading', { name: 'Get started with a mode' })).toBeVisible()
  await expect(page.getByRole('link', { name: 'Mock Exam' })).toBeVisible()
  await expect(page.getByRole('link', { name: 'Domain Drill' })).toBeVisible()
})

test('navigation cards and domain links point to each mode', async ({ page }) => {
  await signedIn(page)
  await page.goto('/#track')
  const hrefs = {
    'Mock Exam': '#exam',
    'Question Bank': '#bank',
    'Domain Drill': '#drill',
    Walkthroughs: '#walkthrough',
    Labs: '#lab',
    Progress: '#progress',
    Settings: '#settings',
  }
  for (const [name, href] of Object.entries(hrefs)) {
    await expect(page.getByRole('link', { name: new RegExp(name) }).first()).toHaveAttribute('href', href)
  }
  for (const d of ['d1', 'd2', 'd3', 'd4', 'd5']) {
    await expect(page.locator(`a[href="#drill?domain=${d}"]`)).toHaveCount(1)
  }
})

test('question bank card count matches the Question Bank page', async ({ page }) => {
  await signedIn(page)
  await page.goto('/#track')
  const card = await page.getByRole('link', { name: /Question Bank/ }).textContent()
  const homeCount = card!.match(/(\d+) questions/)![1]
  expect(Number(homeCount)).toBe(bank.questions.length)
  await page.goto('/#bank')
  await expect(page.getByText(new RegExp(`^${homeCount} total questions`))).toBeVisible()
})

test('the publish date is shown as stored on Home and the Bank page', async ({ page }) => {
  await signedIn(page)
  await page.goto('/#track')
  await expect(page.getByRole('link', { name: /Question Bank/ })).toContainText(`published ${bank.published_at}.`)
  await page.goto('/#bank')
  await expect(page.getByText(`published ${bank.published_at}.`)).toBeVisible()
})

test('the app stays light even when the system prefers dark', async ({ page }) => {
  await page.emulateMedia({ colorScheme: 'dark' })
  await signedIn(page)
  await page.goto('/#track')
  await expect(page.getByRole('heading', { name: 'Get started with a mode' })).toBeVisible()
  expect(await page.evaluate("document.documentElement.className")).toBe('')
  expect(await page.evaluate("getComputedStyle(document.body).backgroundColor")).toBe('rgb(244, 246, 245)')
})

test('mock exam page loads from home', async ({ page }) => {
  await signedIn(page)
  await page.goto('/#track')
  await page.click('a[href="#exam"]')
  await expect(page.getByRole('heading', { level: 2, name: 'Mock exam' })).toBeVisible()
})

test('a domain card opens the drill with that domain selected', async ({ page }) => {
  const domains = JSON.parse(readFileSync(new URL('../../content/architect/domains.json', import.meta.url), 'utf8'))
  const name = (id: string) => domains.find((d: { id: string }) => d.id === id).name
  await signedIn(page)
  await page.goto('/#track')
  await page.click('a[href="#drill?domain=d2"]')
  await expect(page.getByRole('heading', { name: 'Domain drill' })).toBeVisible()
  await expect(page.getByLabel(name('d2'), { exact: false })).toBeChecked()
  await expect(page.getByLabel(name('d1'), { exact: false })).not.toBeChecked()
})

test('drill page loads directly', async ({ page }) => {
  await signedIn(page)
  await page.goto('#drill')
  await expect(page.getByRole('heading', { name: 'Domain drill' })).toBeVisible()
})

test('every path opens with a mock banner and its placeholder sections work', async ({ page }) => {
  for (const name of ['Claude Associate', 'Claude Developer', 'Claude Forward Deployed Engineer', 'Claude Sales']) {
    await signedIn(page)
    await page.goto('/')
    await page.getByRole('button', { name: new RegExp(name) }).click()
    await expect(page.getByRole('note')).toContainText('Mock content')
    await expect(page.getByRole('heading', { name: 'Get started with a mode' })).toBeVisible()
    await page.goto('/#drill')
    await expect(page.getByLabel(/placeholder/).first()).toBeVisible()
    await page.goto('/#walkthrough-d1')
    await expect(page.getByRole('heading', { level: 2 }).first()).toBeVisible()
    await page.goto('/#lab-d1')
    await expect(page.getByText(/placeholder/).first()).toBeVisible()
    await page.evaluate(() => localStorage.clear())
  }
})
