import { expect, test } from '@playwright/test'
import AxeBuilder from '@axe-core/playwright'
import { projects } from '../src/content/projects'

test('home solvers replay the pinned fixture and expose each assignment', async ({ page }) => {
  await page.goto('/#allotiq')
  const study = page.locator('#allotiq')
  const result = study.locator('.mini-readout')
  await expect(result).toContainText('2 of 3 bookings placed')
  await study.getByRole('radio', { name: 'First come' }).focus()
  await page.keyboard.press('ArrowRight')
  await expect(study.getByRole('radio', { name: 'Greedy' })).toBeChecked()
  await expect(result).toContainText('AI Club — Room A')
  await study.getByRole('radio', { name: 'Branch & bound' }).check()
  await expect(result).toContainText('3 of 3 bookings placed')
  await expect(result).toContainText('Coding Club — Room C')
  await study.getByRole('radio', { name: 'First come' }).check()
  await expect(result).toContainText('AI Club — unplaced')
})

test('report and clause previews retain their source evidence through each change', async ({ page }) => {
  await page.goto('/#echo')
  const echo = page.locator('#echo')
  const report = echo.locator('.signal-output')
  await expect(report).toContainText('reader@example.org')
  await echo.getByRole('button', { name: 'Redact email' }).click()
  await expect(report).toContainText('[EMAIL]')
  await expect(report).not.toContainText('reader@example.org')
  await echo.getByRole('button', { name: 'Trace to priority' }).click()
  await expect(report).toContainText('7.0')
  await echo.getByRole('button', { name: 'Replay report' }).press('Enter')
  await expect(report).toContainText('reader@example.org')
  const legal = page.locator('#legalease')
  const picker = legal.getByLabel('Source clause')
  await picker.selectOption({ label: 'Notice' })
  await expect(legal.locator('blockquote')).toContainText('14 days’ notice')
  await expect(legal.locator('.clause-pair p')).toContainText('in this sample is 14 days')
  await picker.selectOption({ label: 'Amendments' })
  await expect(legal.locator('.clause-pair p')).toContainText('written approval')
  for (const project of projects) {
    const image = project.evidence.find(item => item.kind === 'screenshot')
    if (!image || project.placement !== 'selected') continue
    const original = page.locator('#' + project.slug).getByRole('link', { name: new URL(project.liveUrl ?? image.url).hostname + ', open larger image: ' + image.alt })
    await expect(original).toHaveAttribute('href', image.path + '-1280.webp')
    expect((await page.request.get(image.path + '-1280.webp')).status()).toBe(200)
  }
})

test('the interactive home previews are accessible in both themes', async ({ page }) => {
  await page.goto('/')
  await page.locator('#allotiq').getByRole('radio', { name: 'Greedy' }).check()
  await page.getByRole('button', { name: 'Redact email' }).click()
  await page.getByLabel('Source clause').selectOption({ label: 'Notice' })
  for (const theme of ['light', 'dark']) {
    await page.evaluate(value => { document.documentElement.dataset.theme = value }, theme)
    expect((await new AxeBuilder({ page }).withTags(['wcag2a', 'wcag2aa', 'wcag21aa', 'wcag22aa']).analyze()).violations).toEqual([])
  }
})
