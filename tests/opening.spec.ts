import { expect, test } from '@playwright/test'

test('first visit signs the page once and keeps the work link available', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'no-preference' })
  await page.goto('/')
  const opening = page.locator('#home')
  await expect(page.locator('html')).toHaveAttribute('data-signing', 'first')
  await expect(opening.locator('.ink-layer')).toHaveCSS('animation-duration', '1.12s')
  await opening.getByRole('link', { name: 'Selected work' }).click()
  await expect(page).toHaveURL(/#projects$/)
  await page.goto('/work/contextos/')
  await page.goto('/#home')
  await expect(page.locator('html')).not.toHaveAttribute('data-signing', 'first')
  await expect(opening.locator('.ink-layer')).toHaveCSS('animation-name', 'none')
})

test('direct entry at a project and reduced motion both bypass the signing sequence', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'no-preference' })
  await page.goto('/#contextos')
  await expect(page.locator('html')).not.toHaveAttribute('data-signing', 'first')
  await page.emulateMedia({ reducedMotion: 'reduce' })
  await page.goto('/')
  await expect(page.locator('.ink-layer')).toHaveCSS('animation-name', 'none')
  const slider = page.getByRole('slider', { name: 'Compare drawn and inked lettering' })
  await slider.press('End')
  await expect(slider).toHaveAttribute('aria-valuetext', '100% inked')
  await slider.press('Home')
  await expect(slider).toHaveAttribute('aria-valuetext', '0% inked')
  await expect(page.getByRole('heading', { level: 1 })).toHaveAccessibleName('Aaditya Srivastava')
})

test('the lettering can be inspected directly and the experience trace links to its evidence', async ({ page, isMobile }) => {
  await page.emulateMedia({ reducedMotion: 'no-preference' })
  await page.goto('/')
  const paper = page.locator('.proof-drawing')
  await expect(page.locator('#press-intro')).toBeHidden()
  const bounds = await paper.boundingBox()
  expect(bounds).toBeTruthy()
  const x = bounds!.x + bounds!.width * .39
  const y = bounds!.y + bounds!.height / 2
  if (isMobile) await page.touchscreen.tap(x, y)
  else await page.mouse.move(x, y)
  await expect(page.getByRole('slider', { name: 'Compare drawn and inked lettering' })).toHaveValue('39')
  await expect(page.locator('.ink-layer')).toHaveCSS('animation-name', 'none')
  await page.getByText('Trace a sensor reading', { exact: true }).click()
  await page.getByRole('link', { name: 'Read the monitoring case' }).click()
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('Environmental Monitor')
})

for (const skip of ['button', 'Escape'] as const) {
  test('the full-screen introduction can be skipped with ' + skip, async ({ page }) => {
    await page.emulateMedia({ reducedMotion: 'no-preference' })
    await page.goto('/', { waitUntil: 'commit' })
    const intro = page.getByRole('dialog', { name: 'Working Proof introduction' })
    await expect(intro).toBeVisible()
    await expect(intro.getByText('Working Proof')).toBeVisible()
    if (skip === 'button') await intro.getByRole('button', { name: /Skip intro/ }).click()
    else await page.keyboard.press('Escape')
    await expect(intro).toBeHidden()
    await expect(page.locator('html')).not.toHaveAttribute('data-signing', 'first')
    await expect(page.getByRole('heading', { name: 'Aaditya Srivastava' })).toBeVisible()
    await page.reload()
    await expect(page.locator('#press-intro')).toBeHidden()
    const secondTab = await page.context().newPage()
    await secondTab.goto('/')
    await expect(secondTab.locator('#press-intro')).toBeHidden()
    await secondTab.close()
  })
}
