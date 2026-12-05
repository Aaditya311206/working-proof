import { expect, test } from '@playwright/test'

test('fresh loads, refreshes and cache-bypassing refreshes play one launch followed by the hero', async ({ page, browserName }) => {
  test.setTimeout(50_000)
  const errors: string[] = []
  page.on('pageerror', error => errors.push(error.message))
  page.on('console', message => { if (message.type() === 'error') errors.push(message.text()) })
  await page.emulateMedia({ reducedMotion: 'no-preference' })
  await page.addInitScript(() => {
    // Model a browser that used Skip before the replay policy changed.
    document.cookie = 'wp-press-skip=1; Path=/'
    sessionStorage.setItem('wp-press-skip', '1')
    document.addEventListener('animationend', event => {
      const name = event.animationName
      if (['countdown', 'liftoff', 'lift-sheet'].includes(name) ||
          (name === 'char-rise' && event.target === document.querySelector('.hero-name .ch'))) {
        const root = document.documentElement
        root.dataset.finished = [root.dataset.finished, name].filter(Boolean).join(' ')
      }
    })
  })
  const intro = page.locator('#press-intro')
  const letter = page.locator('.hero-name .ch').first()
  const checkSequence = async () => {
    await expect(page.getByRole('dialog', { name: 'Aaditya Srivastava introduction' })).toBeVisible()
    await expect(intro.locator('.press-lead')).toHaveText('A')
    await expect(intro.locator('.press-accent')).toHaveText('S')
    await expect(letter).toHaveCSS('animation-play-state', 'paused')
    await expect(page.locator('.opening-foot')).toHaveCSS('opacity', '0')
    await expect(intro).not.toHaveAttribute('open', '')
    await expect(letter).toHaveCSS('animation-play-state', 'running')
    await expect(page.locator('html')).toHaveAttribute('data-finished', 'countdown liftoff lift-sheet char-rise')
    await expect(page.locator('.proof-stack')).toHaveCSS('opacity', '1')
    expect(await page.evaluate(() => scrollY)).toBe(0)
  }
  await page.goto('/?review=1', { waitUntil: 'commit' })
  await checkSequence()
  await page.getByRole('link', { name: 'See selected work' }).click()
  await expect(page).toHaveURL(/#projects$/)
  await expect(intro).not.toHaveAttribute('open', '')
  await page.reload({ waitUntil: 'commit' })
  await checkSequence()
  await expect(page).toHaveURL(/\/\?review=1$/)
  if (browserName === 'chromium') {
    const client = await page.context().newCDPSession(page)
    await Promise.all([page.waitForEvent('domcontentloaded'), client.send('Page.reload', { ignoreCache: true })])
    await client.detach()
  } else {
    // Playwright routing disables the HTTP cache for Firefox and WebKit.
    await page.route('**/*', route => route.continue())
    await page.reload({ waitUntil: 'commit' })
  }
  await checkSequence()
  expect(errors).toEqual([])
})

test('history traversal and internal links keep the loader closed', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'no-preference' })
  await page.goto('/', { waitUntil: 'commit' })
  await expect(page.locator('#press-intro')).toHaveAttribute('open', '')
  await expect(page.locator('#press-intro')).not.toHaveAttribute('open', '')
  await page.getByRole('link', { name: 'Read case study, Allotiq' }).click()
  await expect(page).toHaveURL(/\/work\/allotiq\/$/)
  await page.goBack()
  await expect(page).toHaveURL(/\/$/)
  await expect(page.locator('#press-intro')).not.toHaveAttribute('open', '')
  await expect(page.locator('.opening-foot')).toHaveCSS('animation-name', 'none')
  await page.goForward()
  await page.getByRole('link', { name: 'Aaditya Srivastava home' }).click()
  await expect(page).toHaveURL(/#home$/)
  await expect(page.locator('#press-intro')).not.toHaveAttribute('open', '')
})

