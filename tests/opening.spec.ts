import { expect, test } from '@playwright/test'

test('the work link and case return navigate without repeating the launch', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'no-preference' })
  await page.goto('/')
  const opening = page.locator('#home')
  await expect(page.locator('html')).toHaveAttribute('data-signing', '')
  await expect(opening.locator('.opening-foot')).toHaveCSS('animation-name', 'hero-rise')
  await opening.getByRole('link', { name: 'See selected work' }).click()
  await expect(page).toHaveURL(/#projects$/)
  await page.goto('/work/contextos/')
  await page.getByRole('link', { name: 'Working Proof home, Aaditya Srivastava' }).click()
  await expect(page).toHaveURL(/\/#home$/)
  await expect(page.locator('#press-intro')).not.toHaveAttribute('open', '')
  await expect(opening.locator('.opening-foot')).toHaveCSS('animation-name', 'none')
})

test('direct entry at a project and reduced motion both bypass the signing sequence', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'no-preference' })
  await page.goto('/#contextos')
  await expect(page.locator('html')).not.toHaveAttribute('data-signing', '')
  await page.emulateMedia({ reducedMotion: 'reduce' })
  await page.goto('/')
  await expect(page.locator('.hero-name .ch').first()).toHaveCSS('animation-name', 'none')
  await expect(page.locator('.qed')).toHaveCSS('animation-name', 'none')
  const proofs = page.getByRole('group', { name: 'Choose a project proof' })
  await proofs.getByRole('radio', { name: 'Echo' }).check()
  await expect(page.locator('.proof-lines')).toContainText('Address masked')
  await expect(page.getByRole('heading', { level: 1 })).toHaveAccessibleName('Aaditya Srivastava')
})

test('the proof card writes out a new proof and the timetable links to the approved internship', async ({ page, isMobile }) => {
  await page.emulateMedia({ reducedMotion: 'no-preference' })
  await page.goto('/')
  await expect(page.locator('#press-intro')).toBeHidden()
  const proofs = page.getByRole('group', { name: 'Choose a project proof' })
  const legal = proofs.getByRole('radio', { name: 'LegalEase' })
  if (isMobile) await legal.tap()
  else await legal.check()
  await expect(legal).toBeChecked()
  await expect(page.locator('.proof-lines')).toContainText('14-day notice linked')
  await expect(page.locator('.qed')).toHaveCSS('animation-name', 'stamp')
  await expect(page.getByRole('link', { name: 'Explore study, LegalEase', exact: true })).toHaveAttribute('href', '#legalease')
  await page.getByRole('navigation', { name: 'Experience timeline' }).getByRole('link', { name: /BRIT/ }).click()
  await expect(page).toHaveURL(/#brit$/)
  await expect(page.locator('#brit')).toContainText('Contributed to internal software development and supported reporting tasks.')
})

for (const skip of ['button', 'Escape'] as const) {
  test('the full-screen introduction can be skipped with ' + skip, async ({ page }) => {
    await page.emulateMedia({ reducedMotion: 'no-preference' })
    await page.goto('/', { waitUntil: 'commit' })
    const intro = page.locator('#press-intro')
    if (skip === 'button') {
      // Exercise activation while the sheet is open. The artwork moves this
      // button away before a slower actionability check can dispatch a click.
      await page.locator('#press-intro[open] button').evaluate((button: HTMLButtonElement) => button.click())
    } else {
      await expect(intro).toHaveAttribute('open', '')
      await page.keyboard.press('Escape')
    }
    await expect(intro).toBeHidden()
    await expect(page.locator('.opening-foot')).toHaveCSS('animation-play-state', 'running')
    await expect(page.getByRole('heading', { name: 'Aaditya Srivastava' })).toBeVisible()
    await page.reload({ waitUntil: 'commit' })
    await expect(intro).toBeVisible()
    const secondTab = await page.context().newPage()
    await secondTab.emulateMedia({ reducedMotion: 'no-preference' })
    await secondTab.goto('/', { waitUntil: 'commit' })
    await expect(secondTab.locator('#press-intro')).toBeVisible()
    await secondTab.close()
  })
}

test('fine pointers fly the rocket cursor, which labels draggable cards', async ({ page }, info) => {
  test.skip(info.project.name !== 'desktop', 'Fine pointer only.')
  await page.emulateMedia({ reducedMotion: 'no-preference' })
  await page.goto('/#home')
  await expect(page.locator('html')).toHaveClass(/\bhas-cursor\b/)
  await page.mouse.move(400, 500)
  await expect(page.locator('html')).toHaveAttribute('data-cursor-on', '')
  await expect(page.locator('.cursor-rocket svg')).toBeAttached()
  const card = page.locator('.credentials li').first()
  await card.scrollIntoViewIfNeeded()
  await card.hover()
  await expect(page.locator('html')).toHaveAttribute('data-cursor', 'drag')
  await expect(page.locator('.cursor-label')).toHaveText('drag me')
})
