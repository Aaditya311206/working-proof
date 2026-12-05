import { expect, test } from '@playwright/test'

test.skip(!process.env.PORTFOLIO_TEST_URL, 'Requires the prerendered preview.')

test.describe('JavaScript disabled', () => {
  test.use({ javaScriptEnabled: false })
  test('public routes, contact and static evidence are readable', async ({ page }) => {
    for (const [url, title] of [['/', 'Aaditya Srivastava'], ['/work/allotiq/', 'Allotiq'], ['/work/echo/', 'Echo'], ['/work/legalease/', 'LegalEase']]) {
      const response = await page.goto(url)
      expect(response?.status()).toBe(200)
      const pageTitle = url === '/' ? title : title + ' | Aaditya Srivastava'
      await expect(page).toHaveTitle(pageTitle)
      await expect(page.locator('meta[property="og:title"]')).toHaveAttribute('content', pageTitle)
      await expect(page.locator('meta[property="og:site_name"]')).toHaveAttribute('content', 'Aaditya Srivastava')
      await expect(page.getByRole('heading', { level: 1 })).toHaveText(title)
      if (url !== '/') {
        await expect(page.getByText('My contribution.')).toBeVisible()
        await expect(page.getByText(/Application screenshot ·/)).toBeVisible()
        await expect(page.getByRole('link', { name: 'Source code' })).toBeVisible()
      }
    }
    await page.goto('/#contact')
    await expect(page.getByRole('link', { name: 'srivastavaaaditya3112@gmail.com' })).toBeVisible()
    await expect(page.locator('header').first().getByRole('link', { name: 'Résumé PDF' })).toBeVisible()
    for (const path of ['/lost-route/', '/work/environmental-monitor/']) {
      const response = await page.goto(path)
      expect(response?.status()).toBe(404)
      await expect(page.getByRole('heading', { level: 1 })).toHaveText('Page not found')
    }
    expect((await page.request.get('/assets/missing.png')).status()).toBe(404)
  })
})

test('a failed study import recovers and an image failure retains its source', async ({ page, context }) => {
  let aborted = 0
  await page.route(/\/assets\/Study-.*\.js$/, route => { aborted++; return route.abort() })
  await page.route('**/media/legalease/application-*.webp', route => route.abort())
  await page.goto('/work/legalease/')
  await expect(page.getByRole('button', { name: 'Retry interactive study' })).toBeVisible()
  expect(aborted).toBeGreaterThan(0)
  await expect(page.getByText('Renewal repeats every 30 days.')).toBeVisible()
  await expect(page.getByRole('link', { name: 'Visit the captured page' })).toBeVisible()
  await page.unroute(/\/assets\/Study-.*\.js$/)
  await page.getByRole('button', { name: 'Retry interactive study' }).click()
  await expect(page.getByRole('radio', { name: 'Text PDF' })).toBeChecked()
  await context.setOffline(true)
  await page.getByRole('radio', { name: 'Image' }).check()
  await expect(page.getByText(/English OCR with Tesseract/)).toBeVisible()
})