test('the animated homepage map scrolls to each section and focuses the destination', async ({ page }) => {
  test.setTimeout(50_000)
  await page.emulateMedia({ reducedMotion: 'no-preference' })
  await page.goto('/#home')
  await expect(page.locator('html')).toHaveAttribute('data-motion', /fine|touch/)
  const menu = page.locator('.starmap')
  for (const id of ['projects', 'archive', 'experience', 'skills', 'contact', 'say-hi']) {
    await page.goto('/#home')
    const destination = id === 'say-hi' ? 'contact' : id
    await menu.locator('summary').click()
    await expect(page.locator('main')).toHaveAttribute('inert', '')
    await menu.locator(id === 'say-hi' ? '.starmap-extra a[href="#contact"]' : '[data-id="' + id + '"]').click()
    await expect(menu).not.toHaveAttribute('open', '')
    await expect(page).toHaveURL(new RegExp('#' + destination + '$'))
    await expect(page.locator('#' + destination)).toBeFocused()
    expect(await page.evaluate(() => scrollY)).toBeGreaterThan(50)
  }
})

test('the map wraps keyboard focus and returns it to Menu on Escape', async ({ page }) => {
  await page.goto('/#home')
  const summary = page.locator('.starmap summary')
  const sayHi = page.locator('.starmap-extra a[href="#contact"]')
  await summary.focus()
  await page.keyboard.press('Enter')
  await expect(page.locator('main')).toHaveAttribute('inert', '')
  await page.keyboard.press('Shift+Tab')
  await expect(sayHi).toBeFocused()
  await page.keyboard.press('Tab')
  await expect(summary).toBeFocused()
  await page.keyboard.press('Tab')
  await expect(page.locator('.planet[data-id=projects]')).toBeFocused()
  await page.keyboard.press('Escape')
  await expect(summary).toBeFocused()
  await expect(page.locator('main')).not.toHaveAttribute('inert', '')
})

test('motion hydrates cleanly, pins the reel and responds to live preference changes', async ({ page }) => {
  const errors: string[] = []
  page.on('pageerror', error => errors.push(error.message))
  page.on('console', message => { if (message.type() === 'error') errors.push(message.text()) })
  await page.emulateMedia({ reducedMotion: 'no-preference' })
  await page.goto('/#home')
  const reel = page.locator('.statement')
  const pin = page.locator('.pin-spacer > .statement')
  const count = page.locator('.statement-now')
  await expect(reel).toHaveClass(/is-reel/)
  await expect(pin).toHaveCount(1)
  const scrollReel = (viewports: number) => pin.evaluate((element, step) => {
    const top = (element.parentElement?.getBoundingClientRect().top ?? 0) + scrollY
    scrollTo(0, top + innerHeight * step)
  }, viewports)
  await scrollReel(1.35)
  await expect(count).toHaveText('02')
  await scrollReel(3.3)
  await expect(count).toHaveText('04')

  await page.emulateMedia({ reducedMotion: 'reduce' })
  await expect(reel).not.toHaveClass(/is-reel/)
  await expect(pin).toHaveCount(0)
  await expect(page.locator('.cursor-rocket')).toHaveCount(0)
  await expect(page.locator('html')).not.toHaveCSS('cursor', 'none')
  await expect(page.locator('html')).not.toHaveAttribute('data-motion', /fine|touch/)
  await expect(reel.getByText('AI applications', { exact: true })).toBeVisible()
  await expect(count).toHaveText('01')

  await page.evaluate(() => scrollTo(0, 0))
  await page.emulateMedia({ reducedMotion: 'no-preference' })
  await expect(pin).toHaveCount(1)
  await expect(reel).toHaveClass(/is-reel/)
  await scrollReel(3.3)
  await expect(count).toHaveText('04')
  expect(errors).toEqual([])
})


test('refresh during launch starts again and reduced motion bypasses both animations', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'no-preference' })
  await page.goto('/', { waitUntil: 'commit' })
  const intro = page.locator('#press-intro')
  await expect(intro).toHaveAttribute('open', '')
  await page.reload({ waitUntil: 'commit' })
  await expect(intro).toHaveAttribute('open', '')
  await page.emulateMedia({ reducedMotion: 'reduce' })
  await expect(intro).not.toHaveAttribute('open', '')
  await expect(page.locator('html')).not.toHaveAttribute('data-signing', '')
  await expect(page.locator('.opening-foot')).toHaveCSS('animation-name', 'none')
  await page.reload()
  await expect(intro).not.toHaveAttribute('open', '')
  await expect(page.locator('.hero-name .ch').first()).toHaveCSS('animation-name', 'none')
  await page.emulateMedia({ reducedMotion: 'no-preference' })
  await page.reload({ waitUntil: 'commit' })
  await expect(intro).toHaveAttribute('open', '')
})

