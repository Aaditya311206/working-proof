import { expect, test } from '@playwright/test'
import AxeBuilder from '@axe-core/playwright'
import { createHash } from 'node:crypto'
import { readFile } from 'node:fs/promises'
import { profile } from '../src/content/profile'

test('recruiter navigation and original download are reachable', async ({ page }) => {
  const errors: string[] = []
  page.on('pageerror', error => errors.push(error.message))
  await page.goto('/')
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('Aaditya Srivastava')
  await page.keyboard.press('Tab')
  await expect(page.getByRole('link', { name: 'Skip to content' })).toBeFocused()
  const menu = page.locator('summary').filter({ hasText: 'Menu' })
  if (await menu.isVisible()) {
    await menu.press('Enter')
    await expect(page.getByRole('navigation', { name: 'Mobile navigation' })).toBeVisible()
    await page.keyboard.press('Escape')
    await expect(menu).toBeFocused()
    await expect(page.getByRole('navigation', { name: 'Mobile navigation' })).toBeHidden()
  }
  await page.getByRole('link', { name: 'Selected work' }).click()
  await expect(page).toHaveURL(/#projects$/)
  if (await menu.isVisible()) {
    const bounds = await menu.boundingBox()
    await page.touchscreen.tap(bounds!.x + bounds!.width / 2, bounds!.y + bounds!.height / 2)
  }
  await expect(page.getByRole('navigation', { name: (await menu.isVisible()) ? 'Mobile navigation' : 'Primary' }).getByRole('link', { name: 'Work' })).toHaveAttribute('aria-current', 'location')
  if (await menu.isVisible()) await menu.click()
  await page.getByRole('link', { name: 'Read case study, Allotiq' }).click()
  await expect(page).toHaveURL(/\/work\/allotiq\/$/)
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('Allotiq')
  await expect(page.getByRole('link', { name: 'Source code' })).toHaveAttribute('href', 'https://github.com/Nikhil210206/Allotiq')
  await expect(page.getByRole('link', { name: 'Live site' })).toHaveAttribute('href', 'https://allotiq.skipp.life/')
  await page.goBack()
  await expect(page).toHaveURL(/#projects$/)
  const [download] = await Promise.all([page.waitForEvent('download'), page.locator('header').first().getByRole('link', { name: 'Résumé PDF' }).click()])
  expect(download.suggestedFilename()).toBe(profile.resumeName)
  const file = await download.path()
  expect(createHash('sha256').update(await readFile(file!)).digest('hex')).toBe(profile.resumeHash)
  expect(errors).toEqual([])
})

test('theme persists and ink toggle works with reduced motion', async ({ page }) => {
  await page.goto('/')
  const ink = page.getByRole('button', { name: 'Separate inks' })
  await ink.press('Enter')
  await expect(page.getByRole('button', { name: 'Align inks' })).toHaveAttribute('aria-pressed', 'true')
  await page.getByRole('button', { name: 'Align inks' }).press('Space')
  await expect(ink).toHaveAttribute('aria-pressed', 'false')
  const menu = page.locator('summary').filter({ hasText: 'Menu' })
  if (await menu.isVisible()) await menu.click()
  await page.getByRole('button', { name: 'Switch to dark theme' }).click()
  await page.reload()
  await expect(page.locator('html')).toHaveAttribute('data-theme', 'dark')
  await expect(page.locator('body')).toHaveCSS('background-color', 'rgb(21, 35, 35)')
})

test('clipboard works and failure leaves a selectable email', async ({ page, context }) => {
  await context.grantPermissions(['clipboard-read', 'clipboard-write'])
  await page.goto('/#contact')
  const address = page.getByRole('link', { name: profile.email })
  await expect(address).toHaveAttribute('href', 'mailto:' + profile.email)
  await page.getByRole('button', { name: 'Copy email address' }).click()
  await expect(page.getByRole('status')).toHaveText('Email copied.')
  expect(await page.evaluate(() => navigator.clipboard.readText())).toBe(profile.email)
  await page.evaluate(() => { navigator.clipboard.writeText = async () => { throw new Error('Denied') } })
  await page.getByRole('button', { name: 'Copy email address' }).click()
  await expect(page.getByRole('status')).toHaveText('Select and copy the address above.')
  await expect(address).toHaveCSS('user-select', 'auto')
})

test('blocked storage keeps theme controls usable', async ({ page }) => {
  await page.addInitScript(() => { Object.defineProperty(window, 'localStorage', { get() { throw new Error('Unavailable') } }) })
  await page.goto('/')
  const menu = page.locator('summary').filter({ hasText: 'Menu' })
  if (await menu.isVisible()) await menu.click()
  await page.getByRole('button', { name: 'Switch to dark theme' }).click()
  await expect(page.locator('body')).toHaveCSS('background-color', 'rgb(21, 35, 35)')
})

test('all pages fit at responsive boundaries', async ({ page }, info) => {
  test.skip(info.project.name !== 'desktop', 'Dimensions are covered in Chromium desktop.')
  for (const width of [320, 390, 640, 768, 840, 1024, 1080, 1440, 1920]) {
    await page.setViewportSize({ width, height: width === 840 ? 430 : 900 })
    await page.goto('/')
    await page.evaluate(() => document.fonts.ready)
    expect(await page.evaluate(() => document.documentElement.scrollWidth), 'home at ' + width).toBeLessThanOrEqual(width)
    if (width < 640) {
      for (const slug of ['allotiq', 'echo', 'legalease']) {
        await page.goto('/work/' + slug + '/')
        expect(await page.evaluate(() => document.documentElement.scrollWidth), slug + ' at ' + width).toBeLessThanOrEqual(width)
      }
    }
  }
})

for (const url of ['/', '/work/allotiq/', '/work/echo/', '/work/legalease/']) {
  test('axe in both themes at ' + url, async ({ page }) => {
    await page.goto(url)
    await page.evaluate(() => document.fonts.ready)
    for (const theme of ['light', 'dark']) {
      await page.evaluate(selected => { document.documentElement.dataset.theme = selected }, theme)
      if (url === '/') {
        const menu = page.locator('summary').filter({ hasText: 'Menu' })
        if (await menu.isVisible() && await menu.locator('..').getAttribute('open') === null) await menu.click()
      }
      if (url.includes('allotiq')) {
        await page.getByRole('radio', { name: 'Branch & bound' }).check()
        const scoring = page.getByText('Six scoring factors')
        if (await scoring.locator('..').getAttribute('open') === null) await scoring.click()
      }
      if (url.includes('echo')) await page.getByRole('radio', { name: 'Held for review' }).check()
      if (url.includes('legalease')) await page.getByRole('button', { name: /Give 14 days/ }).click()
      expect((await new AxeBuilder({ page }).withTags(['wcag2a', 'wcag2aa', 'wcag21aa', 'wcag22aa']).analyze()).violations).toEqual([])
    }
  })
}
